const toNum = (v) => {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
};
const toWan = (v) => Number((toNum(v) / 10000).toFixed(2));
const pct = (v, d = 2) => Number((toNum(v) * 100).toFixed(d));
const round = (v, d = 2) => Number(toNum(v).toFixed(d));

const REGION_MAP = {
  Africa: "非洲",
  "Middle East": "中东",
  "South America": "南美",
  Other: "其他",
};

export function normalizeKPI(rows) {
  const r = rows[0];
  if (!r) return null;
  return {
    productCount: toNum(r.product_count),
    skuCount: toNum(r.sku_count),
    currentInventoryQty: toNum(r.current_inventory_qty),
    currentInventoryAmount: toNum(r.current_inventory_amount_rmb),
    availableQty: toNum(r.available_qty),
    lockedQty: toNum(r.locked_qty),
    qcHoldQty: toNum(r.qc_hold_qty),
    defectiveQty: toNum(r.defective_qty),
    historicalSalesQty: toNum(r.historical_sales_qty),
    historicalSalesAmount: toNum(r.historical_sales_amount_rmb),
    historicalNetProfit: toNum(r.historical_net_profit_rmb),
  };
}

export function normalizeAgeBuckets(rows) {
  const order = ["0-15天", "16-30天", "31-60天", "61-90天", "91-180天", "180天以上"];
  const orderMap = Object.fromEntries(order.map((b, i) => [b, i]));
  return rows
    .map((r) => ({
      bucket: r.age_bucket,
      sort: orderMap[r.age_bucket] ?? 99,
      inventoryQty: toNum(r.inventory_qty),
      inventoryAmount: toNum(r.inventory_amount_rmb),
      inventoryVolume: round(r.inventory_volume_cbm, 3),
      availableQty: toNum(r.available_qty),
      lockedQty: toNum(r.locked_qty),
      qcHoldQty: toNum(r.qc_hold_qty),
      defectiveQty: toNum(r.defective_qty),
    }))
    .sort((a, b) => a.sort - b.sort);
}

export function normalizeInventoryByProduct(rows) {
  return rows.map((r) => ({
    productId: toNum(r.product_id),
    productCode: r.product_code,
    productName: r.product_name,
    category: r.category,
    currentQty: toNum(r.current_qty),
    currentAmount: toNum(r.current_amount_rmb),
    currentVolume: round(r.current_volume_cbm, 3),
  }));
}

export function normalizeCategorySizeColor(rows) {
  return rows.map((r) => ({
    category: r.category,
    color: r.color,
    size: r.size,
    sizeGroup: r.size_group,
    inventoryQty: toNum(r.inventory_qty),
    inventoryAmount: toNum(r.inventory_amount_rmb),
  }));
}

export function normalizeSellThrough(rows) {
  return rows.map((r) => ({
    productId: toNum(r.product_id),
    productCode: r.product_code,
    productName: r.product_name,
    category: r.category,
    lifecycleStatus: r.lifecycle_status,
    salesQty: toNum(r.sales_qty),
    currentQty: toNum(r.current_qty),
    simulatedInboundQty: toNum(r.simulated_inbound_qty),
    sellThroughRate: toNum(r.sell_through_rate),
    currentAmount: toNum(r.current_amount_rmb),
    salesAmount: toNum(r.sales_amount_rmb),
    productAgeDays: toNum(r.product_age_days),
  }));
}

export function normalizeSlowMoving(rows) {
  return rows.map((r) => ({
    productId: toNum(r.product_id),
    productCode: r.product_code,
    productName: r.product_name,
    category: r.category,
    lifecycleStatus: r.lifecycle_status,
    salesQty: toNum(r.sales_qty),
    currentQty: toNum(r.current_qty),
    sellThroughRate: toNum(r.sell_through_rate),
    currentAmount: toNum(r.current_amount_rmb),
    salesAmount: toNum(r.sales_amount_rmb),
    productAgeDays: toNum(r.product_age_days),
    action: r.slow_moving_action,
  }));
}

