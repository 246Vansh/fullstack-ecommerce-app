<template>
    <Header />

    <main id="main-content" tabindex="-1" class="bg-white">

        <!-- Intro -->
        <section class="bg-surface">
            <div class="mx-auto max-w-3xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
                <p class="text-sm font-semibold uppercase tracking-widest text-brand">
                    Customer Service
                </p>
                <h1 class="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
                    Contact Us
                </h1>
                <p class="mt-5 text-base leading-7 text-slate-600">
                    Welcome to the Contact Us page for {{ APP_CONFIG.appName }}.
                </p>
            </div>
        </section>

        <!-- This is a portfolio/demo project. The only contact channels are the
             two public links the owner approved. Do not add email addresses,
             phone numbers, addresses, a contact form or response times. -->
        <article class="mx-auto max-w-3xl space-y-14 px-4 py-14 sm:px-6 sm:py-16 lg:px-8">

            <section aria-labelledby="demo-notice" class="rounded-panel border border-brand/20 bg-brand-soft p-6 sm:p-8">
                <h2 id="demo-notice" class="flex items-center gap-2 text-base font-semibold text-slate-900">
                    <InformationCircleIcon class="h-5 w-5 text-brand" aria-hidden="true" />
                    A portfolio project, not a retail store
                </h2>
                <ul role="list" class="mt-4 space-y-2 text-sm leading-6 text-slate-700">
                    <li v-for="point in DEMO_NOTICE" :key="point" class="flex gap-3">
                        <CheckIcon class="mt-0.5 h-5 w-5 shrink-0 text-brand" aria-hidden="true" />
                        {{ point }}
                    </li>
                </ul>
            </section>

            <section aria-labelledby="connect">
                <h2 id="connect" class="text-xl font-semibold tracking-tight text-slate-900">
                    Connect with the developer
                </h2>
                <p class="mt-4 text-base leading-7 text-slate-600">
                    To see how the project is built, or to connect with its developer, use the
                    links below.
                </p>

                <ul role="list" class="mt-6 grid gap-4 sm:grid-cols-2">
                    <li v-for="link in DEVELOPER_LINKS" :key="link.url">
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
                            <span class="mt-3 text-sm font-medium break-all text-brand group-hover:underline group-hover:underline-offset-4">
                                {{ link.display }}
                            </span>
                        </a>
                    </li>
                </ul>
            </section>

            <section aria-labelledby="useful-information" class="rounded-panel bg-surface p-6 sm:p-8">
                <h2 id="useful-information" class="text-base font-semibold text-slate-900">
                    Useful information
                </h2>
                <ul role="list" class="mt-4 space-y-2 text-sm">
                    <li v-for="link in USEFUL_LINKS" :key="link.label">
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
import { ArrowTopRightOnSquareIcon, InformationCircleIcon } from "@heroicons/vue/24/outline";
import { CheckIcon } from "@heroicons/vue/20/solid";
import { GithubIcon, LinkedinIcon } from "lucide-vue-next";
import Header from "@/components/layout/Header/Header.vue";
import Footer from "@/components/layout/Footer/Footer.vue";
import { APP_CONFIG } from "@/config";

const DEMO_NOTICE = [
    "This is a portfolio and demo project, not a commercial retail business.",
    "The products are sample and demo catalogue data.",
    "Real customer orders are not fulfilled.",
    "Commercial customer support is not provided.",
];

// The only public links the owner approved.
const DEVELOPER_LINKS = [
    {
        title: "GitHub repository",
        description: "Browse the project's source code.",
        url: "https://github.com/246Vansh/fullstack-ecommerce-app",
        display: "github.com/246Vansh/fullstack-ecommerce-app",
        icon: GithubIcon,
    },
    {
        title: "LinkedIn profile",
        description: "Connect with the developer on LinkedIn.",
        url: "https://www.linkedin.com/in/246vansh",
        display: "linkedin.com/in/246vansh",
        icon: LinkedinIcon,
    },
];

const USEFUL_LINKS = [
    { label: "About Us", to: { name: "about" } },
    { label: "Shipping Policy", to: { name: "shipping" } },
    { label: "Cancellation & Refund Policy", to: { name: "cancellation-refund" } },
    { label: "All Products", to: { name: "products" } },
];

const LINK_CLASS = "font-medium text-brand underline underline-offset-4 transition-colors hover:text-brand-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand rounded-sm";
</script>
