import { describe, expect, it } from "vitest";
import {
  normalizeKPI,
  normalizeAgeBuckets,
  normalizeRegionSales,
  normalizeSalesMonthly,
  normalizeCustomerProfit,
  normalizeProductProfit,
  mergeSalesPurchase,
} from "./dashboardData";

describe("dashboard data transforms", () => {
  it("normalizes KPI row", () => {
    const kpi = normalizeKPI([{
      product_count: "10",
      sku_count: "100",
      current_inventory_qty: "5000",
      current_inventory_amount_rmb: "200000",
      available_qty: "4500",
      locked_qty: "200",
      qc_hold_qty: "150",
      defective_qty: "150",
      historical_sales_qty: "10000",
      historical_sales_amount_rmb: "500000",
      historical_net_profit_rmb: "100000",
    }]);
    expect(kpi.productCount).toBe(10);
    expect(kpi.currentInventoryAmount).toBe(200000);
    expect(kpi.historicalNetProfit).toBe(100000);
  });

  it("sorts age buckets in correct order", () => {
    const buckets = normalizeAgeBuckets([
      { age_bucket: "180天以上", inventory_qty: "100", inventory_amount_rmb: "50000", inventory_volume_cbm: "10", available_qty: "80", locked_qty: "10", qc_hold_qty: "5", defective_qty: "5" },
      { age_bucket: "0-15天", inventory_qty: "200", inventory_amount_rmb: "80000", inventory_volume_cbm: "20", available_qty: "180", locked_qty: "10", qc_hold_qty: "5", defective_qty: "5" },
    ]);
    expect(buckets[0].bucket).toBe("0-15天");
    expect(buckets[1].bucket).toBe("180天以上");
  });

  it("normalizes region sales with Chinese labels", () => {
    const regions = normalizeRegionSales([{
      customer_region: "Africa",
      customer_count: "5",
      order_count: "10",
      sales_qty: "500",
      sales_amount_rmb: "100000",
      sales_volume_cbm: "50",
      gross_profit_rmb: "30000",
      net_profit_rmb: "15000",
      net_profit_rate: "0.15",
    }]);
    expect(regions[0].region).toBe("非洲");
    expect(regions[0].salesAmount).toBe(100000);
  });

  it("normalizes sales monthly sorted by month", () => {
    const sales = normalizeSalesMonthly([
      { month: "2026-03", order_count: "5", sales_qty: "100", sales_amount_rmb: "50000", sales_volume_cbm: "10", gross_profit_rmb: "15000", net_profit_rmb: "8000", net_profit_rate: "0.16" },
      { month: "2026-01", order_count: "3", sales_qty: "80", sales_amount_rmb: "40000", sales_volume_cbm: "8", gross_profit_rmb: "12000", net_profit_rmb: "6000", net_profit_rate: "0.15" },
    ]);
    expect(sales[0].month).toBe("2026-01");
    expect(sales[1].month).toBe("2026-03");
  });

  it("normalizes customer profitability", () => {
    const customers = normalizeCustomerProfit([{
      customer_id: "1",
      customer_code: "C001",
      customer_name: "Test Customer",
      region: "Africa",
      country: "Morocco",
      customer_type: "Wholesaler",
      customer_level: "A",
      order_count: "10",
      project_count: "5",
      sales_qty: "1000",
      sales_amount_rmb: "50000",
      gross_profit_rmb: "15000",
      capital_cost_rmb: "2000",
      warehouse_cost_rmb: "1000",
      sales_expense_rmb: "500",
      net_profit_rmb: "8000",
      net_profit_rate: "0.16",
      avg_inventory_age_at_sale: "120.5",
    }]);
    expect(customers[0].customerName).toBe("Test Customer");
    expect(customers[0].netProfit).toBe(8000);
  });

  it("merges sales and purchase monthly data", () => {
    const merged = mergeSalesPurchase(
      [{ month: "2026-01", orderCount: 5, salesQty: 100, salesAmount: 50000, salesVolume: 10, grossProfit: 15000, netProfit: 8000, netProfitRate: 0.16 }],
      [{ month: "2026-01", inboundOrderCount: 3, purchaseQty: 200, purchaseAmount: 60000, purchaseVolume: 15 }],
    );
    expect(merged[0].purchaseAmount).toBe(60000);
    expect(merged[0].salesAmount).toBe(50000);
  });
});
