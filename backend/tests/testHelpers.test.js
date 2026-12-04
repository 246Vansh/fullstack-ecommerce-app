// Unit tests for the test helpers' child supervision and secret redaction.
// No database and no server: real children are tiny `node -e` scripts, and
// cases a real process cannot reproduce reliably use a fake child.
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { EventEmitter } from "node:events";

import { redactSecrets, superviseChild } from "./helpers.js";

const settle = () => new Promise((resolve) => setImmediate(resolve));

// ------------------------------------------------------------ redactSecrets

const PASSWORD = "p@ss:w0rd/Sekr3t";
const ENCODED = encodeURIComponent(PASSWORD);
const DB_URL = `mysql://app_user:${ENCODED}@db.example.test:4000/ecommerce_test`;
const BROKEN_URL = "mysql://user:hunter2-secret@host:notaport/db";
const ENV = {
    DATABASE_URL: DB_URL,
    TEST_DATABASE_URL: DB_URL,
    BROKEN_DATABASE_URL: BROKEN_URL,
    JWT_ACCESS_SECRET: "jwt-access-secret-value",
    SMTP_PASS: "smtp-pass-value",
    CLIENT_URL: "http://localhost:5173",
    DATABASE_SSL: "true",
};
const JWT = "eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIxIn0.c2lnbmF0dXJl";

test("redactSecrets hides env secrets, URL credentials, JWTs and bearer tokens", () => {
    const text = [
        `connecting to ${DB_URL}`,
        `password ${PASSWORD} / encoded ${ENCODED}`,
        `TypeError [ERR_INVALID_URL]: Invalid URL, input: '${BROKEN_URL}'`,
        `jwt secret ${ENV.JWT_ACCESS_SECRET}, smtp ${ENV.SMTP_PASS}`,
        "unknown url postgres://someone:otherpw@elsewhere/db",
        "Authorization: Bearer abc.def",
        `token ${JWT}`,
        `client ${ENV.CLIENT_URL} ssl true`,
    ].join("\n");

    const out = redactSecrets(text, ENV, { includeEnvFile: false });

    for (const secret of [DB_URL, PASSWORD, ENCODED, BROKEN_URL, "hunter2-secret", ENV.JWT_ACCESS_SECRET, ENV.SMTP_PASS, "otherpw", "abc.def", JWT]) {
        assert.ok(!out.includes(secret), `leaked: ${secret.slice(0, 4)}…`);
    }
    // Plain URLs and flags stay readable.
    assert.ok(out.includes("client http://localhost:5173 ssl true"), out);
    assert.match(out, /Bearer \[redacted\]/);
});

test("redactSecrets leaves text without secrets unchanged", () => {
    const text = "GET /api/products 200 12.3 ms\nServer running on port 5000";
    assert.equal(redactSecrets(text, ENV, { includeEnvFile: false }), text);
});

// ------------------------------------------------------------ superviseChild

test("an unexpected child exit is logged once, redacted, and stop() then resolves at once", async () => {
    const SECRET = "child-secret-value-123";
    const child = spawn(process.execPath, ["-e", "console.error('boom ' + process.env.PROBE_SECRET_KEY); process.exit(3)"], {
        env: { ...process.env, PROBE_SECRET_KEY: SECRET },
    });
    let output = "";
    child.stdout.on("data", (d) => { output += d; });
    child.stderr.on("data", (d) => { output += d; });

    const logs = [];
    const supervisor = superviseChild(child, {
        label: "probe", env: { PROBE_SECRET_KEY: SECRET }, output: () => output, log: (line) => logs.push(line), includeEnvFile: false,
    });

    const info = await supervisor.exited;
    await settle();

    assert.deepEqual(info, { code: 3, signal: null });
    assert.equal(logs.length, 1);
    assert.match(logs[0], /^\[probe\] exited unexpectedly \(code=3, signal=null\)/);
    assert.match(logs[0], /boom \[redacted\]/);
    assert.ok(!logs[0].includes(SECRET), "printed output is redacted");
    assert.ok(output.includes(SECRET), "raw output is unchanged");

    const started = Date.now();
    assert.deepEqual(await supervisor.stop(), info);
    assert.ok(Date.now() - started < 1000, "stop() on an exited child does not wait");
    assert.equal(logs.length, 1, "nothing more is logged");
});

test("stop() ends a running child, twice is fine, and no unexpected-exit log appears", async () => {
    const child = spawn(process.execPath, ["-e", "setInterval(() => {}, 1000)"]);
    const logs = [];
    const supervisor = superviseChild(child, { label: "probe", env: {}, log: (line) => logs.push(line), includeEnvFile: false });

    const info = await supervisor.stop();
    assert.notEqual(info, null);
    assert.equal(supervisor.exitInfo(), info);
    assert.equal(await supervisor.stop(), info);
    await settle();
    assert.deepEqual(logs, []);
});

test("stop() gives up instead of hanging when the child never exits", async () => {
    const kills = [];
    const child = Object.assign(new EventEmitter(), { pid: 1234, kill: (signal) => kills.push(signal ?? "SIGTERM") });
    const logs = [];
    const supervisor = superviseChild(child, { label: "stuck", env: {}, log: (line) => logs.push(line), forceAfterMs: 20, includeEnvFile: false });

    assert.equal(await supervisor.stop(), null);
    assert.deepEqual(kills, ["SIGTERM", "SIGKILL"]);
    assert.equal(logs.length, 1);
    assert.match(logs[0], /\[stuck\] did not exit after SIGKILL/);
});

test("concurrent stop() calls share one shutdown: each signal once, same result", async () => {
    const kills = [];
    const child = Object.assign(new EventEmitter(), { pid: 1234, kill: (signal) => kills.push(signal ?? "SIGTERM") });
    const supervisor = superviseChild(child, { label: "shared", env: {}, log: () => {}, forceAfterMs: 20, includeEnvFile: false });

    const first = supervisor.stop();
    const second = supervisor.stop();
    assert.equal(first, second, "callers get the same promise");

    // The child ignores SIGTERM, then exits on SIGKILL.
    await new Promise((resolve) => setTimeout(resolve, 30));
    child.emit("close", null, "SIGKILL");

    const results = await Promise.all([first, second, supervisor.stop()]);
    assert.deepEqual(kills, ["SIGTERM", "SIGKILL"]);
    for (const result of results) assert.deepEqual(result, { code: null, signal: "SIGKILL" });
});

test("a failed spawn counts as an exit and is logged", async () => {
    const child = Object.assign(new EventEmitter(), { pid: undefined, kill: () => {} });
    const logs = [];
    const supervisor = superviseChild(child, { label: "nospawn", env: {}, log: (line) => logs.push(line), includeEnvFile: false });

    child.emit("error", Object.assign(new Error("spawn node ENOENT"), { code: "ENOENT" }));
    assert.deepEqual(await supervisor.exited, { code: null, signal: null, error: "ENOENT" });
    await settle();
    assert.match(logs[0], /\[nospawn\] exited unexpectedly \(spawn error ENOENT\)/);
});
