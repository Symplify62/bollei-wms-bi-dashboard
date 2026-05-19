import Papa from "papaparse";

const DATA_PATH = "/data";

function parseCsv(text) {
  const result = Papa.parse(text, {
    header: true,
    skipEmptyLines: true,
    transformHeader: (header) => header.trim(),
  });
  if (result.errors.length) {
    throw new Error(result.errors[0].message);
  }
  return result.data;
}

async function fetchCsv(fileName) {
  const response = await fetch(`${DATA_PATH}/${fileName}`);
  if (!response.ok) throw new Error(`无法加载 ${fileName}`);
  return parseCsv(await response.text());
}

export async function loadDashboardData() {
  const [
    kpi,
    inventoryAge,
    inventoryByProduct,
    categorySizeColor,
    sellThrough,
    slowMoving,
    inventoryAbc,
    salesMonthly,
    salesByRegion,
    salespersonPerformance,
    customerProfitability,
    productProfitRanking,
    negativeProfitOrders,
    orderStructure,
    purchaseMonthly,
    supplierInventory,
    inventoryState,
  ] = await Promise.all([
    fetchCsv("v_bi_dashboard_kpi.csv"),
    fetchCsv("v_bi_inventory_age_bucket.csv"),
    fetchCsv("v_bi_inventory_by_product.csv"),
    fetchCsv("v_bi_inventory_by_category_size_color.csv"),
    fetchCsv("v_bi_inventory_sell_through.csv"),
    fetchCsv("v_bi_slow_moving_products.csv"),
    fetchCsv("v_bi_inventory_abc.csv"),
    fetchCsv("v_bi_sales_monthly.csv"),
    fetchCsv("v_bi_sales_by_region.csv"),
    fetchCsv("v_bi_salesperson_performance.csv"),
    fetchCsv("v_bi_customer_profitability.csv"),
    fetchCsv("v_bi_product_profit_ranking.csv"),
    fetchCsv("v_bi_negative_profit_orders.csv"),
    fetchCsv("v_bi_order_structure.csv"),
    fetchCsv("v_bi_purchase_monthly.csv"),
    fetchCsv("v_bi_supplier_inventory.csv"),
    fetchCsv("v_bi_inventory_state.csv"),
  ]);

  return {
    kpi,
    inventoryAge,
    inventoryByProduct,
    categorySizeColor,
    sellThrough,
    slowMoving,
    inventoryAbc,
    salesMonthly,
    salesByRegion,
    salespersonPerformance,
    customerProfitability,
    productProfitRanking,
    negativeProfitOrders,
    orderStructure,
    purchaseMonthly,
    supplierInventory,
    inventoryState,
  };
}
