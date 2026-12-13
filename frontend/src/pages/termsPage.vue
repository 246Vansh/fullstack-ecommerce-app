<template>
    <Header />

    <main id="main-content" tabindex="-1" class="bg-white">

        <!-- Intro -->
        <section class="bg-surface">
            <div class="mx-auto max-w-3xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
                <p class="text-sm font-semibold uppercase tracking-widest text-brand">
                    About
                </p>
                <h1 class="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
                    Terms &amp; Conditions
                </h1>
                <p class="mt-5 text-base leading-7 text-slate-600">
                    These terms describe how {{ APP_CONFIG.appName }} works: accounts, products,
                    orders, payments, reviews and what administrators can do.
                </p>
                <p class="mt-3 text-sm text-slate-500">
                    Last updated: <time datetime="2026-12-13">December 13, 2026</time>
                </p>
            </div>
        </section>

        <!-- Every statement below matches the application as built (terms
             audit, December 13, 2026): backend/routes, services/orderService.js,
             couponService.js, reviewService.js, adminUserService.js. Do not add
             liability limits, warranty disclaimers, governing law, jurisdiction,
             dispute resolution, compliance claims or guarantees. -->
        <article class="mx-auto max-w-3xl space-y-14 px-4 py-14 sm:px-6 sm:py-16 lg:px-8">

            <!-- Demo notice -->
            <section aria-labelledby="demo-notice" role="note"
                class="rounded-panel border border-amber-300 bg-amber-50 p-6 sm:p-8">
                <h2 id="demo-notice" class="flex items-center gap-2 text-base font-semibold text-amber-900">
                    <ExclamationTriangleIcon class="h-5 w-5 shrink-0 text-amber-600" aria-hidden="true" />
                    A portfolio and demo project
                </h2>
                <ul role="list" class="mt-4 space-y-2 text-sm leading-6 text-amber-900">
                    <li v-for="point in DEMO_NOTICE" :key="point" class="flex gap-3">
                        <span class="mt-2.5 size-1.5 shrink-0 rounded-full bg-amber-600" aria-hidden="true"></span>
                        {{ point }}
                    </li>
                </ul>
            </section>

            <!-- On this page -->
            <nav aria-labelledby="on-this-page" class="rounded-panel bg-surface p-6 sm:p-8">
                <h2 id="on-this-page" class="text-base font-semibold text-slate-900">On this page</h2>
                <ol role="list" class="mt-4 grid gap-x-8 gap-y-2 text-sm sm:grid-cols-2">
                    <li v-for="(section, index) in SECTIONS" :key="section.id" class="flex gap-2">
                        <span class="w-5 shrink-0 text-right text-slate-400" aria-hidden="true">{{ index + 1 }}.</span>
                        <!-- Moves focus without adding a #hash to the URL (as App.vue's skip link). -->
                        <a :href="`#${section.id}`" :class="LINK_CLASS" @click.prevent="jumpTo(section.id)">
                            {{ section.label }}
                        </a>
                    </li>
                </ol>
            </nav>

            <section aria-labelledby="accounts">
                <h2 id="accounts" tabindex="-1" :class="H2_CLASS">Accounts</h2>
                <ul role="list" class="mt-5 space-y-3">
                    <li v-for="item in ACCOUNTS" :key="item" :class="LI_CLASS">
                        <CheckIcon class="mt-1 h-5 w-5 shrink-0 text-brand" aria-hidden="true" />
                        {{ item }}
                    </li>
                </ul>
                <p :class="P_CLASS" class="mt-5">
                    You can delete your account from Account Settings; this requires your password.
                    Deletion replaces your profile details with placeholders and removes some data,
                    but your orders and some other records remain. The
                    <RouterLink :to="{ name: 'privacy' }" :class="LINK_CLASS">Privacy Policy</RouterLink>
                    explains exactly what deletion keeps and removes.
                </p>
            </section>

            <section aria-labelledby="products">
                <h2 id="products" tabindex="-1" :class="H2_CLASS">Products, prices and availability</h2>
                <ul role="list" class="mt-5 space-y-3">
                    <li v-for="item in PRODUCTS" :key="item" :class="LI_CLASS">
                        <CheckIcon class="mt-1 h-5 w-5 shrink-0 text-brand" aria-hidden="true" />
                        {{ item }}
                    </li>
                </ul>
            </section>

            <section aria-labelledby="checkout">
                <h2 id="checkout" tabindex="-1" :class="H2_CLASS">Cart and checkout</h2>
                <ul role="list" class="mt-5 space-y-3">
                    <li v-for="item in CHECKOUT" :key="item" :class="LI_CLASS">
                        <CheckIcon class="mt-1 h-5 w-5 shrink-0 text-brand" aria-hidden="true" />
                        {{ item }}
                    </li>
                </ul>
            </section>

            <section aria-labelledby="orders">
                <h2 id="orders" tabindex="-1" :class="H2_CLASS">Orders and payments</h2>
                <ul role="list" class="mt-5 space-y-3">
                    <li v-for="item in ORDERS" :key="item" :class="LI_CLASS">
                        <CheckIcon class="mt-1 h-5 w-5 shrink-0 text-brand" aria-hidden="true" />
                        {{ item }}
                    </li>
                </ul>

                <p :class="P_CLASS" class="mt-6">After it is placed, an order moves through these stages:</p>
                <ol role="list" aria-label="Order stages"
                    class="mt-4 flex flex-wrap items-center gap-2 text-sm font-semibold text-slate-900">
                    <li v-for="(stage, index) in STAGES" :key="stage" class="flex items-center gap-2">
                        <span class="rounded-full bg-brand-soft px-3 py-1 text-brand">{{ stage }}</span>
                        <ArrowRightIcon v-if="index < STAGES.length - 1" class="h-4 w-4 text-slate-400" aria-hidden="true" />
                    </li>
                </ol>
                <p :class="P_CLASS">
                    Administrators move orders forward one stage at a time; an online order must be
                    paid first. See the
                    <RouterLink :to="{ name: 'shipping' }" :class="LINK_CLASS">Shipping Policy</RouterLink>
                    for tracking and notifications.
                </p>
            </section>

            <section aria-labelledby="cancellations">
                <h2 id="cancellations" tabindex="-1" :class="H2_CLASS">Cancellations and refunds</h2>
                <ul role="list" class="mt-5 space-y-3">
                    <li v-for="item in CANCELLATIONS" :key="item" :class="LI_CLASS">
                        <CheckIcon class="mt-1 h-5 w-5 shrink-0 text-brand" aria-hidden="true" />
                        {{ item }}
                    </li>
                </ul>
                <p :class="P_CLASS" class="mt-5">
                    The <RouterLink :to="{ name: 'cancellation-refund' }" :class="LINK_CLASS">Cancellation &amp; Refund Policy</RouterLink>
                    gives the full details.
                </p>
            </section>

            <section aria-labelledby="reviews">
                <h2 id="reviews" tabindex="-1" :class="H2_CLASS">Reviews</h2>
                <ul role="list" class="mt-5 space-y-3">
                    <li v-for="item in REVIEWS" :key="item" :class="LI_CLASS">
                        <CheckIcon class="mt-1 h-5 w-5 shrink-0 text-brand" aria-hidden="true" />
                        {{ item }}
                    </li>
                </ul>
                <div class="mt-6 rounded-card border border-slate-200 p-5 sm:p-6">
                    <h3 class="font-semibold text-slate-900">Review guidance</h3>
                    <p class="mt-2 text-sm leading-6 text-slate-600">
                        Please keep product reviews relevant, respectful and appropriate. Do not post
                        unlawful, abusive, misleading or private personal information in reviews.
                    </p>
                    <p class="mt-2 text-sm leading-6 text-slate-600">
                        This is guidance for reviewers, not a promise of moderation: the application
                        does not automatically moderate reviews, and administrators have no tool to
                        remove other people's reviews.
                    </p>
                </div>
            </section>

            <section aria-labelledby="wishlist">
                <h2 id="wishlist" tabindex="-1" :class="H2_CLASS">Wishlist</h2>
                <p :class="P_CLASS">
                    Signed-in customers can add products to, and remove them from, their private wishlist.
                </p>
            </section>

            <section aria-labelledby="administrators">
                <h2 id="administrators" tabindex="-1" :class="H2_CLASS">Administrator actions</h2>
                <p :class="P_CLASS">Administrators can:</p>
                <ul role="list" class="mt-5 space-y-3">
                    <li v-for="item in ADMIN_CAN" :key="item" :class="LI_CLASS">
                        <CheckIcon class="mt-1 h-5 w-5 shrink-0 text-brand" aria-hidden="true" />
                        {{ item }}
                    </li>
                </ul>
                <p :class="P_CLASS" class="mt-5">
                    Administrators cannot cancel placed orders, edit placed orders or initiate refunds
                    through the application.
                </p>
            </section>

            <section aria-labelledby="blocked-accounts" class="rounded-panel bg-surface p-6 sm:p-8">
                <h2 id="blocked-accounts" tabindex="-1"
                    class="flex scroll-mt-24 items-center gap-2 text-base font-semibold text-slate-900 focus:outline-none">
                    <InformationCircleIcon class="h-5 w-5 shrink-0 text-brand" aria-hidden="true" />
                    Blocked accounts and existing orders
                </h2>
                <ul role="list" class="mt-4 space-y-2 text-sm leading-6 text-slate-600">
                    <li v-for="item in BLOCKED" :key="item" class="flex gap-3">
                        <span class="mt-2.5 size-1.5 shrink-0 rounded-full bg-brand" aria-hidden="true"></span>
                        {{ item }}
                    </li>
                </ul>
            </section>

            <section aria-labelledby="related-policies">
                <h2 id="related-policies" tabindex="-1" :class="H2_CLASS">Related policies</h2>
                <ul role="list" class="mt-5 grid gap-x-8 gap-y-2 text-sm sm:grid-cols-2">
                    <li v-for="link in RELATED" :key="link.label">
                        <RouterLink :to="link.to" :class="LINK_CLASS">{{ link.label }}</RouterLink>
                    </li>
                </ul>
            </section>

        </article>
    </main>

    <Footer />
