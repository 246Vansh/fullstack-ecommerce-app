// Bulk stock update helpers (admin Products page). Pure functions, so the
// preview shown to the admin is exactly what is sent: random quantities are
// drawn once, for the preview, never again at apply time.
//
// The quantity is per variant: POST /api/admin/products/bulk-stock sets every
// active variant of a product to that product's quantity. The server checks
// everything again (0..maxStock, whole numbers, active products only).
import { LIMITS, wholeNumberError } from "./adminCatalogRules.js";

export const BULK_MODES = { fixed: "fixed", random: "random" };
export const DEFAULT_RANDOM_RANGE = { min: "5", max: "20" };

// Products per request; the server accepts up to 100, but every variant is
// its own transaction, so smaller requests stay well inside proxy timeouts
// and let the dialog show progress.
export const BULK_CHUNK_SIZE = 20;

const quantityError = (value, label) => wholeNumberError(value, { label, min: 0, max: LIMITS.maxStock });

// { quantity?, min?, max? } -> errors keyed by field; empty strings mean OK.
export function bulkSettingsErrors({ mode, quantity, min, max }) {
    if (mode === BULK_MODES.fixed) {
        return { quantity: quantityError(quantity, "Quantity") };
    }

    const errors = { min: quantityError(min, "Minimum"), max: quantityError(max, "Maximum") };

    if (!errors.min && !errors.max && Number(min) > Number(max)) {
        errors.max = "Maximum must be at least the minimum";
    }

    return errors;
}

export const hasErrors = (errors) => Object.values(errors).some(Boolean);

// Uniform whole number in [min, max]. `random` is injectable for tests.
export function randomQuantity(min, max, random = Math.random) {
    const low = Math.ceil(Number(min));
    const high = Math.floor(Number(max));

    return low + Math.floor(random() * (high - low + 1));
}

// Products with no active variant are left out: the server would skip them.
export function buildBulkPreview(products, settings, random = Math.random) {
    const rows = [];
    const excluded = [];

    for (const product of products) {
        if (!product.activeVariantCount) {
            excluded.push(product);
            continue;
        }

        rows.push({
            productId: product.id,
            name: product.name,
            variantCount: product.activeVariantCount,
            currentStock: product.totalStock,
            stock: settings.mode === BULK_MODES.fixed
                ? Number(settings.quantity)
                : randomQuantity(settings.min, settings.max, random),
        });
    }

    return { rows, excluded };
}

export function chunk(list, size = BULK_CHUNK_SIZE) {
    const chunks = [];

    for (let index = 0; index < list.length; index += size) chunks.push(list.slice(index, index + size));

    return chunks;
}

export const bulkPayload = (rows) => ({ items: rows.map(({ productId, stock }) => ({ productId, stock })) });
