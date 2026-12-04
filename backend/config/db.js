import { readFileSync } from "node:fs";
import { PrismaClient } from "@prisma/client";
import { PrismaMariaDb } from "@prisma/adapter-mariadb";

if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL is not set");
}

// The driver's `ssl` option. Off unless DATABASE_SSL=true (query parameters
// on DATABASE_URL are not read). When on, the server certificate is always
// verified and its hostname checked, against DATABASE_SSL_CA (a PEM file) if
// set, otherwise Node's built-in trusted CAs. There is no setting to skip it.
export function databaseSsl(env = process.env) {
    if (env.DATABASE_SSL !== "true") return undefined;

    return {
        rejectUnauthorized: true,
        ...(env.DATABASE_SSL_CA && { ca: readFileSync(env.DATABASE_SSL_CA, "utf8") }),
    };
}

// The pool retries failed connections and Prisma reports only "pool timeout",
// dropping the reason (e.g. a rejected certificate). This driver logger prints
// that reason for connection-level (fatal) errors only, and only the error
// code such as SELF_SIGNED_CERT_IN_CHAIN or ER_ACCESS_DENIED_ERROR: messages
// can contain SQL, row data or hosts. Each code is repeated at most once a minute.
const REPEAT_LOG_MS = 60 * 1000;

export function createConnectionErrorLogger(log = console.error, now = Date.now) {
    let last = { code: null, at: 0 };

    return (err) => {
        if (!err?.fatal) return;

        const code = /^[A-Z0-9_]{1,64}$/.test(err.code) ? err.code : "UNKNOWN";
        const at = now();

        if (code === last.code && at - last.at < REPEAT_LOG_MS) return;

        last = { code, at };
        log(`Database connection error: ${code}`);
    };
}

// TiDB (DATABASE_TIDB=true) differs from MySQL/InnoDB in two ways this code
// relies on, so every pooled connection gets these session settings:
// - READ-COMMITTED: TiDB's REPEATABLE-READ snapshot starts with the
//   transaction, so reads after a lock wait (e.g. the cart lock in
//   placeOrder) would not see what the previous lock holder committed.
//   READ-COMMITTED reads the latest committed data per statement, which is
//   what the services expect.
// - tidb_enable_shared_lock_promotion: TiDB rejects SELECT ... FOR SHARE
//   unless it is promoted to an exclusive (FOR UPDATE) lock. Never use
//   tidb_enable_noop_functions instead: it turns FOR SHARE into a plain,
//   possibly stale read.
// The driver runs initSql on every new connection before the pool hands it
// out; a failure fails that connection (no silent fallback to TiDB defaults).
// Returning a connection to the pool only rolls back, so the settings stay
// for the connection's lifetime. Unset or "false": no change for MySQL.
export const TIDB_SESSION_SQL = Object.freeze([
    "SET SESSION transaction_isolation = 'READ-COMMITTED'",
    "SET SESSION tidb_enable_shared_lock_promotion = ON",
]);

// Seconds an idle pooled connection is kept: well below TiDB Cloud Starter's
// 30-minute connection limit (the driver default, 1800 s, is right at it).
// Connections the server closed anyway are detected by the driver's ping on
// checkout and replaced.
const TIDB_IDLE_TIMEOUT_SECONDS = 300;

// Milliseconds a new connection has to get ready: TCP, TLS, auth and the
// initSql above all run inside the driver's connectTimeout (default 1000 ms,
// too short for a remote TLS server). The pool caps connectTimeout at
// acquireTimeout (default 10000 ms), so both are raised together.
const TIDB_CONNECT_TIMEOUT_MS = 15_000;

export function tidbPoolOptions(env = process.env) {
    if (env.DATABASE_TIDB !== "true") return undefined;

    return {
        initSql: [...TIDB_SESSION_SQL],
        idleTimeout: TIDB_IDLE_TIMEOUT_SECONDS,
        connectTimeout: TIDB_CONNECT_TIMEOUT_MS,
        acquireTimeout: TIDB_CONNECT_TIMEOUT_MS,
    };
}

// mysql://USER:PASSWORD@HOST:PORT/DATABASE
const url = new URL(process.env.DATABASE_URL);
const ssl = databaseSsl();
const tidb = tidbPoolOptions();
// Outside production, let the driver fetch MySQL's RSA public key so
// caching_sha2_password logins work without TLS even after a MySQL restart
// empties the server's auth cache. Production must use DATABASE_SSL instead:
// an unverified fetched key could be swapped by a man-in-the-middle.
const allowPublicKeyRetrieval = process.env.NODE_ENV !== "production";

const adapter = new PrismaMariaDb({
    host: url.hostname,
    port: Number(url.port) || 3306,
    user: decodeURIComponent(url.username),
    password: decodeURIComponent(url.password),
    database: url.pathname.slice(1),
    ...(allowPublicKeyRetrieval && { allowPublicKeyRetrieval: true }),
    connectionLimit: 10,
    ...(ssl && { ssl }),
    ...tidb,
    logger: { error: createConnectionErrorLogger() },
});

// Reuse one client across nodemon reloads in development.
const globalForPrisma = globalThis;

export const prisma = globalForPrisma.prisma ?? new PrismaClient({ adapter });

if (process.env.NODE_ENV !== "production") {
    globalForPrisma.prisma = prisma;
}

export default prisma;
