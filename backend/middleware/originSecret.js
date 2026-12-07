import crypto from "node:crypto";
import net from "node:net";

// Direct-origin protection. In production the browser reaches this API only
// through the frontend's Vercel Function (frontend/api/backend.js), which adds
// ORIGIN_PROXY_SECRET as X-Origin-Secret and the visitor's IP (as Vercel
// reported it) as X-Proxy-Client-IP. With ORIGIN_PROXY_SECRET set here,
// requests without the matching secret are refused, so callers can no longer
// reach the public Render URL directly and choose their own X-Forwarded-For
// to get around the per-IP rate limits.
//
// Exempt, because they never come through Vercel and authenticate otherwise:
// - /api/health: Render's health check and uptime monitors (reports only up/down).
// - /api/webhooks/*: Razorpay, verified by its HMAC signature.
//
// Unset ORIGIN_PROXY_SECRET = off (local development, tests, CI).
export const ORIGIN_SECRET_HEADER = "x-origin-secret";
export const CLIENT_IP_HEADER = "x-proxy-client-ip";

export function isOriginSecretExempt(path) {
    return path === "/api/health" || path.startsWith("/api/webhooks/");
}

// Constant-time comparison of equal-length digests, whatever the input length.
const digest = (value) => crypto.createHash("sha256").update(String(value)).digest();

export function requireOriginSecret(secret = process.env.ORIGIN_PROXY_SECRET) {
    if (!secret) return null;

    const expected = digest(secret);

    return function originSecret(req, res, next) {
        const given = req.get(ORIGIN_SECRET_HEADER);
        const clientIp = String(req.get(CLIENT_IP_HEADER) ?? "").trim();

        // Never kept on the request, so nothing later can log or echo them
        // (exempt paths included: the proxy sends them there too).
        delete req.headers[ORIGIN_SECRET_HEADER];
        delete req.headers[CLIENT_IP_HEADER];

        if (isOriginSecretExempt(req.path)) return next();

        if (typeof given !== "string" || !crypto.timingSafeEqual(digest(given), expected)) {
            return res.status(403).json({ success: false, message: "Forbidden" });
        }

        // The proxy is trusted now, so its client IP becomes req.ip for the
        // rate limiters (instead of an address derived from X-Forwarded-For,
        // whose hop count changes with the proxy chain).
        if (net.isIP(clientIp)) {
            Object.defineProperty(req, "ip", { value: clientIp, configurable: true, enumerable: true });
        }

        next();
    };
}
