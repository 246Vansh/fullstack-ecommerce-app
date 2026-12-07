// Emailed-link token capture (src/router/urlTokens.js): the token leaves the
// address bar before the router starts and is kept in memory only.
// Run with: pnpm test
import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";

import { captureUrlTokens, forgetUrlToken, urlToken } from "../src/router/urlTokens.js";

function fakeHistory() {
    return {
        state: { from: "router" },
        replaced: null,
        replaceState(state, _title, url) { this.replaced = { state, url }; },
    };
}

const at = (href) => ({ href });

beforeEach(() => {
    forgetUrlToken("/reset-password");
    forgetUrlToken("/verify-email");
});

test("reset and verify links: token removed from the URL, other query and hash kept", () => {
    for (const page of ["/reset-password", "/verify-email"]) {
        const history = fakeHistory();
        captureUrlTokens(at(`https://shop.example.com${page}?token=AbC_123-xyz&utm=mail#top`), history);

        assert.deepEqual(history.replaced, { state: { from: "router" }, url: `${page}?utm=mail#top` }, page);
        assert.equal(urlToken(page), "AbC_123-xyz");
    }
});

test("paths are compared case-insensitively, like the router; the typed path is kept", () => {
    const cases = [
        ["/Reset-Password", "/reset-password"],
        ["/RESET-PASSWORD/", "/reset-password"],
        ["/Verify-Email", "/verify-email"],
    ];

    for (const [typed, page] of cases) {
        const history = fakeHistory();
        captureUrlTokens(at(`https://shop.example.com${typed}?token=tok-${page.length}`), history);

        assert.equal(history.replaced?.url, typed, typed);
        assert.equal(urlToken(page), `tok-${page.length}`, typed);
        forgetUrlToken(page);
    }
});

test("other pages and token-less links are left alone", () => {
    for (const href of [
        "https://shop.example.com/products?token=abc",
        "https://shop.example.com/reset-password-help?token=abc",
        "https://shop.example.com/reset-password",
        "https://shop.example.com/verify-email?utm=mail",
    ]) {
        const history = fakeHistory();
        captureUrlTokens(at(href), history);
        assert.equal(history.replaced, null, href);
    }
    assert.equal(urlToken("/reset-password"), "");
});

test("an empty token is removed from the URL but not stored; forget clears a stored one", () => {
    const history = fakeHistory();
    captureUrlTokens(at("https://shop.example.com/reset-password?token="), history);
    assert.equal(history.replaced?.url, "/reset-password");
    assert.equal(urlToken("/reset-password"), "");

    captureUrlTokens(at("https://shop.example.com/verify-email?token=abc"), fakeHistory());
    assert.equal(urlToken("/verify-email"), "abc");
    forgetUrlToken("/verify-email");
    assert.equal(urlToken("/verify-email"), "");
});

test("outside a browser (no location or history) it does nothing", () => {
    assert.doesNotThrow(() => captureUrlTokens(undefined, undefined));
    assert.doesNotThrow(() => captureUrlTokens(at("https://shop.example.com/reset-password?token=x"), {}));
    assert.equal(urlToken("/reset-password"), "");
});
