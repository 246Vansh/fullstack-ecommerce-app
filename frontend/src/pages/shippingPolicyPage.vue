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
                    Shipping Policy
                </h1>
                <p class="mt-5 text-base leading-7 text-slate-600">
                    This page describes how shipping currently works on {{ APP_CONFIG.appName }}.
                </p>
            </div>
        </section>

        <!-- Every statement below matches what the app does today
             (backend/services/pricingService.js, orderService.js,
             reservationService.js). Do not add delivery times, regions,
             carriers or contact details until the store supports them. -->
        <article class="mx-auto max-w-3xl space-y-12 px-4 py-14 sm:px-6 sm:py-16 lg:px-8">

            <section aria-labelledby="shipping-charges">
                <h2 id="shipping-charges" class="text-xl font-semibold tracking-tight text-slate-900">
                    Shipping charges
                </h2>
                <div class="mt-4 space-y-4 text-base leading-7 text-slate-600">
                    <p>
                        Shipping is calculated by our system at checkout and shown in your
                        order summary before you place your order. At present, no shipping
                        charge is added to orders: shipping shows as 0.00.
                    </p>
                    <p>
                        The total shown at checkout is the total you pay. Discount codes
                        apply to your items, not to shipping.
                    </p>
                </div>
            </section>

            <section aria-labelledby="delivery-address">
                <h2 id="delivery-address" class="text-xl font-semibold tracking-tight text-slate-900">
                    Delivery address
                </h2>
                <p class="mt-4 text-base leading-7 text-slate-600">
                    You enter your delivery address at checkout, or choose one saved to
                    your account. Please check it carefully: the address on your order is
                    the one we ship to.
                </p>
            </section>

            <section aria-labelledby="order-stages">
                <h2 id="order-stages" class="text-xl font-semibold tracking-tight text-slate-900">
                    How your order is processed
                </h2>
                <p class="mt-4 text-base leading-7 text-slate-600">
                    After you place an order, it moves through these stages:
                </p>

                <ol role="list" class="mt-6 space-y-3">
                    <li v-for="(stage, index) in STAGES" :key="stage.name"
                        class="flex gap-4 rounded-card border border-slate-200 p-4 sm:p-5">
                        <span aria-hidden="true"
                            class="flex size-8 shrink-0 items-center justify-center rounded-full bg-brand-soft text-sm font-semibold text-brand">
                            {{ index + 1 }}
                        </span>
                        <div>
                            <p class="font-semibold text-slate-900">{{ stage.name }}</p>
                            <p class="mt-1 text-sm leading-6 text-slate-600">{{ stage.description }}</p>
                        </div>
                    </li>
                </ol>

                <p class="mt-6 text-base leading-7 text-slate-600">
                    If you pay online, your order is confirmed only after your payment
                    succeeds. Cash-on-delivery orders are processed without payment in advance.
                </p>
            </section>

            <section aria-labelledby="order-tracking">
                <h2 id="order-tracking" class="text-xl font-semibold tracking-tight text-slate-900">
                    Tracking your order
                </h2>
                <div class="mt-4 space-y-4 text-base leading-7 text-slate-600">
                    <p>
                        You can follow your order's progress at any time from
                        <RouterLink :to="{ name: 'orders' }" :class="LINK_CLASS">My Orders</RouterLink>
                        in your account: open the order and select <strong class="font-semibold text-slate-900">Track order</strong>.
                        The timeline shows your order's current stage and the dates it was
                        placed, shipped and delivered.
                    </p>
                    <p>
                        We notify you in your account at each stage, and email you when your
                        order ships and when it is delivered.
                    </p>
                </div>
            </section>

            <section aria-labelledby="unpaid-orders">
                <h2 id="unpaid-orders" class="text-xl font-semibold tracking-tight text-slate-900">
                    Unpaid online orders
                </h2>
                <p class="mt-4 text-base leading-7 text-slate-600">
                    If you choose online payment, please complete it within 30 minutes.
                    Orders that are not paid in time are cancelled automatically, and their
                    items are released.
                </p>
            </section>

            <section aria-labelledby="cancelling">
                <h2 id="cancelling" class="text-xl font-semibold tracking-tight text-slate-900">
                    Cancelling before shipment
                </h2>
                <p class="mt-4 text-base leading-7 text-slate-600">
                    You can cancel an order yourself from its order page, using
                    <strong class="font-semibold text-slate-900">Cancel Order</strong>, while it
                    is still <strong class="font-semibold text-slate-900">Pending</strong> and has
                    not been paid. Once an order has been confirmed, or its online payment has
                    been completed, it can no longer be cancelled from your account.
                </p>
            </section>

            <section aria-labelledby="not-covered" class="rounded-panel bg-surface p-6 sm:p-8">
                <h2 id="not-covered" class="flex items-center gap-2 text-base font-semibold text-slate-900">
                    <InformationCircleIcon class="h-5 w-5 text-brand" aria-hidden="true" />
                    What this policy does not cover
                </h2>
                <p class="mt-3 text-sm leading-6 text-slate-600">
                    We do not currently offer delivery time estimates, choices of delivery
                    speed, or courier tracking numbers.
                </p>
            </section>

        </article>
    </main>

    <Footer />
</template>

<script setup>
import { RouterLink } from "vue-router";
import { InformationCircleIcon } from "@heroicons/vue/24/outline";
import Header from "@/components/layout/Header/Header.vue";
import Footer from "@/components/layout/Footer/Footer.vue";
import { APP_CONFIG } from "@/config";

// The fulfilment steps in backend/services/orderService.js (FULFILMENT_STEPS).
const STAGES = [
    { name: "Pending", description: "Your order has been received." },
    { name: "Confirmed", description: "We have accepted your order." },
    { name: "Processing", description: "Your order is being prepared for shipping." },
    { name: "Shipped", description: "Your order is on its way." },
    { name: "Delivered", description: "Your order has been delivered." },
];

const LINK_CLASS = "font-medium text-brand underline underline-offset-4 transition-colors hover:text-brand-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand rounded-sm";
</script>
