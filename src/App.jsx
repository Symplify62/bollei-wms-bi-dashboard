import React, { useEffect, useMemo, useState } from "react";
import {
  BarChart3, Boxes, TrendingUp, AlertTriangle,
  Package, Users, RefreshCw,
} from "lucide-react";
import { loadDashboardData } from "./dataLoader";
import {
  normalizeKPI, normalizeAgeBuckets, normalizeInventoryByProduct,
  normalizeCategorySizeColor, normalizeSellThrough, normalizeSlowMoving,
  normalizeInventoryABC, normalizeSalesMonthly, normalizeRegionSales,
  normalizeSalespeople, normalizeCustomerProfit, normalizeProductProfit,
  normalizeNegativeOrders, normalizeOrderStructure, normalizePurchaseMonthly,
  normalizeSupplierInventory, mergeSalesPurchase,
} from "./dashboardData";
import OverviewPage from "./pages/OverviewPage";
import InventoryRiskPage from "./pages/InventoryRiskPage";
import ProductPage from "./pages/ProductPage";
import SalesPage from "./pages/SalesPage";
import CustomerPage from "./pages/CustomerPage";

const NAV_ITEMS = [
  { key: "overview", label: "老板总览", icon: BarChart3 },
  { key: "inventory", label: "库存风险", icon: AlertTriangle },
  { key: "product", label: "商品经营", icon: Package },
  { key: "sales", label: "销售利润", icon: TrendingUp },
  { key: "customer", label: "客户 / 业务员", icon: Users },
];

export default function App() {
  const [page, setPage] = useState("overview");
  const [rawData, setRawData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    loadDashboardData()
      .then((d) => { if (active) setRawData(d); })
      .catch((e) => { if (active) setError(e.message); });
    return () => { active = false; };
  }, []);

  const data = useMemo(() => {
    if (!rawData) return null;
    const kpi = normalizeKPI(rawData.kpi);
    const inventoryAge = normalizeAgeBuckets(rawData.inventoryAge);
    const inventoryByProduct = normalizeInventoryByProduct(rawData.inventoryByProduct);
    const categorySizeColor = normalizeCategorySizeColor(rawData.categorySizeColor);
    const sellThrough = normalizeSellThrough(rawData.sellThrough);
    const slowMoving = normalizeSlowMoving(rawData.slowMoving);
    const inventoryAbc = normalizeInventoryABC(rawData.inventoryAbc);
    const salesMonthly = normalizeSalesMonthly(rawData.salesMonthly);
    const regionSales = normalizeRegionSales(rawData.salesByRegion);
    const salespeople = normalizeSalespeople(rawData.salespersonPerformance);
    const customerProfit = normalizeCustomerProfit(rawData.customerProfitability);
    const productProfit = normalizeProductProfit(rawData.productProfitRanking);
    const negativeOrders = normalizeNegativeOrders(rawData.negativeProfitOrders);
    const orderStructure = normalizeOrderStructure(rawData.orderStructure);
    const purchaseMonthly = normalizePurchaseMonthly(rawData.purchaseMonthly);
    const supplierInventory = normalizeSupplierInventory(rawData.supplierInventory);
    const monthlyMerged = mergeSalesPurchase(salesMonthly, purchaseMonthly);
    return {
      kpi, inventoryAge, inventoryByProduct, categorySizeColor,
      sellThrough, slowMoving, inventoryAbc, salesMonthly,
      regionSales, salespeople, customerProfit, productProfit,
      negativeOrders, orderStructure, purchaseMonthly,
      supplierInventory, monthlyMerged,
    };
  }, [rawData]);

  if (error) {
    return <div className="loading-state error">加载失败：{error}</div>;
  }
  if (!data) {
    return (
      <div className="loading-state">
        <RefreshCw className="spin" size={28} />
        <p>正在加载 WMS BI 数据...</p>
      </div>
    );
  }

  const pageProps = { data };
  const pages = {
    overview: <OverviewPage {...pageProps} />,
    inventory: <InventoryRiskPage {...pageProps} />,
    product: <ProductPage {...pageProps} />,
    sales: <SalesPage {...pageProps} />,
    customer: <CustomerPage {...pageProps} />,
  };

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="sidebar-brand">
          <h1>博磊 WMS BI 驾驶舱</h1>
          <p>老板数据看板 v2</p>
        </div>
        <nav className="sidebar-nav">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.key}
              className={`sidebar-item ${page === item.key ? "active" : ""}`}
              onClick={() => setPage(item.key)}
            >
              <item.icon size={18} />
              {item.label}
            </button>
          ))}
        </nav>
        <div className="sidebar-footer">
          基于 v2 模拟数据库生成
        </div>
      </aside>
      <main className="main">
        {pages[page]}
      </main>
    </div>
  );
}
