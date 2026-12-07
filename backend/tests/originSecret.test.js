// Unit tests for the direct-origin check (middleware/originSecret.js): a tiny
// Express app on an ephemeral local port, no database and no .env. The
// secret below is a fixed test value, never a real one.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";

import express from "express";

import {
    requireOriginSecret, isOriginSecretExempt, ORIGIN_SECRET_HEADER, CLIENT_IP_HEADER,
} from "../middleware/originSecret.js";

const SECRET = "test-origin-secret_0123456789.ABCDEFGHIJ~xyz";

let server, base;

before(async () => {
    const app = express();
    // Like production: with a hop count set, req.ip would otherwise come from
    // X-Forwarded-For; the middleware must override it with the proxy's value.
    app.set("trust proxy", 1);
    app.use(requireOriginSecret(SECRET));
    // Echo what later middleware and routes would see.
    const echo = (req, res) => res.json({
        ip: req.ip,
        secretHeader: req.headers[ORIGIN_SECRET_HEADER] ?? null,
        clientIpHeader: req.headers[CLIENT_IP_HEADER] ?? null,
    });
    app.get("/api/probe", echo);
    app.get("/api/health", echo);
    app.post("/api/webhooks/razorpay", echo);

    await new Promise((resolve) => { server = app.listen(0, "127.0.0.1", resolve); });
    base = `http://127.0.0.1:${server.address().port}`;
});

after(() => new Promise((resolve) => server.close(resolve)));

const call = (path, headers = {}, method = "GET") => fetch(`${base}${path}`, { method, headers });

test("unset or empty secret disables the check", () => {
    assert.equal(requireOriginSecret(""), null);
    assert.equal(requireOriginSecret(undefined), null);
});

test("missing secret is refused with 403", async () => {
    const res = await call("/api/probe");
    assert.equal(res.status, 403);
    assert.deepEqual(await res.json(), { success: false, message: "Forbidden" });
});

test("incorrect secrets are refused with 403", async () => {
    for (const wrong of ["wrong", SECRET.slice(0, -1), `${SECRET}x`, SECRET.toUpperCase()]) {
        const res = await call("/api/probe", { [ORIGIN_SECRET_HEADER]: wrong });
        assert.equal(res.status, 403, `length ${wrong.length}`);
        const body = await res.text();
        assert.ok(!body.includes(SECRET), "response must not echo the secret");
    }
});

test("correct secret passes through", async () => {
    const res = await call("/api/probe", { [ORIGIN_SECRET_HEADER]: SECRET });
    assert.equal(res.status, 200);
});

test("with the correct secret, the proxy's client IP becomes req.ip", async () => {
    for (const ip of ["198.51.100.23", "2001:db8::1"]) {
        const res = await call("/api/probe", {
            [ORIGIN_SECRET_HEADER]: SECRET,
            [CLIENT_IP_HEADER]: `  ${ip} `,
            "X-Forwarded-For": "203.0.113.7",
        });
        assert.equal(res.status, 200);
        assert.equal((await res.json()).ip, ip);
    }
});

test("an invalid client IP is ignored and req.ip falls back to trust proxy", async () => {
    for (const bad of ["not-an-ip", "198.51.100.23, 203.0.113.9", "999.1.1.1", ""]) {
        const res = await call("/api/probe", {
            [ORIGIN_SECRET_HEADER]: SECRET,
            [CLIENT_IP_HEADER]: bad,
            "X-Forwarded-For": "203.0.113.7",
        });
        assert.equal(res.status, 200);
        assert.equal((await res.json()).ip, "203.0.113.7", `value ${JSON.stringify(bad)}`);
    }
});

test("without the secret, a client-chosen client IP is never trusted", async () => {
    const res = await call("/api/probe", { [CLIENT_IP_HEADER]: "198.51.100.23" });
    assert.equal(res.status, 403);
});

test("both proxy headers are removed before later middleware", async () => {
    const res = await call("/api/probe", {
        [ORIGIN_SECRET_HEADER]: SECRET,
        [CLIENT_IP_HEADER]: "198.51.100.23",
    });
    const body = await res.json();
    assert.equal(body.secretHeader, null);
    assert.equal(body.clientIpHeader, null);
});

test("health and webhooks are exempt and need no secret", async () => {
    assert.equal((await call("/api/health")).status, 200);
    assert.equal((await call("/api/webhooks/razorpay", {}, "POST")).status, 200);
});

test("both proxy headers are removed on exempt paths too", async () => {
    const headers = { [ORIGIN_SECRET_HEADER]: SECRET, [CLIENT_IP_HEADER]: "198.51.100.23" };
    for (const [path, method] of [["/api/health", "GET"], ["/api/webhooks/razorpay", "POST"]]) {
        const res = await call(path, headers, method);
        assert.equal(res.status, 200, path);
        const body = await res.json();
        assert.equal(body.secretHeader, null, path);
        assert.equal(body.clientIpHeader, null, path);
    }
});

test("exempt paths keep the trust-proxy IP even with a client IP header", async () => {
    const res = await call("/api/health", {
        [ORIGIN_SECRET_HEADER]: SECRET,
        [CLIENT_IP_HEADER]: "198.51.100.23",
        "X-Forwarded-For": "203.0.113.7",
    });
    assert.equal((await res.json()).ip, "203.0.113.7");
});

test("exemption matches only the exact health path and the webhooks prefix", () => {
    assert.equal(isOriginSecretExempt("/api/health"), true);
    assert.equal(isOriginSecretExempt("/api/webhooks/razorpay"), true);
    assert.equal(isOriginSecretExempt("/api/healthz"), false);
    assert.equal(isOriginSecretExempt("/api/health/x"), false);
    assert.equal(isOriginSecretExempt("/api/webhooks"), false);
    assert.equal(isOriginSecretExempt("/api/products"), false);
});