</template>

<script setup>
import { RouterLink } from "vue-router";
import { ArrowRightIcon, ExclamationTriangleIcon, InformationCircleIcon } from "@heroicons/vue/24/outline";
import { CheckIcon } from "@heroicons/vue/20/solid";
import Header from "@/components/layout/Header/Header.vue";
import Footer from "@/components/layout/Footer/Footer.vue";
import { APP_CONFIG } from "@/config";

const SECTIONS = [
    { id: "accounts", label: "Accounts" },
    { id: "products", label: "Products, prices and availability" },
    { id: "checkout", label: "Cart and checkout" },
    { id: "orders", label: "Orders and payments" },
    { id: "cancellations", label: "Cancellations and refunds" },
    { id: "reviews", label: "Reviews" },
    { id: "wishlist", label: "Wishlist" },
    { id: "administrators", label: "Administrator actions" },
    { id: "blocked-accounts", label: "Blocked accounts and existing orders" },
    { id: "related-policies", label: "Related policies" },
];

const DEMO_NOTICE = [
    "E-Commerce is a portfolio and demo project, not a commercial retail business.",
    "The catalogue includes sample and demo products.",
    "Orders are not fulfilled as real purchases.",
    "Please do not submit real personal, sensitive or payment information.",
];

const ACCOUNTS = [
    "Creating an account requires your first name, last name, email address and a password of at least 8 characters. A phone number is optional.",
    "Email verification is not required to shop or place orders.",
    "You are responsible for keeping your account credentials secure and for providing accurate information.",
    "The email address on an account cannot currently be changed.",
    "Administrators can block customer accounts. Blocking ends the account's active sessions and prevents sign-in.",
];

