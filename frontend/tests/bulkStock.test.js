// Bulk stock helpers (src/utils/bulkStock.js) and the shared stock status
// rule (src/utils/stockStatus.js).
// Run with: pnpm test
import { test } from "node:test";
import assert from "node:assert/strict";

import {
    BULK_MODES, DEFAULT_RANDOM_RANGE, bulkPayload, bulkSettingsErrors, buildBulkPreview, chunk, hasErrors, randomQuantity,
} from "../src/utils/bulkStock.js";
import { STOCK_STATUSES, isLowStock, stockStatus } from "../src/utils/stockStatus.js";

const fixed = (quantity) => ({ mode: BULK_MODES.fixed, quantity });
const random = (min, max) => ({ mode: BULK_MODES.random, min, max });

test("stock status: 0 Sold Out, 1-3 Low Stock, 4+ In Stock", () => {
    assert.equal(stockStatus(0), STOCK_STATUSES.soldOut);
    assert.equal(stockStatus(1), STOCK_STATUSES.low);
    assert.equal(stockStatus(3), STOCK_STATUSES.low);
    assert.equal(stockStatus(4), STOCK_STATUSES.inStock);
    assert.equal(stockStatus(1000), STOCK_STATUSES.inStock);
    assert.equal(stockStatus(undefined), STOCK_STATUSES.soldOut);
    assert.equal(isLowStock(3), true);
    assert.equal(isLowStock(4), false);
    assert.equal(isLowStock(0), false);
});

test("the default random range is 5-20 and valid", () => {
    assert.deepEqual(DEFAULT_RANDOM_RANGE, { min: "5", max: "20" });
    assert.equal(hasErrors(bulkSettingsErrors({ mode: BULK_MODES.random, ...DEFAULT_RANDOM_RANGE })), false);
});

test("quantities must be whole numbers from 0 to 1,000,000", () => {
    assert.equal(hasErrors(bulkSettingsErrors(fixed("0"))), false);
    assert.equal(hasErrors(bulkSettingsErrors(fixed("1000000"))), false);
    for (const bad of ["", "-1", "2.5", "abc", "1000001", "1e3"]) {
        assert.ok(bulkSettingsErrors(fixed(bad)).quantity, `fixed ${JSON.stringify(bad)} should be rejected`);
    }
    assert.ok(bulkSettingsErrors(random("-1", "5")).min);
    assert.ok(bulkSettingsErrors(random("5", "x")).max);
});

test("the random minimum may not exceed the maximum", () => {
    assert.ok(bulkSettingsErrors(random("21", "20")).max);
    assert.equal(hasErrors(bulkSettingsErrors(random("7", "7"))), false);
});

test("random quantities stay inside the range, both ends included", () => {
    assert.equal(randomQuantity(5, 20, () => 0), 5);
    assert.equal(randomQuantity(5, 20, () => 0.999999), 20);
    for (let i = 0; i < 1000; i += 1) {
        const value = randomQuantity("5", "20");
        assert.ok(Number.isInteger(value) && value >= 5 && value <= 20, `${value} out of range`);
    }
});

test("the preview skips products without active variants and keeps what will be sent", () => {
    const products = [
        { id: 1, name: "A", activeVariantCount: 2, totalStock: 0 },
        { id: 2, name: "B", activeVariantCount: 0, totalStock: 0 },
        { id: 3, name: "C", activeVariantCount: 1, totalStock: 9 },
    ];

    const { rows, excluded } = buildBulkPreview(products, fixed("12"));
    assert.deepEqual(rows.map((row) => [row.productId, row.stock, row.variantCount, row.currentStock]), [[1, 12, 2, 0], [3, 12, 1, 9]]);
    assert.deepEqual(excluded.map((product) => product.id), [2]);

    // The payload carries the previewed numbers, not new random draws.
    const randomRows = buildBulkPreview(products, random("5", "20"), () => 0.5).rows;
    assert.deepEqual(bulkPayload(randomRows), { items: [{ productId: 1, stock: 13 }, { productId: 3, stock: 13 }] });
});

test("chunk splits into requests of at most the given size", () => {
    assert.deepEqual(chunk([1, 2, 3, 4, 5], 2), [[1, 2], [3, 4], [5]]);
    assert.deepEqual(chunk([], 2), []);
    assert.equal(chunk(Array.from({ length: 45 }, (_, i) => i)).length, 3);
});
