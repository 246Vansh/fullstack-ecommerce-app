// About Us page (src/pages/aboutPage.vue). This is a portfolio/demo project:
// the page must say so, list only implemented features, and make no business
// claims. Run with: pnpm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const page = readFileSync(new URL("../src/pages/aboutPage.vue", import.meta.url), "utf8");
const routes = readFileSync(new URL("../src/router/routes.js", import.meta.url), "utf8");

const routeNames = new Set([...routes.matchAll(/\bname:\s*["']([^"']+)["']/g)].map((m) => m[1]));

const template = page.slice(0, page.indexOf("<script")).replace(/<!--[\s\S]*?-->/g, "");
const script = page.slice(page.indexOf("<script"));

// Everything a visitor can read: template text plus the script's string data,
// without HTML or JS comments or import statements ("@/..." paths), tags
// removed and whitespace collapsed.
const scriptData = script
    .replace(/^\s*\/\/.*$/gm, "")
    .replace(/^import[\s\S]*?from\s*["'][^"']+["'];?$/gm, "");
const visible = (template + scriptData)
    .replace(/<[^>]+>/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ");

test("/about is a named route titled About Us that loads the page", () => {
    assert.match(routes, /path:\s*"\/about",\s*name:\s*"about",\s*component:\s*\(\)\s*=>\s*import\("@\/pages\/aboutPage\.vue"\)/);
    assert.match(routes, /meta:\s*\{\s*title:\s*"About Us"\s*\}/);
});

test("the page has the standard layout: header, focusable main, one h1 and footer", () => {
    assert.match(template, /<Header\s*\/>/);
    assert.match(template, /<main id="main-content" tabindex="-1"/);
    assert.match(template, /<Footer\s*\/>/);
    assert.equal((template.match(/<h1[\s>]/g) ?? []).length, 1, "exactly one h1");
});

test("it says plainly that this is a demo project with sample products", () => {
    assert.match(visible, /is a full-stack ecommerce demo project/);
    assert.match(visible, /portfolio and demo application, not a real retail business/);
    assert.match(visible, /catalogue includes sample and demo products/);
    assert.match(visible, /does not mean it is real inventory available for purchase/);
});

test("the six implemented features, the stack and the purpose are listed", () => {
    const titles = [...script.matchAll(/title: "([^"]+)"/g)].map((m) => m[1]);
    assert.deepEqual(titles, [
        "Product browsing and discovery",
        "Search, filtering and sorting",
        "Product reviews and wishlist",
        "Online payment and Cash on Delivery",
        "Customer accounts and sessions",
        "Order tracking and notifications",
    ]);

    for (const tool of ["Vue 3", "Vite", "Tailwind CSS", "Node.js", "Express", "TiDB Cloud", "Prisma", "Razorpay", "Vercel", "Render"]) {
        assert.ok(visible.includes(tool), `technology "${tool}" is missing`);
    }

    for (const area of ["Full-stack engineering", "Frontend development", "Backend APIs", "Database integration", "Payment integration", "Order management"]) {
        assert.ok(visible.includes(`"${area}"`), `purpose "${area}" is missing`);
    }
});

test("no company history, team, numbers, achievements or contact details", () => {
    const lower = visible.toLowerCase();

    for (const phrase of [
        "founded", "established", "since ", "our team", "our founder", "our mission", "our vision", "our story",
        "headquarter", "award", "trusted by", "happy customers", "leading", "best-in-class", "guarantee",
        "@", "tel:", "mailto:", "contact us", "address",
    ]) {
        assert.ok(!lower.includes(phrase), `the page mentions "${phrase}"`);
    }
    // No years, counts or percentages ("Vue 3" is the only number allowed).
    assert.doesNotMatch(visible, /\b\d{2,}\b|%/, "no numbers or percentages");
});

test("every link is a RouterLink to an existing named route", () => {
    assert.doesNotMatch(page, /\bhref\s*=/);
    assert.doesNotMatch(page, /<a[\s>]/);
    assert.doesNotMatch(page, /["']#["']/);

    const linked = [...page.matchAll(/to:?\s*"?\{\s*name:\s*'?"?([\w-]+)/g)].map((m) => m[1]);
    for (const name of ["products", "shipping", "cancellation-refund"]) {
        assert.ok(linked.includes(name), `the page should link to "${name}"`);
    }
    for (const name of linked) {
        assert.ok(routeNames.has(name), `the page links to missing route "${name}"`);
    }
});
