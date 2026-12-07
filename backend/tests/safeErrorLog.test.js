// Unit tests for utils/safeErrorLog.js: in production only the error's type,
// code and stack frames are logged, never its message. No database; the
// "sensitive" values below are fake markers.
import { test } from "node:test";
import assert from "node:assert/strict";

import { describeError, logError } from "../utils/safeErrorLog.js";

const SENSITIVE = [
    "mysql://app:hunter2-FAKE@db.example.test:3306/shop",
    "SELECT * FROM User WHERE email = 'victim@example.test'",
    "hunter2-FAKE",
    "victim@example.test",
];

function sensitiveError() {
    const err = new Error(`Query failed: ${SENSITIVE[1]} on ${SENSITIVE[0]}`);
    err.code = "P2010";
    return err;
}

// Runs fn with console.error captured; returns everything it wrote as text.
function captureConsoleError(fn) {
    const original = console.error;
    const lines = [];
    console.error = (...args) => {
        lines.push(args.map((a) => (a instanceof Error ? `${a.message}\n${a.stack}` : String(a))).join(" "));
    };
    try {
        fn();
    } finally {
        console.error = original;
    }
    return lines.join("\n");
}

test("production log omits the message and anything sensitive in it", () => {
    const out = captureConsoleError(() => logError("Order failed", sensitiveError(), { NODE_ENV: "production" }));

    assert.match(out, /^Order failed: Error \[P2010\]\n\s+at /);
    assert.ok(!out.includes("Query failed"), "raw message must not be logged");
    for (const value of SENSITIVE) assert.ok(!out.includes(value), `must not log ${value}`);
});

test("describeError keeps name, code and at most 10 stack frames", () => {
    const err = sensitiveError();
    err.stack = [`Error: ${err.message}`, ...Array.from({ length: 15 }, (_, i) => `    at frame${i} (file.js:${i}:1)`)].join("\n");

    const text = describeError(err);
    const frames = text.split("\n").slice(1);

    assert.equal(text.split("\n")[0], "Error [P2010]");
    assert.equal(frames.length, 10);
    assert.ok(frames.every((line) => /^\s+at frame\d+ /.test(line)));
    for (const value of SENSITIVE) assert.ok(!text.includes(value));
});

test("a message spanning several lines cannot slip into the stack frames", () => {
    const err = new TypeError("first line\nsecret on second line: hunter2-FAKE");
    const text = describeError(err);

    assert.ok(text.startsWith("TypeError"));
    assert.ok(!text.includes("hunter2-FAKE"));
    assert.ok(!text.includes("first line"));
});

test("unsafe or oversized error codes are dropped", () => {
    for (const code of ["has space", "x".repeat(65), "a;b", "victim@example.test"]) {
        const err = new Error("boom");
        err.code = code;
        err.stack = "Error: boom";
        assert.equal(describeError(err), "Error", `code ${JSON.stringify(code)}`);
    }
});

test("non-Error values are described by type only", () => {
    assert.equal(describeError("password=hunter2-FAKE"), "string");
    assert.equal(describeError(undefined), "undefined");
    assert.equal(describeError({ message: "hunter2-FAKE" }), "object");
    assert.equal(describeError(null), "object");
});

test("outside production the full error is logged for debugging", () => {
    const out = captureConsoleError(() => logError("Order failed", sensitiveError(), { NODE_ENV: "development" }));
    assert.ok(out.includes("Query failed"));
});
