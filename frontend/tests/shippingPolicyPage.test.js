// Shipping Policy page (src/pages/shippingPolicyPage.vue). Its text must
// describe only what the app does today. Run with: pnpm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const page = readFileSync(new URL("../src/pages/shippingPolicyPage.vue", import.meta.url), "utf8");
const routes = readFileSync(new URL("../src/router/routes.js", import.meta.url), "utf8");

// The visible template, without HTML comments (they explain the rules below).
const template = page.slice(0, page.indexOf("<script")).replace(/<!--[\s\S]*?-->/g, "");

test("/shipping is a named route that loads the page", () => {
    assert.match(routes, /path:\s*"\/shipping",\s*name:\s*"shipping",\s*component:\s*\(\)\s*=>\s*import\("@\/pages\/shippingPolicyPage\.vue"\)/);
    assert.match(routes, /meta:\s*\{\s*title:\s*"Shipping Policy"\s*\}/);
});

test("the page has the standard layout: header, focusable main and footer", () => {
    assert.match(template, /<Header\s*\/>/);
    assert.match(template, /<main id="main-content" tabindex="-1"/);
    assert.match(template, /<Footer\s*\/>/);
    assert.equal((template.match(/<h1[\s>]/g) ?? []).length, 1, "exactly one h1");
});

test("the five order stages are listed in order", () => {
    const names = [...page.matchAll(/\{ name: "(\w+)", description:/g)].map((m) => m[1]);

    assert.deepEqual(names, ["Pending", "Confirmed", "Processing", "Shipped", "Delivered"]);
});

test("the current rules are stated: 0.00 shipping, 30-minute payment, Pending and unpaid cancellation", () => {
    assert.match(template, /shipping shows as 0\.00/);
    assert.match(template, /within 30 minutes/);
    assert.match(template, /Pending<\/strong> and has\s+not been paid/);
    assert.match(template, /Track order/);
});

test("nothing the app does not support is promised", () => {
    const text = template.toLowerCase();

    for (const phrase of [
        "free shipping", "free delivery", "business day", "working day", "guarantee",
        "express", "same-day", "next-day", "worldwide", "international",
        "@", "tel:", "mailto:", "fedex", "ups ", "dhl", "usps",
    ]) {
        assert.ok(!text.includes(phrase), `the page mentions "${phrase}"`);
    }
    assert.doesNotMatch(text, /\b\d+\s*(?:-|to)\s*\d+\s*days?\b|\b\d+\s*days?\b/, "no delivery time in days");
});

test("links are RouterLinks to named routes: no href, <a> tags or # links", () => {
    assert.doesNotMatch(page, /\bhref\s*=/);
    assert.doesNotMatch(page, /<a[\s>]/);
    assert.doesNotMatch(page, /["']#["']/);
    assert.match(template, /<RouterLink :to="\{ name: 'orders' \}"/);
});
