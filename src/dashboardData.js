const REGION_LABELS = {
  Africa: "非洲",
  "Middle East": "中东",
  "South America": "南美",
  Other: "其他",
};

const toNumber = (value) => {
  const number = Number(value);
  return Number.isFinite(number) ? number : 0;
};

const toWan = (value) => Number((toNumber(value) / 10000).toFixed(2));

const round = (value, digits = 2) => Number(toNumber(value).toFixed(digits));

export function buildMonthlyData(purchaseRows, salesRows) {
  const byMonth = new Map();

  purchaseRows.forEach((row) => {
    byMonth.set(row.month, {
      month: row.month,
      purchaseQty: toNumber(row.purchase_qty),
      purchaseAmount: toWan(row.purchase_amount),
      purchaseVolume: round(row.purchase_volume_cbm, 3),
      salesQty: 0,
      salesAmount: 0,
      salesVolume: 0,
      grossProfit: 0,
      netProfit: 0,
    });
  });

  salesRows.forEach((row) => {
    const current = byMonth.get(row.month) ?? {
      month: row.month,
      purchaseQty: 0,
      purchaseAmount: 0,
      purchaseVolume: 0,
      salesQty: 0,
      salesAmount: 0,
      salesVolume: 0,
      grossProfit: 0,
      netProfit: 0,
    };

    byMonth.set(row.month, {
      ...current,
      salesQty: toNumber(row.sales_qty),
      salesAmount: toWan(row.sales_amount),
      salesVolume: round(row.sales_volume_cbm, 3),
      grossProfit: toWan(row.gross_profit),
      netProfit: toWan(row.net_profit),
    });
  });

  return Array.from(byMonth.values()).sort((a, b) => a.month.localeCompare(b.month));
}

export function normalizeAgeBuckets(rows) {
  return rows.map((row) => ({
    bucket: row.age_bucket,
    inventoryValue: toWan(row.inventory_amount),
    inventoryVolume: round(row.inventory_volume_cbm, 3),
    skuCount: toNumber(row.sku_count),
  }));
}

export function normalizeRegionSales(rows) {
  return rows.map((row) => ({
    region: REGION_LABELS[row.customer_region] ?? row.customer_region,
    customerCount: toNumber(row.customer_count),
    salesQty: toNumber(row.sales_qty),
    salesAmount: toWan(row.sales_amount),
    grossProfit: toWan(row.gross_profit),
  }));
}

export function normalizeSalespeople(rows) {
  return rows.map((row) => ({
    name: row.salesperson,
    salesAmount: toWan(row.sales_amount),
    netProfit: toWan(row.net_profit),
    ratio: round(toNumber(row.sales_share) * 100, 1),
  }));
}

export function normalizeProjects(rows) {
  return rows
    .map((row) => ({
      project: row.project_no,
      grossProfit: toWan(row.gross_profit),
      grossMargin: round(toNumber(row.gross_profit_rate) * 100, 1),
      netProfit: toWan(row.net_profit),
    }))
    .sort((a, b) => b.grossProfit - a.grossProfit)
    .slice(0, 10);
}

export function normalizeProducts(rows) {
  return rows.map((row) => ({
    product: row.product_name || row.product_code,
    ...(row.product_code ? { productCode: row.product_code } : {}),
    ...(row.category ? { category: row.category } : {}),
    salesAmount: toWan(row.sales_amount),
    grossMargin: round(toNumber(row.gross_profit_rate) * 100, 1),
    turnoverDays: round(row.avg_turnover_days, 1),
    capitalCost: round(row.capital_cost, 2),
  }));
}

export function filterAndRankProducts(rows, rankingMode, keyword = "") {
  const normalized = rows[0]?.product ? rows : normalizeProducts(rows);
  const query = keyword.trim().toLowerCase();

  return normalized
    .filter((item) => {
      if (!query) return true;
      return `${item.product} ${item.productCode ?? ""} ${item.category ?? ""}`.toLowerCase().includes(query);
    })
    .slice()
    .sort((a, b) => Number(b[rankingMode]) - Number(a[rankingMode]))
    .slice(0, 12);
}

export function computeTotals(monthlyRows, regionRows) {
  const purchase = monthlyRows.reduce((sum, item) => sum + item.purchaseAmount, 0);
  const sales = monthlyRows.reduce((sum, item) => sum + item.salesAmount, 0);
  const salesQty = monthlyRows.reduce((sum, item) => sum + item.salesQty, 0);
  const salesVolume = monthlyRows.reduce((sum, item) => sum + item.salesVolume, 0);
  const regionSalesTotal = regionRows.reduce((sum, item) => sum + item.salesAmount, 0);

  return {
    purchase: round(purchase),
    sales: round(sales),
    salesQty,
    salesVolume: round(salesVolume, 3),
    regionSalesTotal: round(regionSalesTotal),
  };
}

export function normalizeSummary(summary) {
  return {
    productCount: toNumber(summary.product_count),
    skuCount: toNumber(summary.sku_count),
    currentQty: toNumber(summary.current_qty),
    currentAmount: toWan(summary.current_amount),
    currentVolume: round(summary.current_volume_cbm, 3),
    customerCount: toNumber(summary.customer_count),
    salesProjectCount: toNumber(summary.sales_project_count),
  };
}

export function extractReadmeMetadata(readmeText = "") {
  const lines = readmeText
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
  const generatedLine = lines.find((line) => line.startsWith("生成日期："));

  return {
    title: lines[0] ?? "WMS BI模拟数据库说明",
    generatedAt: generatedLine?.replace("生成日期：", "") ?? "",
  };
}
