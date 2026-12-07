import "dotenv/config";
import { parseTrustProxy } from "./config/env.js";
import express from "express";
import cookieParser from "cookie-parser";
import helmet from "helmet";
import cors from "cors";
import morgan from "morgan";

import prisma from "./config/db.js";
import apiRouter from "./routes/index.js";
import { notFound, errorHandler } from "./middleware/errorHandler.js";
import { generalLimiter } from "./middleware/rateLimits.js";
import { requireOriginSecret } from "./middleware/originSecret.js";
import { startReservationExpiryWorker } from "./services/reservationService.js";
import { startRefundWorker } from "./services/refundService.js";

const app = express();
const PORT = process.env.PORT || 5000;

// Off unless TRUST_PROXY names the proxies in front of the app; otherwise
// X-Forwarded-For is ignored so clients cannot pick their rate-limit IP.
app.set("trust proxy", parseTrustProxy(process.env.TRUST_PROXY));

app.use(helmet());
app.use(cors({
    origin: process.env.CLIENT_URL,
    credentials: true,
}));
// "combined" without the Referer and remote-user fields: a Referer can carry a
// page URL with an emailed-link token. API URLs themselves carry no tokens
// (they are sent in request bodies).
const PRODUCTION_LOG_FORMAT = ':remote-addr [:date[clf]] ":method :url HTTP/:http-version" :status :res[content-length] - :response-time ms ":user-agent"';
app.use(morgan(process.env.NODE_ENV === "production" ? PRODUCTION_LOG_FORMAT : "dev"));

// Refuses requests that did not come through the frontend's proxy when
// ORIGIN_PROXY_SECRET is set (middleware/originSecret.js); config/env.js
// stops production from starting without it. Before the body parsers and rate
// limiters, which then see the proxy's client IP.
const originSecret = requireOriginSecret();
if (originSecret) app.use(originSecret);
// Webhook signatures cover the exact request bytes, so these bodies stay raw
// Buffers (express.json below then leaves them alone).
app.use("/api/webhooks", express.raw({ type: () => true, limit: "1mb" }));
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

app.use("/api", generalLimiter);

app.use("/api", apiRouter);

app.use(notFound);
app.use(errorHandler);

const server = app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});

// Cancels unpaid online orders whose 30-minute reservation has ended and
// returns their stock (services/reservationService.js). On by default; safe
// in several instances at once. RESERVATION_EXPIRY_WORKER=false turns it off here.
const stopExpiryWorker = process.env.RESERVATION_EXPIRY_WORKER === "false" ? null : startReservationExpiryWorker();

// Settles Razorpay refunds still waiting for their payment and sends due
// refund emails, with retries (services/refundService.js). On by default; safe
// in several instances at once. REFUND_WORKER=false turns it off here.
const stopRefundWorker = process.env.REFUND_WORKER === "false" ? null : startRefundWorker();

// SIGTERM (process managers, containers) and SIGINT (Ctrl+C): stop accepting
// connections, let in-flight requests finish, then close the database pool.
// nodemon restarts the dev server with SIGUSR2, which is left alone.
const SHUTDOWN_TIMEOUT_MS = 10000;
let shuttingDown = false;

function shutdown(signal) {
    if (shuttingDown) return;
    shuttingDown = true;

    console.log(`${signal} received, shutting down`);

    // Requests still running after the timeout are cut off.
    setTimeout(() => {
        console.error("Shutdown timed out, forcing exit");
        process.exit(1);
    }, SHUTDOWN_TIMEOUT_MS).unref();

    // A sweep in progress finishes its current transactions before the pool closes.
    const workerStopped = Promise.all([stopExpiryWorker?.(), stopRefundWorker?.()]);

    server.close(async (err) => {
        await workerStopped;
        await prisma.$disconnect().catch(() => {});
        process.exit(err ? 1 : 0);
    });

    // Keep-alive connections with no request in flight would hold close() open.
    server.closeIdleConnections();
}

process.once("SIGTERM", () => shutdown("SIGTERM"));
process.once("SIGINT", () => shutdown("SIGINT"));
