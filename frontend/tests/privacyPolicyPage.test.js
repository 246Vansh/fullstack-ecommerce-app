// Privacy Policy page (src/pages/privacyPolicyPage.vue). Every disclosure must
// match the privacy audit of the application; no legal-compliance claims,
// security guarantees, retention periods or third-party practices may be added.
// Run with: pnpm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const page = readFileSync(new URL("../src/pages/privacyPolicyPage.vue", import.meta.url), "utf8");
const routes = readFileSync(new URL("../src/router/routes.js", import.meta.url), "utf8");

const routeNames = new Set([...routes.matchAll(/\bname:\s*["']([^"']+)["']/g)].map((m) => m[1]));

const template = page.slice(0, page.indexOf("<script")).replace(/<!--[\s\S]*?-->/g, "");
const script = page.slice(page.indexOf("<script"));

// Everything a visitor can read: template text plus the script's string data,
// without comments, import statements or the jumpTo helper; tags removed,
// entities decoded, whitespace collapsed.
const scriptData = script
    .replace(/^\s*\/\/.*$/gm, "")
    .replace(/^import[\s\S]*?from\s*["'][^"']+["'];?$/gm, "")
    .replace(/function jumpTo[\s\S]*$/, "")
    .replace(/\\"/g, '"');
const visible = (template + scriptData)
    .replace(/<[^>]+>/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .replace(/\s+([.,:;])/g, "$1");

const has = (phrase) => assert.ok(visible.includes(phrase), `missing: "${phrase}"`);

const APPROVED_URLS = [
    "https://github.com/246Vansh/fullstack-ecommerce-app",
    "https://www.linkedin.com/in/246vansh",
];

test("/privacy is a named route titled Privacy Policy that loads the page", () => {
    assert.match(routes, /path:\s*"\/privacy",\s*name:\s*"privacy",\s*component:\s*\(\)\s*=>\s*import\("@\/pages\/privacyPolicyPage\.vue"\)/);
    assert.match(routes, /meta:\s*\{\s*title:\s*"Privacy Policy"\s*\}/);
});

test("standard layout, one h1 and the Last Updated date", () => {
    assert.match(template, /<Header\s*\/>/);
    assert.match(template, /<main id="main-content" tabindex="-1"/);
    assert.match(template, /<Footer\s*\/>/);
    assert.equal((template.match(/<h1[\s>]/g) ?? []).length, 1, "exactly one h1");
    assert.match(template, /Last updated: <time datetime="2026-12-13">December 13, 2026<\/time>/);
});

test("A. the demo warning appears word for word, before the first policy section", () => {
    has("This is a portfolio and demonstration project. Please do not submit real personal, sensitive, or payment information. Data entered into this application may be stored and processed by the application and its third-party service providers.");
    assert.ok(template.indexOf('id="demo-warning"') < template.indexOf('id="information-collected"'));
});

test("B. information collected", () => {
    has("your name, email address, phone number (optional) and password. Passwords are stored only as bcrypt hashes.");
    has("the name, email, phone number and address saved with each order");
    has("the items, prices, any order note, statuses and timestamps");
    has("Reviews show the reviewer's first name and last initial publicly.");
    has("wishlist");
    has("notifications sent to your account");
    has("Razorpay order, payment and refund references, with their amounts and currency");
    has("request logs record IP addresses, request details and browser information");
});

test("C. how information is used", () => {
    for (const use of ["authentication", "Checkout", "Managing orders", "tracking", "notifications", "transactional emails", "Matching online payments", "Security and rate limiting"]) {
        has(use);
    }
});

test("D. payments: Razorpay processes, the app stores references only", () => {
    has("Online payments are processed by Razorpay");
    has("stores payment references and amounts, not card or bank details");
    has("Razorpay receives your order number, the amount, and the name, email and phone number saved with your order");
});

test("E. cookies and browser storage", () => {
    has("An httpOnly cookie holds a refresh token that keeps you signed in");
    has("Access tokens are kept in memory only");
    has("localStorage, storing only product IDs and quantities");
    has("No analytics, tracking pixels or analytics services were found in the application");
});

test("F. third-party services, and that their own policies apply", () => {
    for (const name of ["Razorpay", "Resend or SMTP", "Vercel", "Render", "TiDB Cloud", "Google Fonts", "External image hosts"]) {
        assert.match(script, new RegExp(`name: "${name}"`), `third party "${name}" is missing`);
    }
    has("your browser may connect directly to the external font and image providers");
    has("governed by its own policies");
});

test("G and H. public reviews, implemented security measures, no guarantee", () => {
    has("each review shows the reviewer's first name and last initial, rating and review text");
    // Reviews display "First L." (backend/services/reviewService.js authorName), never a full name.
    assert.ok(!visible.includes("reviewer's name"), 'say "first name and last initial", not "name"');
    has("Passwords are hashed with bcrypt.");
    has("Refresh tokens and emailed verification and password-reset tokens are stored hashed.");
    has("The refresh token is kept in an httpOnly cookie.");
    has("Helmet security headers, CORS restrictions, a Content Security Policy and rate limiting.");
    has("Input validation, and access controls that separate customer and administrator data.");
    has("no application can be made completely secure");
});

test("I. account controls and exactly what deletion does", () => {
    for (const control of ["Edit your name and phone number.", "shipping addresses", "Change your password.", "End your active sessions.", "Edit or delete your product reviews.", "Delete your account."]) {
        has(control);
    }
    has("Deleting your account requires your password. It does not permanently erase all of your personal information");
    has("profile name, email and phone number are replaced with placeholders");
    has("saved addresses, cart, sessions and emailed links are deleted");
    has("open cash-on-delivery orders are cancelled");
    has("existing orders remain, including the shipping names, emails, phone numbers and addresses saved with them");
    has('reviews remain, with the author shown as "Deleted U."');
    // A deleted account's name becomes "Deleted User", which reviews shorten to "Deleted U.".
    assert.ok(!visible.includes('"Deleted User"'), 'reviews show "Deleted U.", not "Deleted User"');
    has("wishlist items and notifications remain");
});

test("J. retention: the approved wording and log retention", () => {
    has("We retain account and application data while an account is active. When an account is deleted, certain information is anonymized or removed. However, order records, including the contact and shipping details saved with those orders, may remain. Reviews, wishlist items and notifications may also remain associated with the anonymized account. The application does not currently define a fixed retention period for these records.");
    has("controlled by the hosting provider and is not set by the application's code");
});

test("K. contact: exactly the approved links, opened safely; GitHub public warning", () => {
    const urls = [...page.matchAll(/https?:\/\/[^\s"'<>`]+/g)].map((m) => m[0]);
    assert.deepEqual([...new Set(urls)].sort(), [...APPROVED_URLS].sort());

    const external = (template.match(/<a\b[^>]*>/g) ?? []).filter((a) => a.includes("link.url"));
    assert.equal(external.length, 1);
    assert.match(external[0], /target="_blank"/);
    assert.match(external[0], /rel="noopener noreferrer"/);
    assert.match(template, /\(opens in a new tab\)/);

    has("GitHub is public. Never post personal information or private account details in a public issue.");
    has("Use LinkedIn for private enquiries.");
});

test("'On this page' links target real section headings without a bare #", () => {
    const ids = [...script.matchAll(/\{ id: "([\w-]+)", label:/g)].map((m) => m[1]);

    assert.equal(ids.length, 10);
    for (const id of ids) {
        assert.match(template, new RegExp(`<h2 id="${id}" tabindex="-1"`), `no focusable heading for "${id}"`);
    }
    assert.match(template, /<a :href="`#\$\{section\.id\}`"[^>]*@click\.prevent="jumpTo\(section\.id\)"/);
    assert.doesNotMatch(page, /href="#"|["']#["']/);
});

test("internal links go to existing routes", () => {
    const linked = [...template.matchAll(/:to="\{ name: '([\w-]+)' \}"/g)].map((m) => m[1]);

    assert.deepEqual(linked.sort(), ["about", "account", "contact"]);
    for (const name of linked) assert.ok(routeNames.has(name), `missing route "${name}"`);
});

test("L. no legal-compliance claims, guarantees, retention periods or invented practices", () => {
    const lower = visible.toLowerCase();

    for (const phrase of [
        "gdpr", "dpdp", "ccpa", "comply", "compliant", "compliance", "data protection act", "your rights under",
        "guarantee", "100%", "fully secure", "is completely secure", "never be breached", "bank-level", "military-grade",
        "we never share", "we do not share", "we never sell", "permanently deleted", "permanently erased",
        "we store your card", "card details are stored", "pci",
        "within", "respond", "hours", "days", "months", "years",
        "@", "mailto:", "tel:",
    ]) {
        assert.ok(!lower.includes(phrase), `the page mentions "${phrase}"`);
    }
});
