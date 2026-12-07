<template>
    <!-- Bulk Update Stock: choose products -> choose quantities -> preview ->
         confirm -> apply -> result. Nothing is written before "Apply". -->
    <TransitionRoot as="template" :show="open">
        <Dialog class="relative z-50" @close="requestClose">
            <TransitionChild as="template" enter="transition-opacity ease-out duration-150" enter-from="opacity-0"
                enter-to="opacity-100" leave="transition-opacity ease-in duration-100" leave-from="opacity-100" leave-to="opacity-0">
                <div class="fixed inset-0 bg-slate-900/40"></div>
            </TransitionChild>

            <div class="fixed inset-0 overflow-y-auto">
                <div class="flex min-h-full items-center justify-center p-4">
                    <TransitionChild as="template" enter="transition ease-out duration-150" enter-from="opacity-0 scale-95"
                        enter-to="opacity-100 scale-100" leave="transition ease-in duration-100" leave-from="opacity-100 scale-100"
                        leave-to="opacity-0 scale-95">
                        <DialogPanel class="w-full max-w-3xl rounded-card bg-white p-5 shadow-raised sm:p-6">
                            <DialogTitle class="text-lg font-semibold text-slate-900">Bulk update stock</DialogTitle>
                            <p class="mt-1 text-sm text-slate-600">
                                Sets the stock of every active variant of the chosen products. Inactive products and variants are not changed.
                            </p>

                            <!-- ============================== 1. configure -->
                            <form v-if="step === 'configure'" class="mt-5 space-y-6" novalidate @submit.prevent="showPreview">

                                <AdminStatePanel v-if="loadingProducts" kind="loading" title="Loading active products" />
                                <AdminStatePanel v-else-if="loadError" kind="error" title="Products unavailable" :message="loadError">
                                    <PrimaryButton tag="button" variant="outline" @click="loadProducts">Try again</PrimaryButton>
                                </AdminStatePanel>

                                <template v-else>
                                    <!-- Products -->
                                    <fieldset>
                                        <legend class="text-sm font-semibold text-slate-900">Products</legend>
                                        <div class="mt-2 grid gap-2 sm:grid-cols-2">
                                            <label :class="choiceClass(scope === 'all')">
                                                <input v-model="scope" type="radio" value="all" class="accent-brand" />
                                                All active products ({{ products.length }})
                                            </label>
                                            <label :class="choiceClass(scope === 'selected')">
                                                <input v-model="scope" type="radio" value="selected" class="accent-brand" />
                                                Selected products ({{ selectedIds.size }})
                                            </label>
                                        </div>

                                        <div v-if="scope === 'selected'" class="mt-3">
                                            <div class="flex flex-col gap-2 sm:flex-row sm:items-center">
                                                <label for="bulk-stock-search" class="sr-only">Search products</label>
                                                <input id="bulk-stock-search" v-model="search" type="search" placeholder="Search by name or brand"
                                                    class="block min-h-10 w-full rounded-control border border-slate-300 px-3 text-sm focus:border-brand focus:outline-none focus:ring-3 focus:ring-brand/20" />
                                                <div class="flex shrink-0 gap-2">
                                                    <button type="button" :class="smallButtonClass" @click="selectShown">Select shown</button>
                                                    <button type="button" :class="smallButtonClass" :disabled="!selectedIds.size" @click="selectedIds = new Set()">Clear</button>
                                                </div>
                                            </div>

                                            <ul class="mt-2 max-h-64 divide-y divide-slate-100 overflow-y-auto rounded-control border border-slate-200" aria-label="Active products">
                                                <li v-for="product in shownProducts" :key="product.id">
                                                    <label class="flex cursor-pointer items-center gap-3 px-3 py-2 text-sm hover:bg-slate-50">
                                                        <input type="checkbox" class="h-4 w-4 shrink-0 accent-brand" :checked="selectedIds.has(product.id)"
                                                            @change="toggle(product.id)" />
                                                        <span class="min-w-0 flex-1 truncate text-slate-900">{{ product.name }}</span>
                                                        <span class="shrink-0 text-xs text-slate-500 tabular-nums">{{ product.totalStock }} in stock</span>
                                                    </label>
                                                </li>
                                                <li v-if="!shownProducts.length" class="px-3 py-4 text-center text-sm text-slate-500">No matching active products</li>
                                            </ul>
                                        </div>
                                        <p v-if="showErrors && scopeError" class="mt-2 text-sm text-red-700" role="alert">{{ scopeError }}</p>
                                    </fieldset>

                                    <!-- Quantities -->
                                    <fieldset>
                                        <legend class="text-sm font-semibold text-slate-900">Stock per variant</legend>
                                        <div class="mt-2 grid gap-2 sm:grid-cols-2">
                                            <label :class="choiceClass(settings.mode === BULK_MODES.fixed)">
                                                <input v-model="settings.mode" type="radio" :value="BULK_MODES.fixed" class="accent-brand" />
                                                Same quantity for all
                                            </label>
                                            <label :class="choiceClass(settings.mode === BULK_MODES.random)">
                                                <input v-model="settings.mode" type="radio" :value="BULK_MODES.random" class="accent-brand" />
                                                Random quantity in a range
                                            </label>
                                        </div>

                                        <div class="mt-3 grid gap-4 sm:grid-cols-2">
                                            <AdminField v-if="settings.mode === BULK_MODES.fixed" id="bulk-stock-quantity" label="Quantity" required
                                                :hint="`Whole number from 0 to ${maxStock.toLocaleString('en-US')}`" :error="shownErrors.quantity" v-slot="f">
                                                <input :id="f.id" v-bind="f.attrs" v-model.trim="settings.quantity" type="text" inputmode="numeric" :class="f.controlClass" />
                                            </AdminField>
                                            <template v-else>
                                                <AdminField id="bulk-stock-min" label="Minimum" required :error="shownErrors.min" v-slot="f">
                                                    <input :id="f.id" v-bind="f.attrs" v-model.trim="settings.min" type="text" inputmode="numeric" :class="f.controlClass" />
                                                </AdminField>
                                                <AdminField id="bulk-stock-max" label="Maximum" required :error="shownErrors.max" v-slot="f">
                                                    <input :id="f.id" v-bind="f.attrs" v-model.trim="settings.max" type="text" inputmode="numeric" :class="f.controlClass" />
                                                </AdminField>
                                            </template>
                                        </div>
                                        <p class="mt-2 text-xs text-slate-500">Shown in the store as: 0 Sold Out · 1–3 Low Stock · 4 or more In Stock.</p>
                                    </fieldset>
                                </template>

                                <div class="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                                    <button type="button" :class="buttonClass" @click="requestClose">Cancel</button>
                                    <PrimaryButton tag="button" type="submit" :disabled="loadingProducts || Boolean(loadError)">Preview changes</PrimaryButton>
                                </div>
                            </form>

                            <!-- ============================== 2. preview + confirm -->
                            <form v-else-if="step === 'preview'" class="mt-5 space-y-4" novalidate @submit.prevent="apply">
                                <p class="text-sm text-slate-700">
                                    <strong>{{ preview.rows.length }}</strong> {{ plural(preview.rows.length, "product") }},
                                    <strong>{{ variantTotal }}</strong> {{ plural(variantTotal, "variant") }} will be set to the quantities below.
                                </p>
                                <p v-if="preview.excluded.length" class="rounded-control border border-amber-300 bg-amber-50 px-3 py-2 text-sm text-amber-900">
                                    {{ preview.excluded.length }} {{ plural(preview.excluded.length, "product") }} without an active variant will be skipped.
                                </p>

                                <div class="max-h-80 overflow-y-auto rounded-control border border-slate-200">
                                    <table class="min-w-full divide-y divide-slate-200 text-sm">
                                        <caption class="sr-only">Proposed stock per product</caption>
                                        <thead class="sticky top-0 bg-slate-50 text-left text-xs font-semibold uppercase tracking-wide text-slate-600">
                                            <tr>
                                                <th scope="col" class="px-3 py-2">Product</th>
                                                <th scope="col" class="px-3 py-2 text-right">Variants</th>
                                                <th scope="col" class="px-3 py-2 text-right">Current total</th>
                                                <th scope="col" class="px-3 py-2 text-right">New per variant</th>
                                                <th scope="col" class="px-3 py-2">Shown as</th>
                                            </tr>
                                        </thead>
                                        <tbody class="divide-y divide-slate-100">
                                            <tr v-for="row in preview.rows" :key="row.productId">
                                                <td class="max-w-64 truncate px-3 py-2 text-slate-900" :title="row.name">{{ row.name }}</td>
                                                <td class="px-3 py-2 text-right tabular-nums text-slate-600">{{ row.variantCount }}</td>
                                                <td class="px-3 py-2 text-right tabular-nums text-slate-600">{{ row.currentStock }}</td>
                                                <td class="px-3 py-2 text-right font-semibold tabular-nums text-slate-900">{{ row.stock }}</td>
                                                <td class="px-3 py-2"><AdminBadge :tone="stockStatus(row.stock).tone">{{ stockStatus(row.stock).label }}</AdminBadge></td>
                                            </tr>
                                        </tbody>
                                    </table>
                                </div>

                                <label for="bulk-stock-confirm" class="flex cursor-pointer items-start gap-3 rounded-control border border-amber-300 bg-amber-50 p-3 text-sm font-medium text-amber-900">
                                    <input id="bulk-stock-confirm" v-model="acknowledged" type="checkbox" class="mt-0.5 h-4.5 w-4.5 shrink-0 accent-brand" />
                                    I understand this replaces the current stock of {{ variantTotal }} {{ plural(variantTotal, "variant") }}.
                                </label>

                                <div class="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                                    <button type="button" :class="buttonClass" @click="step = 'configure'">Back</button>
                                    <button v-if="settings.mode === BULK_MODES.random" type="button" :class="buttonClass" @click="reshuffle">Reshuffle</button>
                                    <PrimaryButton tag="button" type="submit" :disabled="!acknowledged || !preview.rows.length">
                                        Apply to {{ preview.rows.length }} {{ plural(preview.rows.length, "product") }}
                                    </PrimaryButton>
                                </div>
                            </form>

                            <!-- ============================== 3. applying -->
                            <div v-else-if="step === 'applying'" class="mt-6 space-y-3" role="status" aria-live="polite">
                                <p class="text-sm font-medium text-slate-900">Updating stock… {{ progress.done }} of {{ progress.total }} products</p>
                                <div class="h-2 overflow-hidden rounded-full bg-slate-100">
                                    <div class="h-full bg-brand transition-all" :style="{ width: `${progressPercent}%` }"></div>
                                </div>
                                <p class="text-xs text-slate-500">Keep this window open until it finishes.</p>
                            </div>

                            <!-- ============================== 4. result -->
                            <div v-else class="mt-5 space-y-4">
                                <p role="status" class="rounded-control border px-4 py-3 text-sm font-medium"
                                    :class="outcome.clean ? 'border-green-200 bg-green-50 text-green-800' : 'border-amber-300 bg-amber-50 text-amber-900'">
                                    {{ outcome.headline }}
                                </p>

                                <AdminFormStatus v-if="outcome.abort" :alert="{ kind: 'error', message: outcome.abort }" />

                                <div v-if="outcome.problems.length">
                                    <p class="text-sm font-semibold text-slate-900">Not fully updated</p>
                                    <ul class="mt-2 max-h-56 divide-y divide-slate-100 overflow-y-auto rounded-control border border-slate-200 text-sm">
                                        <li v-for="problem in outcome.problems" :key="problem.productId" class="px-3 py-2">
                                            <span class="font-medium text-slate-900">{{ problem.name ?? `Product #${problem.productId}` }}</span>
                                            <span class="text-slate-600"> — {{ problemText(problem) }}</span>
                                        </li>
                                    </ul>
                                </div>

                                <div class="flex justify-end">
                                    <PrimaryButton tag="button" @click="requestClose">Done</PrimaryButton>
                                </div>
                            </div>
                        </DialogPanel>
                    </TransitionChild>
                </div>
            </div>
        </Dialog>
    </TransitionRoot>
