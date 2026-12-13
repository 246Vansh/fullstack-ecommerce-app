<template>
    <Header />

    <main id="main-content" tabindex="-1" class="bg-white">

        <!-- Intro -->
        <section class="bg-surface">
            <div class="mx-auto max-w-3xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
                <p class="text-sm font-semibold uppercase tracking-widest text-brand">
                    About Us
                </p>
                <h1 class="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
                    About {{ APP_CONFIG.appName }}
                </h1>
                <p class="mt-5 text-base leading-7 text-slate-600">
                    {{ APP_CONFIG.appName }} is a full-stack ecommerce demo project, built to
                    demonstrate a modern online shopping experience from browsing the catalogue to
                    checkout and order tracking.
                </p>
                <div class="mt-8 flex flex-col gap-3 sm:flex-row">
                    <PrimaryButton :to="{ name: 'products' }" variant="primary">
                        Browse All Products
                    </PrimaryButton>
                </div>
            </div>
        </section>

        <!-- Every statement below describes this portfolio project as it is
             built. It is not a retail business: do not add a company history,
             founding date, team, mission, customer numbers, achievements or
             addresses. Features listed must exist in the app. -->
        <article class="mx-auto max-w-3xl space-y-14 px-4 py-14 sm:px-6 sm:py-16 lg:px-8">

            <section aria-labelledby="transparency" class="rounded-panel border border-brand/20 bg-brand-soft p-6 sm:p-8">
                <h2 id="transparency" class="flex items-center gap-2 text-base font-semibold text-slate-900">
                    <InformationCircleIcon class="h-5 w-5 text-brand" aria-hidden="true" />
                    A portfolio project, not a retail store
                </h2>
                <div class="mt-3 space-y-3 text-sm leading-6 text-slate-700">
                    <p>
                        This is a portfolio and demo application, not a real retail business.
                        Its catalogue includes sample and demo products, so a product being listed
                        does not mean it is real inventory available for purchase.
                    </p>
                </div>
            </section>

            <section aria-labelledby="features">
                <h2 id="features" class="text-xl font-semibold tracking-tight text-slate-900">
                    What the project demonstrates
                </h2>
                <p class="mt-4 text-base leading-7 text-slate-600">
                    Every feature below is implemented and working in the application.
                </p>

                <ul role="list" class="mt-6 grid gap-4 sm:grid-cols-2">
                    <li v-for="feature in FEATURES" :key="feature.title"
                        class="rounded-card border border-slate-200 p-5">
                        <span aria-hidden="true"
                            class="flex size-10 items-center justify-center rounded-full bg-brand-soft text-brand">
                            <component :is="feature.icon" class="h-5 w-5" />
                        </span>
                        <h3 class="mt-4 font-semibold text-slate-900">{{ feature.title }}</h3>
                        <p class="mt-1 text-sm leading-6 text-slate-600">{{ feature.description }}</p>
                    </li>
                </ul>
            </section>

            <section aria-labelledby="technology">
                <h2 id="technology" class="text-xl font-semibold tracking-tight text-slate-900">
                    Technology
                </h2>
                <p class="mt-4 text-base leading-7 text-slate-600">
                    The application is built with this stack:
                </p>

                <dl class="mt-6 divide-y divide-slate-200 rounded-card border border-slate-200">
                    <div v-for="layer in TECHNOLOGY" :key="layer.area"
                        class="grid gap-1 px-5 py-4 sm:grid-cols-3 sm:gap-4">
                        <dt class="text-sm font-semibold text-slate-900">{{ layer.area }}</dt>
                        <dd class="text-sm leading-6 text-slate-600 sm:col-span-2">{{ layer.tools }}</dd>
                    </div>
                </dl>
            </section>

            <section aria-labelledby="purpose">
                <h2 id="purpose" class="text-xl font-semibold tracking-tight text-slate-900">
                    Project purpose
                </h2>
                <p class="mt-4 text-base leading-7 text-slate-600">
                    The project focuses on demonstrating full-stack engineering across:
                </p>
                <ul role="list" class="mt-5 space-y-3">
                    <li v-for="area in PURPOSE" :key="area" class="flex gap-3 text-base leading-7 text-slate-600">
                        <CheckIcon class="mt-1 h-5 w-5 shrink-0 text-brand" aria-hidden="true" />
                        {{ area }}
                    </li>
                </ul>
            </section>

            <section aria-labelledby="explore" class="rounded-panel bg-surface p-6 sm:p-8">
                <h2 id="explore" class="text-base font-semibold text-slate-900">
                    Explore the store
                </h2>
                <ul role="list" class="mt-4 space-y-2 text-sm">
                    <li v-for="link in EXPLORE" :key="link.label">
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
import {
    AdjustmentsHorizontalIcon,
    CreditCardIcon,
    InformationCircleIcon,
    Squares2X2Icon,
    StarIcon,
    TruckIcon,
    UserCircleIcon,
} from "@heroicons/vue/24/outline";
import { CheckIcon } from "@heroicons/vue/20/solid";
import Header from "@/components/layout/Header/Header.vue";
import Footer from "@/components/layout/Footer/Footer.vue";
import PrimaryButton from "@/components/ui/primaryButton.vue";
import { APP_CONFIG } from "@/config";

// Implemented features only (see the frontend pages and backend services).
const FEATURES = [
    {
        title: "Product browsing and discovery",
        description: "Browse the catalogue by category, with product pages showing images, variants and related products.",
        icon: Squares2X2Icon,
    },
    {
        title: "Search, filtering and sorting",
        description: "Search products and filter by category, brand, size, colour and price, then sort by newest, best selling or price.",
        icon: AdjustmentsHorizontalIcon,
    },
    {
        title: "Product reviews and wishlist",
        description: "Read and write product reviews with star ratings, and save products to a wishlist.",
        icon: StarIcon,
    },
    {
        title: "Online payment and Cash on Delivery",
        description: "Pay online with Razorpay, or choose Cash on Delivery at checkout.",
        icon: CreditCardIcon,
    },
    {
        title: "Customer accounts and sessions",
        description: "Sign up, verify your email, manage your profile and password, and review or end your active sessions.",
        icon: UserCircleIcon,
    },
    {
        title: "Order tracking and notifications",
        description: "Follow each order through its status updates on a tracking timeline, with in-app notifications and order emails.",
        icon: TruckIcon,
    },
];

const TECHNOLOGY = [
    { area: "Frontend", tools: "Vue 3, Vite, Tailwind CSS" },
    { area: "Backend", tools: "Node.js, Express" },
    { area: "Database and ORM", tools: "TiDB Cloud, Prisma" },
    { area: "Payments", tools: "Razorpay" },
    { area: "Deployment", tools: "Vercel, Render" },
];

const PURPOSE = [
    "Full-stack engineering",
    "Frontend development",
    "Backend APIs",
    "Database integration",
    "Payment integration",
    "Order management",
];

const EXPLORE = [
    { label: "All Products", to: { name: "products" } },
    { label: "Shipping Policy", to: { name: "shipping" } },
    { label: "Cancellation & Refund Policy", to: { name: "cancellation-refund" } },
];

const LINK_CLASS = "font-medium text-brand underline underline-offset-4 transition-colors hover:text-brand-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand rounded-sm";
</script>
