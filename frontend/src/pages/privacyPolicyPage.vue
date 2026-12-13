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
                    Privacy Policy
                </h1>
                <p class="mt-5 text-base leading-7 text-slate-600">
                    This page describes what information {{ APP_CONFIG.appName }} processes, why,
                    and what you can control.
                </p>
                <p class="mt-3 text-sm text-slate-500">
                    Last updated: <time datetime="2026-12-13">December 13, 2026</time>
                </p>
            </div>
        </section>

        <!-- Every statement below matches the application as built (privacy
             audit, December 13, 2026): backend/prisma/schema.prisma,
             services/accountService.js, paymentService.js, server.js,
             frontend/index.html. Do not name specific laws, claim compliance,
             promise security, or state retention periods or third-party
             practices that the code does not establish. -->
        <article class="mx-auto max-w-3xl space-y-14 px-4 py-14 sm:px-6 sm:py-16 lg:px-8">

            <!-- Demo warning -->
            <section aria-labelledby="demo-warning" role="note"
                class="rounded-panel border border-amber-300 bg-amber-50 p-6 sm:p-8">
                <h2 id="demo-warning" class="flex items-center gap-2 text-base font-semibold text-amber-900">
                    <ExclamationTriangleIcon class="h-5 w-5 shrink-0 text-amber-600" aria-hidden="true" />
                    Demo project: please do not enter real information
                </h2>
                <p class="mt-3 text-sm leading-6 text-amber-900">
                    This is a portfolio and demonstration project. Please do not submit real
                    personal, sensitive, or payment information. Data entered into this
                    application may be stored and processed by the application and its
                    third-party service providers.
                </p>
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

            <section aria-labelledby="information-collected">
                <h2 id="information-collected" tabindex="-1" :class="H2_CLASS">Information we collect</h2>
                <p :class="P_CLASS">The application processes the following information:</p>
                <ul role="list" class="mt-5 space-y-3">
                    <li v-for="item in COLLECTED" :key="item.title" :class="LI_CLASS">
                        <CheckIcon class="mt-1 h-5 w-5 shrink-0 text-brand" aria-hidden="true" />
                        <span><strong class="font-semibold text-slate-900">{{ item.title }}:</strong> {{ item.detail }}</span>
                    </li>
                </ul>
            </section>

            <section aria-labelledby="how-used">
                <h2 id="how-used" tabindex="-1" :class="H2_CLASS">How information is used</h2>
                <p :class="P_CLASS">This information is used for:</p>
                <ul role="list" class="mt-5 space-y-3">
                    <li v-for="use in USES" :key="use" :class="LI_CLASS">
                        <CheckIcon class="mt-1 h-5 w-5 shrink-0 text-brand" aria-hidden="true" />
                        {{ use }}
                    </li>
                </ul>
            </section>

            <section aria-labelledby="payments">
                <h2 id="payments" tabindex="-1" :class="H2_CLASS">Payments</h2>
                <div class="mt-4 space-y-4 text-base leading-7 text-slate-600">
                    <p>
                        Online payments are processed by Razorpay, on Razorpay's own payment form.
                        The application stores payment references and amounts, not card or bank details.
                    </p>
                    <p>
                        To start an online payment, Razorpay receives your order number, the amount,
                        and the name, email and phone number saved with your order.
                    </p>
                </div>
            </section>

            <section aria-labelledby="cookies">
                <h2 id="cookies" tabindex="-1" :class="H2_CLASS">Cookies and browser storage</h2>
                <ul role="list" class="mt-5 space-y-3">
                    <li v-for="item in BROWSER_STORAGE" :key="item" :class="LI_CLASS">
                        <CheckIcon class="mt-1 h-5 w-5 shrink-0 text-brand" aria-hidden="true" />
                        {{ item }}
                    </li>
                </ul>
            </section>

            <section aria-labelledby="third-parties">
                <h2 id="third-parties" tabindex="-1" :class="H2_CLASS">Third-party services</h2>
                <p :class="P_CLASS">These services are involved in running the application:</p>

                <dl class="mt-6 divide-y divide-slate-200 rounded-card border border-slate-200">
                    <div v-for="service in THIRD_PARTIES" :key="service.name"
                        class="grid gap-1 px-5 py-4 sm:grid-cols-3 sm:gap-4">
                        <dt class="text-sm font-semibold text-slate-900">{{ service.name }}</dt>
                        <dd class="text-sm leading-6 text-slate-600 sm:col-span-2">{{ service.role }}</dd>
                    </div>
                </dl>

                <p :class="P_CLASS" class="mt-6">
                    When you visit the site, your browser may connect directly to the external font
                    and image providers. Each of these services has its own independent data
                    practices, which are governed by its own policies.
                </p>
            </section>

            <section aria-labelledby="public-information">
                <h2 id="public-information" tabindex="-1" :class="H2_CLASS">Public information</h2>
                <p :class="P_CLASS">
                    Product reviews are public: each review shows the reviewer's first name and last
                    initial, rating and review text on the product page.
                </p>
            </section>

            <section aria-labelledby="security">
                <h2 id="security" tabindex="-1" :class="H2_CLASS">Security</h2>
                <p :class="P_CLASS">The application uses these security measures:</p>
                <ul role="list" class="mt-5 space-y-3">
                    <li v-for="measure in SECURITY" :key="measure" :class="LI_CLASS">
                        <CheckIcon class="mt-1 h-5 w-5 shrink-0 text-brand" aria-hidden="true" />
                        {{ measure }}
                    </li>
                </ul>
                <p :class="P_CLASS" class="mt-5">
                    These measures reduce risk, but no application can be made completely secure,
                    and we cannot promise that information will never be accessed without authorization.
                </p>
            </section>

            <section aria-labelledby="your-controls">
                <h2 id="your-controls" tabindex="-1" :class="H2_CLASS">Your account and data controls</h2>
                <p :class="P_CLASS">
                    In <RouterLink :to="{ name: 'account' }" :class="LINK_CLASS">Account Settings</RouterLink>
                    and on product pages, you can:
                </p>
                <ul role="list" class="mt-5 space-y-3">
                    <li v-for="control in CONTROLS" :key="control" :class="LI_CLASS">
                        <CheckIcon class="mt-1 h-5 w-5 shrink-0 text-brand" aria-hidden="true" />
                        {{ control }}
                    </li>
                </ul>

                <div class="mt-8 rounded-card border border-slate-200 p-5 sm:p-6">
                    <h3 class="font-semibold text-slate-900">What deleting your account does</h3>
                    <p class="mt-2 text-sm leading-6 text-slate-600">
                        Deleting your account requires your password. It does not permanently erase
                        all of your personal information:
                    </p>
                    <ul role="list" class="mt-4 space-y-2 text-sm leading-6 text-slate-600">
                        <li v-for="effect in DELETION" :key="effect" class="flex gap-3">
                            <span class="mt-2.5 size-1.5 shrink-0 rounded-full bg-brand" aria-hidden="true"></span>
                            {{ effect }}
                        </li>
                    </ul>
                </div>
            </section>

            <section aria-labelledby="retention">
                <h2 id="retention" tabindex="-1" :class="H2_CLASS">Data retention</h2>
                <div class="mt-4 space-y-4 text-base leading-7 text-slate-600">
                    <p>
                        We retain account and application data while an account is active. When an
                        account is deleted, certain information is anonymized or removed. However,
                        order records, including the contact and shipping details saved with those
                        orders, may remain. Reviews, wishlist items and notifications may also remain
                        associated with the anonymized account. The application does not currently
                        define a fixed retention period for these records.
                    </p>
                    <p>
                        How long production request logs are kept is controlled by the hosting
                        provider and is not set by the application's code.
                    </p>
                </div>
            </section>

            <section aria-labelledby="questions">
                <h2 id="questions" tabindex="-1" :class="H2_CLASS">Privacy questions and contact</h2>
                <p :class="P_CLASS">
                    For privacy questions about this project, use one of these links.
                </p>

                <ul role="list" class="mt-6 grid gap-4 sm:grid-cols-2">
                    <li v-for="link in CONTACT_LINKS" :key="link.url">
                        <a :href="link.url" target="_blank" rel="noopener noreferrer"
                            class="group flex h-full flex-col rounded-card border border-slate-200 p-5 transition-colors hover:border-brand/40 hover:bg-brand-soft/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand">
                            <span class="flex items-center justify-between">
                                <span aria-hidden="true"
                                    class="flex size-10 items-center justify-center rounded-full bg-brand-soft text-brand">
                                    <component :is="link.icon" class="h-5 w-5" />
                                </span>
                                <ArrowTopRightOnSquareIcon
                                    class="h-5 w-5 text-slate-400 transition-colors group-hover:text-brand"
                                    aria-hidden="true" />
                            </span>
                            <span class="mt-4 font-semibold text-slate-900">
                                {{ link.title }}
                                <span class="sr-only">(opens in a new tab)</span>
                            </span>
                            <span class="mt-1 text-sm leading-6 text-slate-600">{{ link.description }}</span>
                        </a>
                    </li>
                </ul>

                <p class="mt-6 text-sm leading-6 text-slate-600">
                    See also <RouterLink :to="{ name: 'contact' }" :class="LINK_CLASS">Contact Us</RouterLink>
                    and <RouterLink :to="{ name: 'about' }" :class="LINK_CLASS">About Us</RouterLink>.
                </p>
            </section>

        </article>
    </main>

    <Footer />