export function normalizeInventoryABC(rows) {
  return rows.map((r) => ({
    productId: toNum(r.product_id),
    productCode: r.product_code,
    productName: r.product_name,
    category: r.category,
    currentQty: toNum(r.current_qty),
    currentAmount: toNum(r.current_amount_rmb),
    cumulativeRatio: toNum(r.cumulative_amount_ratio),
    abcClass: r.abc_class,
  }));
}

export function normalizeSalesMonthly(rows) {
  return rows.map((r) => ({
    month: r.month,
    orderCount: toNum(r.order_count),
    salesQty: toNum(r.sales_qty),
    salesAmount: toNum(r.sales_amount_rmb),
    salesVolume: round(r.sales_volume_cbm, 3),
    grossProfit: toNum(r.gross_profit_rmb),
    netProfit: toNum(r.net_profit_rmb),
    netProfitRate: toNum(r.net_profit_rate),
  })).sort((a, b) => a.month.localeCompare(b.month));
}

export function normalizeRegionSales(rows) {
  return rows.map((r) => ({
    region: REGION_MAP[r.customer_region] ?? r.customer_region,
    customerCount: toNum(r.customer_count),
    orderCount: toNum(r.order_count),
    salesQty: toNum(r.sales_qty),
    salesAmount: toNum(r.sales_amount_rmb),
    salesVolume: round(r.sales_volume_cbm, 3),
    grossProfit: toNum(r.gross_profit_rmb),
    netProfit: toNum(r.net_profit_rmb),
    netProfitRate: toNum(r.net_profit_rate),
  }));
}

export function normalizeSalespeople(rows) {
  return rows.map((r) => ({
    salespersonId: toNum(r.salesperson_id),
    name: r.salesperson,
    regionFocus: r.region_focus,
    customerCount: toNum(r.customer_count),
    orderCount: toNum(r.order_count),
    salesQty: toNum(r.sales_qty),
    salesAmount: toNum(r.sales_amount_rmb),
    grossProfit: toNum(r.gross_profit_rmb),
    netProfit: toNum(r.net_profit_rmb),
    salesShare: toNum(r.sales_share),
    targetAchievement: toNum(r.target_achievement_ratio),
  }));
}

export function normalizeCustomerProfit(rows) {
  return rows.map((r) => ({
    customerId: toNum(r.customer_id),
    customerCode: r.customer_code,
    customerName: r.customer_name,
    region: r.region,
    country: r.country,
    customerType: r.customer_type,
    customerLevel: r.customer_level,
    orderCount: toNum(r.order_count),
    projectCount: toNum(r.project_count),
    salesQty: toNum(r.sales_qty),
    salesAmount: toNum(r.sales_amount_rmb),
    grossProfit: toNum(r.gross_profit_rmb),
    capitalCost: toNum(r.capital_cost_rmb),
    warehouseCost: toNum(r.warehouse_cost_rmb),
    salesExpense: toNum(r.sales_expense_rmb),
    netProfit: toNum(r.net_profit_rmb),
    netProfitRate: toNum(r.net_profit_rate),
    avgInventoryAge: round(r.avg_inventory_age_at_sale, 1),
  }));
}

export function normalizeProductProfit(rows) {
  return rows.map((r) => ({
    productId: toNum(r.product_id),
    productCode: r.product_code,
    productName: r.product_name,
    category: r.category,
    lifecycleStatus: r.lifecycle_status,
    salesQty: toNum(r.sales_qty),
    salesAmount: toNum(r.sales_amount_rmb),
    purchaseCost: toNum(r.purchase_cost_rmb),
    grossProfit: toNum(r.gross_profit_rmb),
    grossProfitRate: toNum(r.gross_profit_rate),
    netProfit: toNum(r.net_profit_rmb),
    netProfitRate: toNum(r.net_profit_rate),
    avgInventoryAge: round(r.avg_inventory_age_at_sale, 1),
    capitalCost: toNum(r.capital_cost_rmb),
    warehouseCost: toNum(r.warehouse_cost_rmb),
  }));
}

