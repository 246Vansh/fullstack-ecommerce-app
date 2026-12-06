// The resend mail provider (services/mailService.js), with a stubbed Resend
// client: nothing here calls the Resend API or needs a database.
import { test, beforeEach, afterEach, mock } from "node:test";
import assert from "node:assert/strict";

import { sendMail, setResendClient, MAIL_PROVIDERS } from "../services/mailService.js";

const FROM = "Shop <no-reply@shop.example.com>";
const MESSAGE = {
    to: "customer@example.com",
    subject: "Verify your email",
    text: "Open https://shop.example.com/verify-email?token=SECRET-TOKEN",
    html: "<a href=\"https://shop.example.com/verify-email?token=SECRET-TOKEN\">Verify</a>",
};

let saved, calls, reply, errors;

function stubClient() {
    return {
        emails: {
            send: async (payload, options) => {
                calls.push({ payload, options });
                if (reply instanceof Error) throw reply;
                return reply;
            },
        },
    };
}

beforeEach(() => {
    saved = { MAIL_PROVIDER: process.env.MAIL_PROVIDER, MAIL_FROM: process.env.MAIL_FROM };
    process.env.MAIL_PROVIDER = "resend";
    process.env.MAIL_FROM = FROM;
    calls = [];
    reply = { data: { id: "email_123" }, error: null, headers: {} };
    setResendClient(stubClient());
    errors = mock.method(console, "error", () => {});
});

afterEach(() => {
    errors.mock.restore();
    setResendClient(null);
    for (const [key, value] of Object.entries(saved)) {
        if (value === undefined) delete process.env[key];
        else process.env[key] = value;
    }
});

const logged = () => errors.mock.calls.map((call) => String(call.arguments[0]));

test("resend is a valid MAIL_PROVIDER", () => {
    assert.ok(MAIL_PROVIDERS.includes("resend"));
});

test("an accepted message: MAIL_FROM sender, same subject/text/html, a timeout signal, no log", async () => {
    assert.equal(await sendMail(MESSAGE, "verification"), true);

    assert.equal(calls.length, 1);
    assert.deepEqual(calls[0].payload, { from: FROM, ...MESSAGE });
    assert.ok(calls[0].options.signal instanceof AbortSignal);
    assert.deepEqual(logged(), []);
});

test("messageId is not sent to Resend (no custom Message-ID, no idempotency key)", async () => {
    assert.equal(await sendMail({ ...MESSAGE, messageId: "<refund.rfnd_1@shop.example.com>" }, "refund processed"), true);

    assert.deepEqual(calls[0].payload, { from: FROM, ...MESSAGE });
    assert.equal(calls[0].options.idempotencyKey, undefined);
    assert.equal(calls[0].options.headers, undefined);
});

test("an API error resolves false and logs the error name and status, masked, without the body", async () => {
    reply = {
        data: null,
        error: { name: "validation_error", statusCode: 403, message: "You can only send testing emails to your own email address (owner@example.com)." },
        headers: {},
    };

    assert.equal(await sendMail(MESSAGE, "verification"), false);

    const [line, ...rest] = logged();
    assert.deepEqual(rest, []);
    assert.match(line, /^Failed to send verification email to c\*\*\*@example\.com via resend: /);
    assert.match(line, /\(validation_error \| 403\)$/);
    assert.match(line, /o\*\*\*@example\.com/, "addresses in Resend's message are masked");
    for (const hidden of ["owner@example.com", "customer@example.com", "SECRET-TOKEN"]) assert.ok(!line.includes(hidden), hidden);
});

test("a network failure or timeout resolves false; a reply without an id is not delivery", async () => {
    reply = { data: null, error: { name: "application_error", statusCode: null, message: "Unable to fetch data. The request could not be resolved." }, headers: null };
    assert.equal(await sendMail(MESSAGE, "verification"), false);
    assert.match(logged()[0], /via resend: Unable to fetch data\. .* \(application_error\)$/);

    reply = Object.assign(new Error("The operation was aborted due to timeout"), { name: "TimeoutError" });
    assert.equal(await sendMail(MESSAGE, "password reset"), false);

    reply = { data: {}, error: null, headers: {} };
    assert.equal(await sendMail(MESSAGE, "order confirmed"), false);
    assert.match(logged()[2], /via resend: Resend did not accept the message$/);
});
