// Contact Us page (src/pages/contactPage.vue). A portfolio/demo project: the
// only contact channels are the two public links the owner approved, opened
// safely in a new tab. Run with: pnpm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const page = readFileSync(new URL("../src/pages/contactPage.vue", import.meta.url), "utf8");
const routes = readFileSync(new URL("../src/router/routes.js", import.meta.url), "utf8");

const routeNames = new Set([...routes.matchAll(/\bname:\s*["']([^"']+)["']/g)].map((m) => m[1]));

const template = page.slice(0, page.indexOf("<script")).replace(/<!--[\s\S]*?-->/g, "");
const script = page.slice(page.indexOf("<script"));

// Everything a visitor can read: template text plus the script's string data,
// without comments or import statements, tags removed, whitespace collapsed.
const scriptData = script
    .replace(/^\s*\/\/.*$/gm, "")
    .replace(/^import[\s\S]*?from\s*["'][^"']+["'];?$/gm, "");
const visible = (template + scriptData).replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/\s+/g, " ");

const APPROVED_URLS = [
    "https://github.com/246Vansh/fullstack-ecommerce-app",
    "https://www.linkedin.com/in/246vansh",
];

test("/contact is a named route titled Contact Us that loads the page", () => {
    assert.match(routes, /path:\s*"\/contact",\s*name:\s*"contact",\s*component:\s*\(\)\s*=>\s*import\("@\/pages\/contactPage\.vue"\)/);
    assert.match(routes, /meta:\s*\{\s*title:\s*"Contact Us"\s*\}/);
});

test("the page has the standard layout: header, focusable main, one h1 and footer", () => {
    assert.match(template, /<Header\s*\/>/);
    assert.match(template, /<main id="main-content" tabindex="-1"/);
    assert.match(template, /<Footer\s*\/>/);
    assert.equal((template.match(/<h1[\s>]/g) ?? []).length, 1, "exactly one h1");
    assert.match(visible, /Welcome to the Contact Us page for/);
});

test("the demo notice covers all four points", () => {
    for (const point of [
        "portfolio and demo project, not a commercial retail business",
        "products are sample and demo catalogue data",
        "Real customer orders are not fulfilled",
        "Commercial customer support is not provided",
    ]) {
        assert.ok(visible.includes(point), `notice is missing "${point}"`);
    }
});

test("external links are exactly the two approved URLs", () => {
    const urls = [...page.matchAll(/https?:\/\/[^\s"'<>`]+/g)].map((m) => m[0]);

    assert.deepEqual([...new Set(urls)].sort(), [...APPROVED_URLS].sort());
});

test("external links open in a new tab safely and say so to screen readers", () => {
    const anchors = template.match(/<a\b[^>]*>/g) ?? [];

    assert.equal(anchors.length, 1, "one <a> tag, rendered for each developer link");
    assert.match(anchors[0], /:href="link\.url"/);
    assert.match(anchors[0], /target="_blank"/);
    assert.match(anchors[0], /rel="noopener noreferrer"/);
    assert.match(template, /<span class="sr-only">\(opens in a new tab\)<\/span>/);
});

test("internal links are RouterLinks to existing routes, including the four required ones", () => {
    const linked = [...script.matchAll(/to:\s*\{\s*name:\s*"([\w-]+)"/g)].map((m) => m[1]);

    assert.deepEqual(linked, ["about", "shipping", "cancellation-refund", "products"]);
    for (const name of linked) assert.ok(routeNames.has(name), `missing route "${name}"`);
    assert.doesNotMatch(page, /["']#["']/);
});

test("no form, personal contact details, response times or support promises", () => {
    assert.doesNotMatch(template, /<(form|input|textarea|select)\b/, "no contact form");

    const lower = visible.toLowerCase();
    for (const phrase of [
        "@", "mailto:", "tel:", "email us", "call us", "phone", "address", "whatsapp",
        "we will respond", "we'll respond", "get back to you", "reply within", "response time",
        "within", "hours", "business day", "working day", "24/7", "support team",
    ]) {
        assert.ok(!lower.includes(phrase), `the page mentions "${phrase}"`);
    }
});
