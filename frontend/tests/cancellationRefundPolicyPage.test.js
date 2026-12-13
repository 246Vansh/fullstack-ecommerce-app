// Cancellation & Refund Policy page (src/pages/cancellationRefundPolicyPage.vue).
// Its text must describe only what the app does today. Run with: pnpm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const page = readFileSync(new URL("../src/pages/cancellationRefundPolicyPage.vue", import.meta.url), "utf8");
const routes = readFileSync(new URL("../src/router/routes.js", import.meta.url), "utf8");

// The visible template, without HTML comments (they explain the rules below),
// with tags removed and whitespace collapsed so sentences can be matched.
const template = page.slice(0, page.indexOf("<script")).replace(/<!--[\s\S]*?-->/g, "");
const text = template
    .replace(/<[^>]+>/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .replace(/\s+([.,;:])/g, "$1");

test("/cancellation-refund is a named route that loads the page", () => {
    assert.match(routes, /path:\s*"\/cancellation-refund",\s*name:\s*"cancellation-refund",\s*component:\s*\(\)\s*=>\s*import\("@\/pages\/cancellationRefundPolicyPage\.vue"\)/);
    assert.match(routes, /meta:\s*\{\s*title:\s*"Cancellation & Refund Policy"\s*\}/);
});

test("the page has the standard layout: header, focusable main, one h1 and footer", () => {
    assert.match(template, /<Header\s*\/>/);
    assert.match(template, /<main id="main-content" tabindex="-1"/);
    assert.match(template, /<Footer\s*\/>/);
    assert.equal((template.match(/<h1[\s>]/g) ?? []).length, 1, "exactly one h1");
    assert.match(text, /Cancellation & Refund Policy/);
});

test("cancellation: only Pending and unpaid, from the order page, stock returned, email sent", () => {
    assert.match(text, /while its status is Pending and it has not been paid/);
    assert.match(text, /select Cancel Order/);
    assert.match(text, /items are returned to stock/);
    assert.match(text, /email you to confirm the cancellation/);
    assert.match(text, /Confirmed, Processing, Shipped or Delivered, it can no longer be cancelled from your account/);
    assert.match(text, /online payment has been completed cannot be cancelled from your account/);
});

test("unpaid online orders, returns, refunds, COD and unusable payments are stated as built", () => {
    assert.match(text, /within 30 minutes, the order is cancelled automatically and the items reserved for it are released/);
    assert.match(text, /Return requests are not currently available through our website/);
    assert.match(text, /issued by our team through our payment provider, Razorpay/);
    assert.match(text, /not started automatically by the website, and refunds cannot be requested through the website/);
    assert.match(text, /email you the refund amount and its refund reference/);
    assert.match(text, /refunded in full, your order is marked Refunded/);
    assert.match(text, /Partial refunds are confirmed by email only; they are not currently shown on your order page/);
    assert.match(text, /does not currently support recording or processing refunds for cash-on-delivery orders/);
    assert.match(text, /order page shows a message explaining that the payment will be refunded/);
});

test("nothing the app does not support is promised", () => {
    const lower = text.toLowerCase();

    for (const phrase of [
        "return window", "return shipping", "exchange", "eligib", "guarantee",
        "business day", "working day", "instant", "immediately", "within 24",
        "request a refund", "contact us", "support team", "@", "tel:", "mailto:",
    ]) {
        assert.ok(!lower.includes(phrase), `the page mentions "${phrase}"`);
    }
    assert.doesNotMatch(lower, /\b\d+\s*(?:-|to)\s*\d+\s*(?:days?|weeks?)\b|\b\d+\s*(?:days?|weeks?|hours?)\b/, "no refund or return timeline");
});

test("links are RouterLinks to named routes: no href, <a> tags or # links", () => {
    assert.doesNotMatch(page, /\bhref\s*=/);
    assert.doesNotMatch(page, /<a[\s>]/);
    assert.doesNotMatch(page, /["']#["']/);
    assert.match(template, /<RouterLink :to="\{ name: 'orders' \}"/);
});
