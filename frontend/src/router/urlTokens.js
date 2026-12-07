// Single-use tokens from emailed links (/reset-password?token=..., and
// /verify-email?token=...) are taken out of the address bar BEFORE the router
// is created and before any API request is sent. Otherwise the first request
// of the page load (the session refresh the router guard awaits) would carry
// the full page URL, token included, in its Referer header to the backend and
// its access log, and the token would stay in browser history.
//
// The token is kept here, in memory only. Reading it does not remove it: the
// header components also call useAuth() on these pages. The page forgets it
// once the token has been used.
export const TOKEN_PAGES = Object.freeze(["/reset-password", "/verify-email"]);

const captured = new Map();

// Runs once at startup (router/captureUrlTokens.js). Also takes the location
// and history to use, so it can run outside a browser.
export function captureUrlTokens(location = globalThis.location, history = globalThis.history) {
    if (!location?.href || typeof history?.replaceState !== "function") return;

    const url = new URL(location.href);
    // vue-router matches paths case-insensitively (/Reset-Password renders the
    // reset page too), so compare the same way. The stored key is lowercase;
    // the address bar keeps the path as it was typed.
    const path = url.pathname.replace(/\/+$/, "").toLowerCase();

    if (!TOKEN_PAGES.includes(path) || !url.searchParams.has("token")) return;

    const token = url.searchParams.get("token");

    url.searchParams.delete("token");
    history.replaceState(history.state, "", `${url.pathname}${url.search}${url.hash}`);

    if (token) captured.set(path, token);
}

export function urlToken(path) {
    return captured.get(path) ?? "";
}

export function forgetUrlToken(path) {
    captured.delete(path);
}
