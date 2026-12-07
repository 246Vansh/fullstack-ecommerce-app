// Vercel Function: the browser's same-origin /api/* requests are rewritten here
// (vercel.json) and forwarded to the Render backend with two server-side headers:
//
// - X-Origin-Secret: ORIGIN_PROXY_SECRET. The backend refuses requests without
//   it (backend/middleware/originSecret.js), so nobody can call the Render URL
//   directly and pick their own X-Forwarded-For to dodge the per-IP limits.
// - X-Proxy-Client-IP: the visitor's IP as Vercel reports it. Vercel sets
//   x-real-ip itself, so the client cannot choose it; the backend uses this
//   value for rate limiting only when the secret matched.
//
// This file runs only on Vercel's servers. ORIGIN_PROXY_SECRET (and optional
// BACKEND_ORIGIN) are read from the Vercel project's environment at request
// time; Vite bundles only VITE_* variables, so neither reaches the browser.
// Never prefix them with VITE_.

const DEFAULT_BACKEND_ORIGIN = "https://ecommerce-api-bz3q.onrender.com";
const SECRET_HEADER = "x-origin-secret";
const CLIENT_IP_HEADER = "x-proxy-client-ip";
// vercel.json passes the original path after /api/ in this query parameter.
const PATH_PARAM = "__backend_path";
// Render's free plan can take most of a minute to wake up.
const UPSTREAM_TIMEOUT_MS = 55_000;

// Not forwarded upstream: hop-by-hop headers, values fetch sets itself,
// Vercel's own forwarding headers (replaced by X-Proxy-Client-IP), any
// client-sent copy of the two proxy headers, and Referer (it can hold a page
// URL; the backend has no use for it).
const DROP_REQUEST_HEADERS = new Set([
    "connection", "keep-alive", "proxy-authenticate", "proxy-authorization", "te", "trailer",
    "transfer-encoding", "upgrade", "host", "content-length", "accept-encoding", "referer",
    "forwarded", "x-real-ip", SECRET_HEADER, CLIENT_IP_HEADER,
]);

// fetch has already decoded the body, so its framing/encoding headers no longer apply.
const DROP_RESPONSE_HEADERS = new Set([
    "connection", "keep-alive", "transfer-encoding", "content-encoding", "content-length",
]);

const IP_PATTERN = /^[0-9A-Fa-f:.]{2,45}$/;

let warnedNoSecret = false;

function json(status, message) {
    return new Response(JSON.stringify({ success: false, message }), {
        status,
        headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
    });
}

function backendOrigin() {
    const configured = String(process.env.BACKEND_ORIGIN ?? "").trim();

    if (!configured) return DEFAULT_BACKEND_ORIGIN;

    try {
        const url = new URL(configured);
        return url.protocol === "https:" ? url.origin : null;
    } catch {
        return null;
    }
}

// Every API route is /api/ followed by segments of letters, digits, "_" and
// "-" (e.g. orders/42/payment/verify, admin/orders/7/refunds/3/resend-email),
// with an optional trailing slash. Anything else is refused before forwarding:
// "." and ".." segments, "\" (URL parsers treat it as "/"), "%" (encoded
// dots or slashes), "?", "#", ":", "@", empty segments ("//") and control or
// non-ASCII characters. So the upstream URL can never leave /api/.
const API_PATH = /^[A-Za-z0-9_-]+(?:\/[A-Za-z0-9_-]+)*\/?$/;
const MAX_PATH_LENGTH = 512;

// The path after /api/, from the rewrite's parameter, or from the URL itself
// if the platform passes the original request URL through. Removes the
// parameter from url.searchParams (the rest of the query is forwarded).
// Returns null for anything that is not a plain API path.
export function resolveUpstreamPath(url) {
    const values = url.searchParams.getAll(PATH_PARAM);
    url.searchParams.delete(PATH_PARAM);

    let path;
    if (values.length === 1) {
        path = values[0];
    } else if (values.length === 0) {
        if (!url.pathname.startsWith("/api/") || url.pathname === "/api/backend") return null;
        path = url.pathname.slice("/api/".length);
    } else {
        // A client-supplied copy of the parameter: refuse rather than guess.
        return null;
    }

    return path.length <= MAX_PATH_LENGTH && API_PATH.test(path) ? path : null;
}

// The upstream URL, checked once more after parsing: same origin, and the
// path is exactly /api/<path> (nothing normalised away).
export function upstreamUrl(origin, path, search) {
    const target = new URL(`/api/${path}${search}`, origin);
    return target.origin === origin && target.pathname === `/api/${path}` ? target : null;
}

function clientIp(request) {
    const realIp = String(request.headers.get("x-real-ip") ?? "").trim();
    const forwarded = String(request.headers.get("x-forwarded-for") ?? "").split(",")[0].trim();
    const ip = realIp || forwarded;

    return IP_PATTERN.test(ip) ? ip : null;
}

async function proxy(request) {
    const origin = backendOrigin();
    if (!origin) return json(500, "Proxy is misconfigured");

    const url = new URL(request.url);
    const path = resolveUpstreamPath(url);
    const target = path && upstreamUrl(origin, path, url.search);
    if (!target) return json(404, "Not found");

    const headers = new Headers();
    for (const [name, value] of request.headers) {
        if (DROP_REQUEST_HEADERS.has(name) || name.startsWith("x-forwarded-") || name.startsWith("x-vercel-")) continue;
        headers.append(name, value);
    }

    const ip = clientIp(request);
    if (ip) headers.set(CLIENT_IP_HEADER, ip);

    const secret = String(process.env.ORIGIN_PROXY_SECRET ?? "");
    if (secret) {
        headers.set(SECRET_HEADER, secret);
    } else if (!warnedNoSecret) {
        warnedNoSecret = true;
        console.warn("ORIGIN_PROXY_SECRET is not set: forwarding without it");
    }

    const method = request.method.toUpperCase();
    const body = method === "GET" || method === "HEAD" ? undefined : await request.arrayBuffer();

    let upstream;
    try {
        upstream = await fetch(target, {
            method,
            headers,
            body,
            redirect: "manual",
            signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
        });
    } catch (error) {
        // Name only: never the URL, headers or secret.
        console.error(`Backend request failed: ${error?.name ?? "Error"}`);
        return json(error?.name === "TimeoutError" ? 504 : 502, "The service is temporarily unavailable. Please try again.");
    }

    const responseHeaders = new Headers();
    // Iterating Headers yields each Set-Cookie separately, so cookies survive.
    for (const [name, value] of upstream.headers) {
        if (!DROP_RESPONSE_HEADERS.has(name)) responseHeaders.append(name, value);
    }

    const noBody = method === "HEAD" || [204, 205, 304].includes(upstream.status);

    return new Response(noBody ? null : await upstream.arrayBuffer(), {
        status: upstream.status,
        statusText: upstream.statusText,
        headers: responseHeaders,
    });
}

export const GET = proxy;
export const HEAD = proxy;
export const POST = proxy;
export const PUT = proxy;
export const PATCH = proxy;
export const DELETE = proxy;
export const OPTIONS = proxy;