</template>

<script setup>
import { RouterLink } from "vue-router";
import { ArrowTopRightOnSquareIcon, ExclamationTriangleIcon } from "@heroicons/vue/24/outline";
import { CheckIcon } from "@heroicons/vue/20/solid";
import { GithubIcon, LinkedinIcon } from "lucide-vue-next";
import Header from "@/components/layout/Header/Header.vue";
import Footer from "@/components/layout/Footer/Footer.vue";
import { APP_CONFIG } from "@/config";

const SECTIONS = [
    { id: "information-collected", label: "Information we collect" },
    { id: "how-used", label: "How information is used" },
    { id: "payments", label: "Payments" },
    { id: "cookies", label: "Cookies and browser storage" },
    { id: "third-parties", label: "Third-party services" },
    { id: "public-information", label: "Public information" },
    { id: "security", label: "Security" },
    { id: "your-controls", label: "Your account and data controls" },
    { id: "retention", label: "Data retention" },
    { id: "questions", label: "Privacy questions and contact" },
];

const COLLECTED = [
    { title: "Account details", detail: "your name, email address, phone number (optional) and password. Passwords are stored only as bcrypt hashes." },
    { title: "Addresses and order contact details", detail: "the shipping addresses you save, and the name, email, phone number and address saved with each order." },
    { title: "Orders", detail: "the items, prices, any order note, statuses and timestamps of your orders." },
    { title: "Reviews", detail: "the product reviews and ratings you write. Reviews show the reviewer's first name and last initial publicly." },
    { title: "Wishlist, cart and notifications", detail: "the products on your wishlist and in your cart, and the notifications sent to your account." },
    { title: "Payment references", detail: "Razorpay order, payment and refund references, with their amounts and currency." },
    { title: "Request logs", detail: "in production, request logs record IP addresses, request details and browser information." },
];