const PRODUCTS = [
    "Product descriptions, images, prices, variants and stock may change at any time.",
    "Administrators can update or deactivate products.",
    "Unavailable or out-of-stock products cannot be purchased.",
    "A placed order keeps its own copy of the product and price details it was placed with.",
    "If the order total changes between checkout and placing the order, the order is rejected rather than charging a different amount.",
    "The catalogue includes sample data, which may contain inaccuracies.",
];

const CHECKOUT = [
    "You can build a cart without signing in, but checkout requires sign-in.",
    "When you sign in, your guest cart is merged into your account cart.",
    "Each cart supports one currency.",
    "Coupon codes are subject to their validity dates, minimum order amounts, currency and usage limits.",
    "You must provide the required delivery address information at checkout.",
];

const ORDERS = [
    "Placing an order checks the current product, price, address and coupon information.",
    "Stock is reserved when an order is placed, and every order begins as Pending.",
    "Online payments are processed by Razorpay. Cash on Delivery is also available in the application.",
    "Unpaid online orders are cancelled automatically after 30 minutes, and their reserved stock is released.",
];

const STAGES = ["Pending", "Confirmed", "Processing", "Shipped", "Delivered"];

const CANCELLATIONS = [
    "Customers can cancel an order only while it is Pending and unpaid.",
    "Confirmed, Processing, Shipped, Delivered or paid orders cannot be cancelled through the customer account.",
    "Refunds are issued manually through Razorpay; the application records the refunds that Razorpay reports.",
    "Full and partial refunds of online payments are supported, as described in the Cancellation & Refund Policy.",
    "Refunds for Cash on Delivery orders are not supported through the application.",
    "Return requests are not available through the website.",
];

