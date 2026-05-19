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

async function fetchText(fileName) {
  const response = await fetch(`${DATA_PATH}/${fileName}`);
  if (!response.ok) {
    throw new Error(`无法加载 ${fileName}`);
  }
  return response.text();
}

async function fetchCsv(fileName) {
  return parseCsv(await fetchText(fileName));
}

export async function loadDashboardData() {
  const [
    summary,
    purchaseMonthly,
    salesMonthly,
    inventoryAge,
    regionSales,
    salespersonPerformance,
    productProfitRanking,
    salesProjects,
    readmeText,
  ] = await Promise.all([
    fetch(`${DATA_PATH}/simulation_summary.json`).then((response) => {
      if (!response.ok) throw new Error("无法加载 simulation_summary.json");
      return response.json();
    }),
    fetchCsv("v_bi_purchase_monthly.csv"),
    fetchCsv("v_bi_sales_monthly.csv"),
    fetchCsv("v_bi_inventory_age_bucket.csv"),
    fetchCsv("v_bi_sales_by_region.csv"),
    fetchCsv("v_bi_salesperson_performance.csv"),
    fetchCsv("v_bi_product_profit_ranking.csv"),
    fetchCsv("wms_sales_projects.csv"),
    fetchText("database_README.txt").catch(() => ""),
  ]);

  return {
    summary,
    purchaseMonthly,
    salesMonthly,
    inventoryAge,
    regionSales,
    salespersonPerformance,
    productProfitRanking,
    salesProjects,
    readmeText,
  };
}
