// Starts backend/server.js as a child process on its own port, so each test
// file gets a fresh in-memory rate-limit store. Uses the development database
// from .env; tests only read seed data and create/revoke their own tokens.
import { spawn } from "node:child_process";
import { readFileSync } from "node:fs";
import net from "node:net";
import { fileURLToPath } from "node:url";
import path from "node:path";
import dotenv from "dotenv";

export const BACKEND_DIR = path.dirname(path.dirname(fileURLToPath(import.meta.url)));

// ------------------------------------------------------------ secret redaction

// Env keys whose values are treated as secrets. URL-like keys (DATABASE_URL,
// TEST_DATABASE_URL, ...) are handled separately: only their credentials, or
// the whole value when it cannot be parsed, so plain URLs such as CLIENT_URL
// stay readable.
const SECRET_KEY = /SECRET|PASS|PWD|KEY|TOKEN|CREDENTIAL|AUTH/i;
const URL_KEY = /URL|DSN/i;
// Flags and numbers are not secrets; redacting every "true" would wreck the log.
const NOT_SECRET = /^(true|false|\d+)$/i;
const MIN_SECRET_LENGTH = 4;
const REDACTED = "[redacted]";

const safeDecode = (value) => {
    try {
        return decodeURIComponent(value);
    } catch {
        return value;
    }
};

// Every string worth hiding from env: secret values, the credentials of URL
// values (raw and decoded), and the whole URL when it has credentials, a query
// string, or does not parse (Node's ERR_INVALID_URL prints the whole input).
function secretValuesOf(env) {
    const values = new Set();
    const add = (value) => {
        if (typeof value === "string" && value.length >= MIN_SECRET_LENGTH && !NOT_SECRET.test(value)) values.add(value);
    };

    for (const [key, value] of Object.entries(env)) {
        if (typeof value !== "string" || value === "") continue;

        if (URL_KEY.test(key)) {
            let url;
            try {
                url = new URL(value.trim());
            } catch {
                add(value);
                continue;
            }
            if (url.password || url.username || url.search) add(value);
            for (const part of [url.password, url.username]) {
                add(part);
                add(safeDecode(part));
            }
            continue;
        }

        if (SECRET_KEY.test(key)) add(value);
    }
    return values;
}

// The child loads backend/.env itself, so its secrets can be in its output
// even when this process never loaded them. Read once; missing file is fine.
let envFileValues;
function envFileSecrets() {
    if (envFileValues === undefined) {
        try {
            envFileValues = dotenv.parse(readFileSync(path.join(BACKEND_DIR, ".env")));
        } catch {
            envFileValues = {};
        }
    }
    return envFileValues;
}

// Credentials in any scheme://user:password@host, JWTs and Bearer tokens,
// whether or not they came from env.
const SECRET_PATTERNS = [
    [/\b([a-z][a-z0-9+.-]*:\/\/)[^\s:@/]+:[^\s@/]+@/gi, `$1${REDACTED}@`],
    [/\beyJ[\w-]+\.[\w-]+\.[\w-]+/g, REDACTED],
    [/\b(Bearer\s+)\S+/gi, `$1${REDACTED}`],
];

// Text safe to print: every secret from env (and backend/.env) replaced, then
// the generic patterns. Longest values first, so one secret containing
// another is removed whole. Only for printing: tests assert on raw output.
export function redactSecrets(text, env = process.env, { includeEnvFile = true } = {}) {
    let result = String(text);
    const values = secretValuesOf(env);
    if (includeEnvFile) for (const value of secretValuesOf(envFileSecrets())) values.add(value);

    for (const value of [...values].sort((a, b) => b.length - a.length)) {
        result = result.split(value).join(REDACTED);
    }
    for (const [pattern, replacement] of SECRET_PATTERNS) result = result.replace(pattern, replacement);
    return result;
}

// ------------------------------------------------------------ child supervision

const OUTPUT_TAIL_CHARS = 4000;

const describeExit = ({ code, signal, error }) =>
    error ? `spawn error ${error}` : `code=${code}, signal=${signal}`;