const REVIEWS = [
    "Only signed-in customers can submit reviews, and each customer can review a product once.",
    "A purchase is not required to review a product.",
    "The Verified Purchase badge appears only when the reviewer has a delivered order containing that product.",
    "Review authors can edit or delete their own reviews.",
    "Public reviews show the reviewer's first name and last initial, rating and review text.",
];

const ADMIN_CAN = [
    "Manage products, categories, variants, inventory and coupons.",
    "Advance orders through their status stages.",
    "Manage customer accounts, including blocking and unblocking them.",
];

const BLOCKED = [
    "Blocking an account ends its sessions and prevents sign-in.",
    "Blocking does not automatically cancel the account's existing orders.",
    "A blocked customer cannot access their account to cancel a Pending Cash on Delivery order.",
    "The application does not provide administrators with an order-cancellation action.",
];

const RELATED = [
    { label: "Privacy Policy", to: { name: "privacy" } },
    { label: "Shipping Policy", to: { name: "shipping" } },
    { label: "Cancellation & Refund Policy", to: { name: "cancellation-refund" } },
    { label: "About Us", to: { name: "about" } },
    { label: "Contact Us", to: { name: "contact" } },
];

const H2_CLASS = "scroll-mt-24 text-xl font-semibold tracking-tight text-slate-900 focus:outline-none";
const P_CLASS = "mt-4 text-base leading-7 text-slate-600";
const LI_CLASS = "flex gap-3 text-base leading-7 text-slate-600";
const LINK_CLASS = "font-medium text-brand underline underline-offset-4 transition-colors hover:text-brand-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand rounded-sm";

// "On this page": scroll to the section and move focus to its heading, so
// keyboard and screen-reader users continue from there.
function jumpTo(id) {
    const heading = document.getElementById(id);
    if (!heading) return;

    const reduceMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    heading.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
    heading.focus({ preventScroll: true });
}
</script>