</template>

<script setup>
import { computed, reactive, ref, watch } from "vue";
import { Dialog, DialogPanel, DialogTitle, TransitionChild, TransitionRoot } from "@headlessui/vue";

import AdminBadge from "@/components/admin/ui/adminBadge.vue";
import AdminField from "@/components/admin/form/adminField.vue";
import AdminFormStatus from "@/components/admin/form/adminFormStatus.vue";
import AdminStatePanel from "@/components/admin/ui/adminStatePanel.vue";
import PrimaryButton from "@/components/ui/primaryButton.vue";

import { adminCatalogService } from "@/services/adminCatalogService";
import { parseApiError } from "@/services/apiClient";
import { LIMITS } from "@/utils/adminCatalogRules";
import {
    BULK_MODES, DEFAULT_RANDOM_RANGE, bulkPayload, bulkSettingsErrors, buildBulkPreview, chunk, hasErrors,
} from "@/utils/bulkStock";
import { stockStatus } from "@/utils/stockStatus";

const props = defineProps({
    open: { type: Boolean, default: false },
});

// close: the parent hides the dialog. applied: stock changed, reload the list.
const emit = defineEmits(["close", "applied"]);

const maxStock = LIMITS.maxStock;

const baseClass = "inline-flex min-h-9 items-center justify-center rounded-control px-4 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer";
const buttonClass = `${baseClass} border border-slate-300 bg-white text-slate-900 hover:border-slate-400 hover:bg-slate-50 outline-brand`;
const smallButtonClass = "inline-flex min-h-10 items-center rounded-control border border-slate-300 bg-white px-3 text-sm font-medium text-slate-900 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer";
const choiceClass = (checked) => [
    "flex cursor-pointer items-center gap-2 rounded-control border px-3 py-2.5 text-sm font-medium",
    checked ? "border-brand bg-brand-soft text-slate-900" : "border-slate-300 text-slate-700 hover:border-slate-400",
];