const USES = [
    "Signing you in and keeping your account secure (authentication).",
    "Checkout and placing orders.",
    "Managing orders and showing their tracking status.",
    "In-app notifications and transactional emails, such as order updates and password resets.",
    "Matching online payments and refunds to orders.",
    "Security and rate limiting, to protect the application from abuse.",
];

const BROWSER_STORAGE = [
    "An httpOnly cookie holds a refresh token that keeps you signed in. Scripts on the page cannot read it.",
    "Access tokens are kept in memory only, not in browser storage.",
    "If you are not signed in, your cart is kept in your browser's localStorage, storing only product IDs and quantities.",
    "No analytics, tracking pixels or analytics services were found in the application.",
];

const THIRD_PARTIES = [
    { name: "Razorpay", role: "Online payment processing." },
    { name: "Resend or SMTP", role: "Sending transactional emails." },
    { name: "Vercel", role: "Frontend hosting and the API proxy that forwards requests to the backend." },
    { name: "Render", role: "Backend hosting, including production request logs." },
    { name: "TiDB Cloud", role: "The application database." },
    { name: "Google Fonts", role: "Fonts loaded from Google's servers." },
    { name: "External image hosts", role: "Some images are loaded from external image services." },
];

const SECURITY = [
    "Passwords are hashed with bcrypt.",
    "Refresh tokens and emailed verification and password-reset tokens are stored hashed.",
    "The refresh token is kept in an httpOnly cookie.",
    "Helmet security headers, CORS restrictions, a Content Security Policy and rate limiting.",
    "Input validation, and access controls that separate customer and administrator data.",
];

const CONTROLS = [
    "Edit your name and phone number.",
    "Add, edit and delete your shipping addresses.",
    "Change your password.",
    "End your active sessions.",
    "Edit or delete your product reviews.",
    "Delete your account.",
];

const DELETION = [
    "Your profile name, email and phone number are replaced with placeholders.",
    "Your saved addresses, cart, sessions and emailed links are deleted.",
    "Your open cash-on-delivery orders are cancelled.",
    "Your existing orders remain, including the shipping names, emails, phone numbers and addresses saved with them.",
    "Your reviews remain, with the author shown as \"Deleted U.\".",
    "Your wishlist items and notifications remain.",
];

const CONTACT_LINKS = [
    {
        title: "GitHub repository",
        description: "GitHub is public. Never post personal information or private account details in a public issue.",
        url: "https://github.com/246Vansh/fullstack-ecommerce-app",
        icon: GithubIcon,
    },
    {
        title: "LinkedIn profile",
        description: "Use LinkedIn for private enquiries.",
        url: "https://www.linkedin.com/in/246vansh",
        icon: LinkedinIcon,
    },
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
