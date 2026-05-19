import { describe, expect, it } from "vitest";
import {
  buildMonthlyData,
  computeTotals,
  extractReadmeMetadata,
  filterAndRankProducts,
  normalizeAgeBuckets,
  normalizeRegionSales,
} from "./dashboardData";

describe("dashboard data transforms", () => {
  it("merges purchase and sales months while filling missing values with zero", () => {
    const rows = buildMonthlyData(
      [{ month: "2026-01", purchase_qty: "100", purchase_amount: "5000", purchase_volume_cbm: "12.5" }],
      [{ month: "2026-02", sales_qty: "25", sales_amount: "8000", sales_volume_cbm: "4.2" }],
    );

    expect(rows).toEqual([
      {
        month: "2026-01",
        purchaseQty: 100,
        purchaseAmount: 0.5,
        purchaseVolume: 12.5,
        salesQty: 0,
        salesAmount: 0,
        salesVolume: 0,
        grossProfit: 0,
        netProfit: 0,
      },
      {
        month: "2026-02",
        purchaseQty: 0,
        purchaseAmount: 0,
        purchaseVolume: 0,
        salesQty: 25,
        salesAmount: 0.8,
        salesVolume: 4.2,
        grossProfit: 0,
        netProfit: 0,
      },
    ]);
  });

  it("normalizes BI view rows into chart-friendly dashboard records", () => {
    expect(
      normalizeAgeBuckets([{ age_bucket: "31-60天", sku_count: "20", inventory_amount: "100000", inventory_volume_cbm: "30.5" }]),
    ).toEqual([{ bucket: "31-60天", skuCount: 20, inventoryValue: 10, inventoryVolume: 30.5 }]);

    expect(
      normalizeRegionSales([{ customer_region: "Africa", customer_count: "2", sales_qty: "400", sales_amount: "120000", gross_profit: "30000" }]),
    ).toEqual([{ region: "非洲", customerCount: 2, salesQty: 400, salesAmount: 12, grossProfit: 3 }]);
  });

  it("filters and ranks products by the selected metric", () => {
    const rows = [
      { product_name: "Alpha", sales_amount: "1000", gross_profit_rate: "0.25", avg_turnover_days: "42", capital_cost: "9" },
      { product_name: "Beta", sales_amount: "2000", gross_profit_rate: "0.2", avg_turnover_days: "20", capital_cost: "4" },
    ];

    expect(filterAndRankProducts(rows, "grossMargin", "alp")).toEqual([
      {
        product: "Alpha",
        salesAmount: 0.1,
        grossMargin: 25,
        turnoverDays: 42,
        capitalCost: 9,
      },
    ]);
  });

  it("computes dashboard totals from filtered chart data", () => {
    const totals = computeTotals(
      [
        { purchaseAmount: 1, salesAmount: 2, salesQty: 300, salesVolume: 4 },
        { purchaseAmount: 3, salesAmount: 5, salesQty: 700, salesVolume: 6 },
      ],
      [{ salesAmount: 8 }, { salesAmount: 13 }],
    );

    expect(totals).toEqual({ purchase: 4, sales: 7, salesQty: 1000, salesVolume: 10, regionSalesTotal: 21 });
  });

  it("extracts database provenance from the UTF-8 README", () => {
    const metadata = extractReadmeMetadata("博磊WMS BI模拟数据库说明\n生成日期：2026-05-18\n\n核心口径：\n1. 商品数量：305个产品。");

    expect(metadata).toEqual({
      title: "博磊WMS BI模拟数据库说明",
      generatedAt: "2026-05-18",
    });
  });
});