// Watches a spawned child from the moment it is spawned. If it ends before
// stop() is called, logs that once with the redacted tail of its output
// (redacted before cutting, so no secret is split across the cut). stop()
// resolves even when the child already exited, and never waits forever: it
// escalates to SIGKILL, then gives up after a second wait.
export function superviseChild(child, {
    label, env = process.env, output = () => "", log = console.error, forceAfterMs = 5000, includeEnvFile = true,
}) {
    let exitInfo = null;
    let stopping = false;

    // "close" fires after stdout/stderr have ended, so the output is complete.
    const exited = new Promise((resolve) => {
        const done = (info) => {
            if (exitInfo !== null) return;
            exitInfo = info;
            resolve(info);
        };
        child.once("close", (code, signal) => done({ code, signal }));
        // Only a failed spawn (no pid) means there will be no process; other
        // errors (e.g. a failed kill) leave the child running.
        child.once("error", (err) => {
            if (child.pid === undefined) done({ code: null, signal: null, error: err.code ?? "UNKNOWN" });
        });
    });

    exited.then((info) => {
        if (stopping) return;
        const tail = redactSecrets(output(), env, { includeEnvFile }).slice(-OUTPUT_TAIL_CHARS);
        log(`[${label}] exited unexpectedly (${describeExit(info)}). Last output:\n${tail}`);
    });

    const waitFor = async (ms) => {
        let timer;
        const timeout = new Promise((resolve) => { timer = setTimeout(resolve, ms, null); });
        try {
            return await Promise.race([exited, timeout]);
        } finally {
            clearTimeout(timer);
        }
    };

    async function shutdown() {
        if (exitInfo !== null) return exitInfo;

        child.kill();
        let info = await waitFor(forceAfterMs);
        if (info === null) {
            child.kill("SIGKILL");
            info = await waitFor(forceAfterMs);
            if (info === null) log(`[${label}] did not exit after SIGKILL; continuing without it`);
        }
        return info;
    }

    // Every caller, concurrent or later, shares the first call's shutdown:
    // each signal is sent at most once and all get the same result.
    let stopPromise = null;
    function stop() {
        stopping = true;
        stopPromise ??= shutdown();
        return stopPromise;
    }

    return { exited, exitInfo: () => exitInfo, stop };
}

// A port the OS reports as free right now.
export function freePort() {
    return new Promise((resolve, reject) => {
        const probe = net.createServer().once("error", reject).listen(0, () => {
            const { port } = probe.address();
            probe.close(() => resolve(port));
        });
    });
}

export const CUSTOMER = { email: "customer@example.com", password: "Customer@12345" };

// Runs a node script in the backend dir; resolves with { code, output }.
export function runNode(args, env = {}, timeoutMs = 20000) {
    return new Promise((resolve) => {
        const child = spawn(process.execPath, args, { cwd: BACKEND_DIR, env: { ...process.env, ...env } });
        let output = "";
        child.stdout.on("data", (d) => { output += d; });
        child.stderr.on("data", (d) => { output += d; });
        const timer = setTimeout(() => child.kill(), timeoutMs);
        child.on("exit", (code) => { clearTimeout(timer); resolve({ code, output }); });
    });
}

// The reservation expiry worker is off in every server a test starts (it
// would cancel orders and call Razorpay in the background); a test that
// needs it passes RESERVATION_EXPIRY_WORKER itself. The refund worker is off
// too (it would settle refunds and send emails in the background).
// Env for a test server: workers off unless the caller turns one on; PORT is always ours.
export function serverEnv(env = {}, port) {
    return { ...process.env, RESERVATION_EXPIRY_WORKER: "false", REFUND_WORKER: "false", ...env, PORT: String(port) };
}

export async function startServer(env = {}) {
    const port = await freePort();
    const childEnv = serverEnv(env, port);
    const child = spawn(process.execPath, ["server.js"], { cwd: BACKEND_DIR, env: childEnv });

    // Raw output, unchanged: tests assert on it. Printing always goes through redactSecrets.
    let output = "";
    child.stdout.on("data", (d) => { output += d; });
    child.stderr.on("data", (d) => { output += d; });

    // From spawn on: a crash at any point is logged (redacted), and stop()
    // never waits on an exit that already happened.
    const supervisor = superviseChild(child, { label: `test server :${port}`, env: childEnv, output: () => output });

    const url = `http://127.0.0.1:${port}/api`;

    // Ready only when this child says it is listening (not just any server on the port).
    for (let i = 0; !output.includes(`Server running on port ${port}`); i++) {
        if (supervisor.exitInfo() !== null || i > 150) {
            await supervisor.stop();
            throw new Error(`Server did not start:\n${redactSecrets(output, childEnv)}`);
        }
        await new Promise((ok) => setTimeout(ok, 100));
    }

    return {
        url,
        output: () => output,
        exitInfo: supervisor.exitInfo,
        stop: supervisor.stop,
    };
}

// Value of the refreshToken cookie in a response ("" when cleared, null if absent).
export function refreshCookie(res) {
    const header = res.headers.getSetCookie().find((c) => c.startsWith("refreshToken="));
    return header === undefined ? null : decodeURIComponent(header.split(";")[0].slice("refreshToken=".length));
}

export const setCookieHeader = (res) => res.headers.getSetCookie().find((c) => c.startsWith("refreshToken=")) ?? "";

export function post(url, body, { cookie, headers = {} } = {}) {
    return fetch(url, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            ...(cookie !== undefined && { Cookie: `refreshToken=${encodeURIComponent(cookie)}` }),
            ...headers,
        },
        body: body === undefined ? undefined : JSON.stringify(body),
    });
}

export async function login(url, credentials = CUSTOMER, extra = {}) {
    const res = await post(`${url}/auth/login`, { ...credentials, ...extra });
    return { res, body: await res.json(), token: refreshCookie(res) };
}
