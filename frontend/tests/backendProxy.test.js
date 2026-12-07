// Path handling of the Vercel /api proxy (api/backend.js): only plain API
// paths are forwarded, and the upstream URL can never leave /api/.
// Run with: pnpm test
import { test } from "node:test";
import assert from "node:assert/strict";

import { resolveUpstreamPath, upstreamUrl } from "../api/backend.js";

const ORIGIN = "https://backend.example.com";

// As the rewrite delivers it: /api/backend?__backend_path=<path>&<original query>
const rewritten = (path, query = "") => {
    const url = new URL("https://shop.example.com/api/backend");
    url.searchParams.set("__backend_path", path);
    for (const [key, value] of new URLSearchParams(query)) url.searchParams.append(key, value);
    return url;
};

test("legitimate API paths are forwarded unchanged, with the rest of the query", () => {
    const cases = [
        ["products", "search=red+shoe&page=2&sort=price-asc"],
        ["products/brands", ""],
        ["products/batch", "ids=1,2,3"],
        ["products/42/reviews/mine", ""],
        ["auth/reset-password", ""],
        ["account/sessions/3f2b8c1e-9a4d-4e2b-8c1a-7d6e5f4a3b2c", ""],
        ["orders/7/payment/verify", ""],
        ["admin/orders/7/refunds/3/resend-email", ""],
        ["notifications/read-all", ""],
        ["checkout", "addressId=5&couponCode=SAVE10"],
        ["webhooks/razorpay", ""],
        ["cart/items/", ""],
    ];

    for (const [path, query] of cases) {
        const url = rewritten(path, query);
        assert.equal(resolveUpstreamPath(url), path, path);
        assert.equal(url.searchParams.has("__backend_path"), false, "the routing parameter is not forwarded");

        const target = upstreamUrl(ORIGIN, path, url.search);
        assert.equal(target?.origin, ORIGIN);
        assert.equal(target.pathname, `/api/${path}`);
        assert.equal(target.search, query ? `?${new URLSearchParams(query)}` : "");
    }
});

test("traversal, encoded, backslash and other unsafe paths are refused", () => {
    const unsafe = [
        "", "/", "//", "/products", "products//1", "..", ".", "../admin", "products/../../health", "products/./1",
        "..\\admin", "products\\..\\..\\x", "%2e%2e/admin", "%2E%2E%2Fadmin", "products%2F..%2Fadmin", "products%00",
        "products?x=1", "products#frag", "@evil.example.com/x", "//evil.example.com/x", "evil.example.com:443/x",
        "products/ 1", "products/\t1", "produits/é", "products/1;admin", "x".repeat(513),
    ];

    for (const path of unsafe) {
        assert.equal(resolveUpstreamPath(rewritten(path)), null, JSON.stringify(path));
    }
});

test("a second, client-supplied routing parameter is refused", () => {
    const url = rewritten("products");
    url.searchParams.append("__backend_path", "admin/users");
    assert.equal(resolveUpstreamPath(url), null);
});

test("without the routing parameter, the original /api/ URL is used, and the function's own path is not", () => {
    assert.equal(resolveUpstreamPath(new URL("https://shop.example.com/api/orders/7?x=1")), "orders/7");
    assert.equal(resolveUpstreamPath(new URL("https://shop.example.com/api/backend")), null);
    assert.equal(resolveUpstreamPath(new URL("https://shop.example.com/api/%2e%2e/admin")), null);
    assert.equal(resolveUpstreamPath(new URL("https://shop.example.com/other/path")), null);
});

test("the upstream URL stays on the backend origin under /api/", () => {
    assert.equal(upstreamUrl(ORIGIN, "orders/7", "?page=1").href, `${ORIGIN}/api/orders/7?page=1`);
    // Defence in depth: even an unchecked path cannot change origin or leave /api/.
    for (const path of ["../health", "..\\x", "%2e%2e/x", "./x"]) {
        assert.equal(upstreamUrl(ORIGIN, path, ""), null, path);
    }
});