const plural = (count, word) => (count === 1 ? word : `${word}s`);

// ------------------------------------------------------------ state

const step = ref("configure");
const products = ref([]);
const loadingProducts = ref(false);
const loadError = ref("");

const scope = ref("all");
const selectedIds = ref(new Set());
const search = ref("");
const settings = reactive({ mode: BULK_MODES.fixed, quantity: "", ...DEFAULT_RANDOM_RANGE });
const showErrors = ref(false);

const preview = ref({ rows: [], excluded: [] });
const acknowledged = ref(false);
const progress = reactive({ done: 0, total: 0 });
const outcome = ref(null);

// Fresh state every time the dialog opens: stock may have changed meanwhile.
watch(() => props.open, (open) => {
    if (!open) return;

    step.value = "configure";
    scope.value = "all";
    selectedIds.value = new Set();
    search.value = "";
    Object.assign(settings, { mode: BULK_MODES.fixed, quantity: "", ...DEFAULT_RANDOM_RANGE });
    showErrors.value = false;
    acknowledged.value = false;
    outcome.value = null;
    loadProducts();
});

async function loadProducts() {
    loadingProducts.value = true;
    loadError.value = "";

    try {
        products.value = await adminCatalogService.listAllActiveProducts();
    } catch (err) {
        const { status, message } = parseApiError(err);

        loadError.value = status === 403 ? "Your account is no longer accepted as an administrator. Sign out and sign in again." : message;
    } finally {
        loadingProducts.value = false;
    }
}

