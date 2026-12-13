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
                    Cancellation &amp; Refund Policy
                </h1>
                <p class="mt-5 text-base leading-7 text-slate-600">
                    This page describes how cancellations and refunds currently work on {{ APP_CONFIG.appName }}.
                </p>
            </div>
        </section>

        <!-- Every statement below matches what the app does today
             (backend/services/orderService.js, refundService.js,
             reservationService.js). Refunds are issued in the Razorpay
             dashboard; the app only records them. Do not add return windows,
             eligibility rules, exchanges, refund timelines or contact details
             until the store supports them. -->
        <article class="mx-auto max-w-3xl space-y-12 px-4 py-14 sm:px-6 sm:py-16 lg:px-8">

            <section aria-labelledby="cancelling">
                <h2 id="cancelling" class="text-xl font-semibold tracking-tight text-slate-900">
                    Cancelling an order
                </h2>
                <div class="mt-4 space-y-4 text-base leading-7 text-slate-600">
                    <p>
                        You can cancel an order yourself while its status is
                        <strong class="font-semibold text-slate-900">Pending</strong> and it has not
                        been paid. Open the order from
                        <RouterLink :to="{ name: 'orders' }" :class="LINK_CLASS">My Orders</RouterLink>
                        and select <strong class="font-semibold text-slate-900">Cancel Order</strong>.
                        The items are returned to stock, and we email you to confirm the cancellation.
                    </p>
                    <p>
                        Once an order is
                        <strong class="font-semibold text-slate-900">Confirmed</strong>,
                        <strong class="font-semibold text-slate-900">Processing</strong>,
                        <strong class="font-semibold text-slate-900">Shipped</strong> or
                        <strong class="font-semibold text-slate-900">Delivered</strong>, it can no
                        longer be cancelled from your account. An order whose online payment has been
                        completed cannot be cancelled from your account either.
                    </p>
                </div>
            </section>

            <section aria-labelledby="unpaid-orders">
                <h2 id="unpaid-orders" class="text-xl font-semibold tracking-tight text-slate-900">
                    Unpaid online orders
                </h2>
                <p class="mt-4 text-base leading-7 text-slate-600">
                    If you choose online payment and do not complete it within 30 minutes, the
                    order is cancelled automatically and the items reserved for it are released.
                </p>
            </section>

            <section aria-labelledby="returns" class="rounded-panel bg-surface p-6 sm:p-8">
                <h2 id="returns" class="flex items-center gap-2 text-base font-semibold text-slate-900">
                    <InformationCircleIcon class="h-5 w-5 text-brand" aria-hidden="true" />
                    Returns
                </h2>
                <p class="mt-3 text-sm leading-6 text-slate-600">
                    Return requests are not currently available through our website.
                </p>
            </section>

            <section aria-labelledby="online-refunds">
                <h2 id="online-refunds" class="text-xl font-semibold tracking-tight text-slate-900">
                    Refunds for online payments
                </h2>
                <div class="mt-4 space-y-4 text-base leading-7 text-slate-600">
                    <p>
                        Refunds for online payments are issued by our team through our payment
                        provider, Razorpay. They are not started automatically by the website, and
                        refunds cannot be requested through the website.
                    </p>
                    <p>
                        When Razorpay reports that a refund has been processed, we email you the
                        refund amount and its refund reference. If your online payment is refunded in
                        full, your order is marked
                        <strong class="font-semibold text-slate-900">Refunded</strong> in your account.
                    </p>
                    <p>
                        Partial refunds are confirmed by email only; they are not currently shown on
                        your order page.
                    </p>
                </div>
            </section>

            <section aria-labelledby="cash-on-delivery">
                <h2 id="cash-on-delivery" class="text-xl font-semibold tracking-tight text-slate-900">
                    Cash-on-delivery orders
                </h2>
                <p class="mt-4 text-base leading-7 text-slate-600">
                    Cash-on-delivery orders can be cancelled while they are
                    <strong class="font-semibold text-slate-900">Pending</strong>. Our website does
                    not currently support recording or processing refunds for cash-on-delivery orders.
                </p>
            </section>

            <section aria-labelledby="unusable-payments">
                <h2 id="unusable-payments" class="text-xl font-semibold tracking-tight text-slate-900">
                    Payments we cannot use
                </h2>
                <p class="mt-4 text-base leading-7 text-slate-600">
                    If we receive a payment for an order that cannot be fulfilled, your order page
                    shows a message explaining that the payment will be refunded to you.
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

const LINK_CLASS = "font-medium text-brand underline underline-offset-4 transition-colors hover:text-brand-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand rounded-sm";
</script>
