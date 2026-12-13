// Footer links (src/constants/navigation.js) must never be dead links.
// Run with: pnpm test
//
// router/routes.js imports .vue files, which Node cannot load, so the route
// names are read from its source text.
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";

import { footerNavigation } from "../src/constants/navigation.js";

const source = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const routesSource = source("../src/router/routes.js");

const routeNames = new Set([...routesSource.matchAll(/\bname:\s*["']([^"']+)["']/g)].map((m) => m[1]));

// Lazy-loaded route name -> its page file under src/ ("pages/x.vue").
const routeComponents = new Map(
    [...routesSource.matchAll(/\bname:\s*["']([^"']+)["'],\s*component:\s*\(\)\s*=>\s*import\(["']@\/([^"']+)["']\)/g)]
        .map((m) => [m[1], m[2]]),
);

const links = footerNavigation.flatMap((section) => section.links.map((link) => ({ section: section.title, ...link })));

test("the route names were read from router/routes.js", () => {
    for (const name of ["home", "products", "account", "orders", "wishlist", "not-found"]) {
        assert.ok(routeNames.has(name), `expected route "${name}" in routes.js`);
    }
});

test("every footer link goes to a named route that exists", () => {
    assert.ok(links.length > 0, "the footer has links");

    for (const { section, name, to } of links) {
        const label = `${section} › ${name}`;

        assert.equal(typeof to, "object", `${label}: "to" must be a route object, not a path or URL`);
        assert.equal(to.path, undefined, `${label}: use a route name, not a path`);
        assert.equal(to.hash, undefined, `${label}: no #hash links`);
        assert.ok(routeNames.has(to.name), `${label}: route "${to.name}" is not defined in routes.js`);
        assert.notEqual(to.name, "not-found", `${label}: links to the 404 page`);
        assert.equal(to.params, undefined, `${label}: footer routes take no params`);

        for (const [key, value] of Object.entries(to.query ?? {})) {
            assert.ok(typeof value === "string" && value.trim() !== "", `${label}: query "${key}" must be a non-empty string`);
        }
    }
});

test("every footer route loads a page file that exists", () => {
    for (const { section, name, to } of links) {
        const file = routeComponents.get(to.name);

        assert.ok(file, `${section} › ${name}: route "${to.name}" has no lazy-loaded page`);
        assert.ok(existsSync(new URL(`../src/${file}`, import.meta.url)), `${section} › ${name}: src/${file} does not exist`);
    }
});

test("Customer Service links to the two policy pages, About Us and Contact Us", () => {
    const customerService = footerNavigation.find((section) => section.id === "customer-service");

    assert.deepEqual(customerService.links, [
        { name: "Shipping Policy", to: { name: "shipping" } },
        { name: "Cancellation & Refund Policy", to: { name: "cancellation-refund" } },
        { name: "About Us", to: { name: "about" } },
        { name: "Contact Us", to: { name: "contact" } },
    ]);
    assert.equal(routeComponents.get("shipping"), "pages/shippingPolicyPage.vue");
    assert.equal(routeComponents.get("cancellation-refund"), "pages/cancellationRefundPolicyPage.vue");
    assert.equal(routeComponents.get("about"), "pages/aboutPage.vue");
    assert.equal(routeComponents.get("contact"), "pages/contactPage.vue");
});

test("the About section links to Privacy Policy, then Terms & Conditions", () => {
    const about = footerNavigation.find((section) => section.id === "about");

    assert.deepEqual(about.links, [
        { name: "Privacy Policy", to: { name: "privacy" } },
        { name: "Terms & Conditions", to: { name: "terms" } },
    ]);
    assert.equal(routeComponents.get("privacy"), "pages/privacyPolicyPage.vue");
    assert.equal(routeComponents.get("terms"), "pages/termsPage.vue");
});

test("sections have unique ids and links have unique labels within a section", () => {
    const ids = footerNavigation.map((section) => section.id);
    assert.equal(new Set(ids).size, ids.length);

    for (const section of footerNavigation) {
        const names = section.links.map((link) => link.name);
        assert.equal(new Set(names).size, names.length, `duplicate link in ${section.title}`);
    }
});

test("the footer components use RouterLink only: no href, <a> tags or # links", () => {
    for (const file of ["Footer.vue", "FooterLinks.vue", "FooterBottom.vue"]) {
        const vue = source(`../src/components/layout/Footer/${file}`);

        assert.doesNotMatch(vue, /\bhref\s*=/, `${file} contains an href`);
        assert.doesNotMatch(vue, /<a[\s>]/, `${file} contains an <a> tag`);
        assert.doesNotMatch(vue, /["']#["']/, `${file} contains a "#" link`);
    }
});