export function normalizeNegativeOrders(rows) {
  return rows.map((r) => ({
    orderId: toNum(r.order_id),
    outboundNo: r.outbound_no,
    outboundDate: r.outbound_date,
    customerId: toNum(r.customer_id),
    customerName: r.customer_name,
    region: r.region,
    orderType: r.order_type,
    itemCount: toNum(r.item_count),
    totalQty: toNum(r.total_qty),
    saleAmount: toNum(r.sale_amount_rmb),
    outboundCost: toNum(r.outbound_cost_rmb),
    grossProfit: toNum(r.gross_profit_rmb),
    capitalCost: toNum(r.capital_cost_rmb),
    warehouseCost: toNum(r.warehouse_cost_rmb),
    salesExpense: toNum(r.sales_expense_rmb),
    netProfit: toNum(r.net_profit_rmb),
    netProfitRate: toNum(r.net_profit_rate),
    avgInventoryAge: round(r.avg_inventory_age_at_sale, 1),
  }));
}

export function normalizeOrderStructure(rows) {
  const order = ["1行", "2-5行", "6-10行", "10行以上"];
  const orderMap = Object.fromEntries(order.map((b, i) => [b, i]));
  return rows
    .map((r) => ({
      bucket: r.order_item_bucket,
      sort: orderMap[r.order_item_bucket] ?? 99,
      orderCount: toNum(r.order_count),
      avgOrderQty: round(r.avg_order_qty, 1),
      avgOrderAmount: toNum(r.avg_order_amount_rmb),
      totalSalesAmount: toNum(r.total_sales_amount_rmb),
    }))
    .sort((a, b) => a.sort - b.sort);
}

export function normalizePurchaseMonthly(rows) {
  return rows.map((r) => ({
    month: r.month,
    inboundOrderCount: toNum(r.inbound_order_count),
    purchaseQty: toNum(r.purchase_qty),
    purchaseAmount: toNum(r.purchase_amount_rmb),
    purchaseVolume: round(r.purchase_volume_cbm, 3),
  })).sort((a, b) => a.month.localeCompare(b.month));
}

export function normalizeSupplierInventory(rows) {
  return rows.map((r) => ({
    supplierId: toNum(r.supplier_id),
    supplierCode: r.supplier_code,
    supplierName: r.supplier_name,
    supplierLevel: r.supplier_level,
    supplierRegion: r.supplier_region,
    productCount: toNum(r.product_count),
    skuCount: toNum(r.sku_count),
    inboundQty: toNum(r.inbound_qty),
    remainingQty: toNum(r.remaining_qty),
    inboundAmount: toNum(r.inbound_amount_rmb),
    remainingAmount: toNum(r.remaining_amount_rmb),
    avgBatchAge: round(r.avg_batch_age_days, 1),
    slowMovingQty: toNum(r.slow_moving_qty),
    slowMovingAmount: toNum(r.slow_moving_amount_rmb),
  }));
}

export function mergeSalesPurchase(salesRows, purchaseRows) {
  const byMonth = new Map();
  purchaseRows.forEach((r) => {
    byMonth.set(r.month, { ...r, salesQty: 0, salesAmount: 0, salesVolume: 0, grossProfit: 0, netProfit: 0, netProfitRate: 0 });
  });
  salesRows.forEach((r) => {
    const cur = byMonth.get(r.month) || { month: r.month, purchaseQty: 0, purchaseAmount: 0, purchaseVolume: 0 };
    byMonth.set(r.month, { ...cur, ...r });
  });
  return Array.from(byMonth.values()).sort((a, b) => a.month.localeCompare(b.month));
}