// ------------------------------------------------------------ selection

const shownProducts = computed(() => {
    const term = search.value.trim().toLowerCase();

    return term
        ? products.value.filter((product) => `${product.name} ${product.brand ?? ""}`.toLowerCase().includes(term))
        : products.value;
});

function toggle(id) {
    const next = new Set(selectedIds.value);

    if (next.has(id)) next.delete(id);
    else next.add(id);
    selectedIds.value = next;
}

function selectShown() {
    selectedIds.value = new Set([...selectedIds.value, ...shownProducts.value.map((product) => product.id)]);
}

const chosenProducts = computed(() => (scope.value === "all"
    ? products.value
    : products.value.filter((product) => selectedIds.value.has(product.id))));

const scopeError = computed(() => {
    if (!products.value.length) return "There are no active products to update.";
    if (!chosenProducts.value.length) return "Select at least one product.";
    return "";
});

// ------------------------------------------------------------ preview

const errors = computed(() => bulkSettingsErrors(settings));
const shownErrors = computed(() => (showErrors.value ? errors.value : {}));

function showPreview() {
    showErrors.value = true;
    if (scopeError.value || hasErrors(errors.value)) return;

    preview.value = buildBulkPreview(chosenProducts.value, settings);
    acknowledged.value = false;
    step.value = "preview";
}

