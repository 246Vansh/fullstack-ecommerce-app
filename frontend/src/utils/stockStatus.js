// One rule for how a stock count is described, everywhere it is shown:
//   0      -> Sold Out
//   1-3    -> Low Stock
//   4+     -> In Stock
// Display only: what can be bought is decided by the server at checkout.
export const LOW_STOCK_MAX = 3;

export const STOCK_STATUSES = {
    soldOut: { key: "sold-out", label: "Sold Out", tone: "danger" },
    low: { key: "low", label: "Low Stock", tone: "warning" },
    inStock: { key: "in-stock", label: "In Stock", tone: "success" },
};

export function stockStatus(stock) {
    const count = Number(stock);

    if (!Number.isFinite(count) || count <= 0) return STOCK_STATUSES.soldOut;
    if (count <= LOW_STOCK_MAX) return STOCK_STATUSES.low;
    return STOCK_STATUSES.inStock;
}

export const isLowStock = (stock) => stockStatus(stock) === STOCK_STATUSES.low;
