// Terms & Conditions page (src/pages/termsPage.vue). Every term must match the
// application as built (terms audit); no liability, warranty, governing-law,
// jurisdiction, dispute-resolution or compliance wording may be added.
// Run with: pnpm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const page = readFileSync(new URL("../src/pages/termsPage.vue", import.meta.url), "utf8");
const routes = readFileSync(new URL("../src/router/routes.js", import.meta.url), "utf8");

const routeNames = new Set([...routes.matchAll(/\bname:\s*["']([^"']+)["']/g)].map((m) => m[1]));

const template = page.slice(0, page.indexOf("<script")).replace(/<!--[\s\S]*?-->/g, "");
const script = page.slice(page.indexOf("<script"));

// Everything a visitor can read: template text plus the script's string data,
// without comments, imports or the jumpTo helper; tags removed, whitespace collapsed.
const scriptData = script
    .replace(/^\s*\/\/.*$/gm, "")
    .replace(/^import[\s\S]*?from\s*["'][^"']+["'];?$/gm, "")
    .replace(/function jumpTo[\s\S]*$/, "");
const visible = (template + scriptData)
    .replace(/<[^>]+>/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .replace(/\s+([.,:;])/g, "$1");

const has = (phrase) => assert.ok(visible.includes(phrase), `missing: "${phrase}"`);

test("/terms is a named route titled Terms & Conditions that loads the page", () => {
    assert.match(routes, /path:\s*"\/terms",\s*name:\s*"terms",\s*component:\s*\(\)\s*=>\s*import\("@\/pages\/termsPage\.vue"\)/);
    assert.match(routes, /meta:\s*\{\s*title:\s*"Terms & Conditions"\s*\}/);
});

test("standard layout, one h1 and the Last Updated date", () => {
    assert.match(template, /<Header\s*\/>/);
    assert.match(template, /<main id="main-content" tabindex="-1"/);
    assert.match(template, /<Footer\s*\/>/);
    assert.equal((template.match(/<h1[\s>]/g) ?? []).length, 1, "exactly one h1");
    assert.match(template, /Last updated: <time datetime="2026-12-13">December 13, 2026<\/time>/);
});

test("A. the demo notice comes first and covers all four points", () => {
    has("portfolio and demo project, not a commercial retail business");
    has("catalogue includes sample and demo products");
    has("Orders are not fulfilled as real purchases");
    has("Please do not submit real personal, sensitive or payment information");
    assert.ok(template.indexOf('id="demo-notice"') < template.indexOf('id="accounts"'));
});

test("B. accounts", () => {
    has("first name, last name, email address and a password of at least 8 characters. A phone number is optional.");
    has("Email verification is not required to shop or place orders.");
    has("keeping your account credentials secure and for providing accurate information");
    has("email address on an account cannot currently be changed");
    has("Blocking ends the account's active sessions and prevents sign-in.");
    has("requires your password");
    assert.match(template, /<RouterLink :to="\{ name: 'privacy' \}"[^>]*>Privacy Policy<\/RouterLink>\s*explains exactly what deletion keeps and removes/);
});

test("C. products, prices and availability", () => {
    has("descriptions, images, prices, variants and stock may change");
    has("Administrators can update or deactivate products.");
    has("Unavailable or out-of-stock products cannot be purchased.");
    has("keeps its own copy of the product and price details");
    has("the order is rejected rather than charging a different amount");
    has("sample data, which may contain inaccuracies");
});

test("D. cart and checkout", () => {
    has("checkout requires sign-in");
    has("guest cart is merged into your account cart");
    has("Each cart supports one currency.");
    has("validity dates, minimum order amounts, currency and usage limits");
    has("required delivery address information");
});

test("E. orders and payments, the five stages in order, and the Shipping Policy link", () => {
    has("checks the current product, price, address and coupon information");
    has("Stock is reserved when an order is placed, and every order begins as Pending.");
    has("Online payments are processed by Razorpay. Cash on Delivery is also available");
    has("cancelled automatically after 30 minutes, and their reserved stock is released");
    assert.match(script, /const STAGES = \["Pending", "Confirmed", "Processing", "Shipped", "Delivered"\];/);
    assert.match(template, /:to="\{ name: 'shipping' \}"/);
});

test("F. cancellations and refunds, and the policy link", () => {
    has("cancel an order only while it is Pending and unpaid");
    has("Confirmed, Processing, Shipped, Delivered or paid orders cannot be cancelled through the customer account");
    has("issued manually through Razorpay; the application records the refunds that Razorpay reports");
    has("Full and partial refunds of online payments are supported");
    has("Refunds for Cash on Delivery orders are not supported through the application.");
    has("Return requests are not available through the website.");
    assert.match(template, /:to="\{ name: 'cancellation-refund' \}"/);
});

test("G. reviews, the approved guidance word for word, and no moderation promise", () => {
    has("Only signed-in customers can submit reviews, and each customer can review a product once.");
    has("A purchase is not required to review a product.");
    has("Verified Purchase badge appears only when the reviewer has a delivered order containing that product");
    has("Review authors can edit or delete their own reviews.");
    has("first name and last initial, rating and review text");
    has("Please keep product reviews relevant, respectful and appropriate. Do not post unlawful, abusive, misleading or private personal information in reviews.");
    has("not a promise of moderation");
    has("administrators have no tool to remove other people's reviews");
});

test("H and I. wishlist and administrator actions, with their limits", () => {
    has("add products to, and remove them from, their private wishlist");
    has("Manage products, categories, variants, inventory and coupons.");
    has("Advance orders through their status stages.");
    has("Manage customer accounts");
    has("Administrators cannot cancel placed orders, edit placed orders or initiate refunds through the application.");
});

test("J. blocked accounts and existing orders", () => {
    has("Blocking does not automatically cancel the account's existing orders.");
    has("A blocked customer cannot access their account to cancel a Pending Cash on Delivery order.");
    has("does not provide administrators with an order-cancellation action");
});

test("K. related policies link to the five existing pages", () => {
    const related = [...script.matchAll(/label: "([^"]+)", to: \{ name: "([\w-]+)" \}/g)].map((m) => [m[1], m[2]]);

    assert.deepEqual(related, [
        ["Privacy Policy", "privacy"],
        ["Shipping Policy", "shipping"],
        ["Cancellation & Refund Policy", "cancellation-refund"],
        ["About Us", "about"],
        ["Contact Us", "contact"],
    ]);
});

test("every internal link goes to an existing route; no external links or bare #", () => {
    const linked = [
        ...[...template.matchAll(/:to="\{ name: '([\w-]+)' \}"/g)].map((m) => m[1]),
        ...[...script.matchAll(/to: \{ name: "([\w-]+)" \}/g)].map((m) => m[1]),
    ];
    for (const name of linked) assert.ok(routeNames.has(name), `missing route "${name}"`);

    assert.doesNotMatch(page, /https?:\/\//, "no external links");
    assert.doesNotMatch(page, /href="#"|["']#["']/);
});

test("'On this page' links target real, focusable section headings", () => {
    const ids = [...script.matchAll(/\{ id: "([\w-]+)", label:/g)].map((m) => m[1]);

    assert.equal(ids.length, 10);
    for (const id of ids) {
        assert.match(template, new RegExp(`<h2 id="${id}" tabindex="-1"`), `no focusable heading for "${id}"`);
    }
    assert.match(template, /<a :href="`#\$\{section\.id\}`"[^>]*@click\.prevent="jumpTo\(section\.id\)"/);
});

test("L. no legal clauses, guarantees or over-claims", () => {
    const lower = visible.toLowerCase();

    for (const phrase of [
        "liability", "liable", "warrant", "as is", "as-is", "governing law", "jurisdiction", "arbitration",
        "dispute", "court", "indemn", "gdpr", "dpdp", "comply", "compliant", "compliance", "legally binding",
        "guarantee", "we reserve the right", "sole discretion", "terminate",
        "can change your email", "update your email", "administrators can remove", "can edit placed orders",
        "hours", "days", "@", "mailto:", "tel:",
    ]) {
        assert.ok(!lower.includes(phrase), `the page mentions "${phrase}"`);
    }
});