// New random draws; the confirmation applies to these numbers, so ask again.
function reshuffle() {
    preview.value = buildBulkPreview(chosenProducts.value, settings);
    acknowledged.value = false;
}

const variantTotal = computed(() => preview.value.rows.reduce((sum, row) => sum + row.variantCount, 0));

// ------------------------------------------------------------ apply

const progressPercent = computed(() => (progress.total ? Math.round((progress.done / progress.total) * 100) : 0));

async function apply() {
    if (!acknowledged.value || !preview.value.rows.length) return;

    const rows = preview.value.rows;
    const totals = { updated: 0, partial: 0, skipped: 0, failed: 0, updatedVariants: 0 };
    const problems = [];
    let abort = "";

    step.value = "applying";
    Object.assign(progress, { done: 0, total: rows.length });

    // Sequential: one request at a time keeps the row locks short and the
    // progress honest. A request that fails as a whole (network, 403, 422)
    // stops the run: later products are reported as not attempted.
    for (const part of chunk(rows)) {
        try {
            const { summary, results } = await adminCatalogService.bulkUpdateStock(bulkPayload(part));

            for (const key of Object.keys(totals)) totals[key] += summary[key];
            problems.push(...results.filter((result) => result.status !== "updated"));
        } catch (err) {
            const { status, message } = parseApiError(err);

            abort = status === 403
                ? "Your account is no longer accepted as an administrator. Sign out and sign in again."
                : message;
            break;
        }

        progress.done += part.length;
    }

    const notAttempted = rows.length - progress.done;
    const headline = [
        `${totals.updated} of ${rows.length} ${plural(rows.length, "product")} updated (${totals.updatedVariants} ${plural(totals.updatedVariants, "variant")}).`,
        totals.partial && `${totals.partial} partly updated.`,
        totals.skipped && `${totals.skipped} skipped.`,
        totals.failed && `${totals.failed} failed.`,
        notAttempted && `${notAttempted} not attempted.`,
    ].filter(Boolean).join(" ");

    outcome.value = {
        headline,
        abort,
        problems,
        clean: totals.updated === rows.length,
    };
    step.value = "done";

    if (totals.updatedVariants) emit("applied");
}

function problemText(problem) {
    const reason = problem.message ?? "Not updated";

    return problem.status === "partial"
        ? `${problem.updatedVariants} of ${problem.variantCount} variants updated. ${reason}`
        : reason;
}

// Never closes mid-run: the result must be seen.
function requestClose() {
    if (step.value !== "applying") emit("close");
}
</script>
