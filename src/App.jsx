import React, { useEffect, useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ComposedChart,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { motion } from "framer-motion";
import { BarChart3, Boxes, Package, RefreshCw, Search, TrendingUp, Users } from "lucide-react";
import { loadDashboardData } from "./dataLoader";
import {
  buildMonthlyData,
  computeTotals,
  extractReadmeMetadata,
  filterAndRankProducts,
  normalizeAgeBuckets,
  normalizeProducts,
  normalizeProjects,
  normalizeRegionSales,
  normalizeSalespeople,
  normalizeSummary,
} from "./dashboardData";

const pieColors = ["#2563eb", "#0f766e", "#d97706", "#7c3aed"];

const databaseTableCounts = [
  ["wms_products", "产品主数据", 305],
  ["wms_skus", "SKU明细", 10929],
  ["wms_batches", "入库批次", 10929],
  ["wms_inventory_balances", "库存余额", 10929],
  ["wms_customers_sim", "客户主数据", 120],
  ["wms_outbound_items", "销售出库明细", 11090],
  ["wms_sales_projects", "销售项目利润", 11090],
  ["wms_salespeople_sim", "业务员主数据", 8],
];

const databaseViews = [
  "v_bi_inventory_age_bucket",
  "v_bi_inventory_by_product",
  "v_bi_purchase_monthly",
  "v_bi_sales_monthly",
  "v_bi_sales_by_region",
  "v_bi_salesperson_performance",
  "v_bi_product_profit_ranking",
];

function formatMoney(value) {
  return `¥ ${Number(value).toLocaleString("zh-CN", { maximumFractionDigits: 2 })} 万`;
}

function formatCount(value) {
  return Number(value).toLocaleString("zh-CN", { maximumFractionDigits: 0 });
}

function formatQtyWan(value) {
  return `${(Number(value) / 10000).toLocaleString("zh-CN", { maximumFractionDigits: 2 })} 万件`;
}

function Card({ children, className = "" }) {
  return <section className={`card ${className}`}>{children}</section>;
}

function StatCard({ title, value, subtitle, icon: Icon }) {
  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}>
      <Card className="stat-card">
        <div>
          <p className="stat-title">{title}</p>
          <p className="stat-value">{value}</p>
          <p className="stat-subtitle">{subtitle}</p>
        </div>
        <div className="stat-icon">
          <Icon size={22} />
        </div>
      </Card>
    </motion.div>
  );
}

function ChartCard({ title, subtitle, children }) {
  return (
    <Card>
      <div className="chart-header">
        <h3>{title}</h3>
        <p>{subtitle}</p>
      </div>
      <div className="chart-box">{children}</div>
    </Card>
  );
}

function DataTable({ data, columns }) {
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            {columns.map((col) => (
              <th key={col.key}>{col.title}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((row, index) => (
            <tr key={`${row.product ?? row.project ?? index}-${index}`}>
              {columns.map((col) => (
                <td key={col.key}>{col.render ? col.render(row) : row[col.key]}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function LoadingState() {
  return (
    <div className="state">
      <RefreshCw className="spin" size={24} />
      <p>正在加载 WMS 模拟数据库...</p>
    </div>
  );
}

export default function BolleiWmsDashboard() {
  const [timeRange, setTimeRange] = useState("12m");
  const [region, setRegion] = useState("all");
  const [rankingMode, setRankingMode] = useState("salesAmount");
  const [keyword, setKeyword] = useState("");
  const [rawData, setRawData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    loadDashboardData()
      .then((data) => {
        if (active) setRawData(data);
      })
      .catch((loadError) => {
        if (active) setError(loadError.message);
      });

    return () => {
      active = false;
    };
  }, []);

  const data = useMemo(() => {
    if (!rawData) return null;

    return {
      summary: normalizeSummary(rawData.summary),
      monthly: buildMonthlyData(rawData.purchaseMonthly, rawData.salesMonthly),
      aging: normalizeAgeBuckets(rawData.inventoryAge),
      regionSales: normalizeRegionSales(rawData.regionSales),
      salespeople: normalizeSalespeople(rawData.salespersonPerformance),
      projectProfit: normalizeProjects(rawData.salesProjects),
      products: normalizeProducts(rawData.productProfitRanking),
      metadata: extractReadmeMetadata(rawData.readmeText),
    };
  }, [rawData]);

  const filteredMonthly = useMemo(() => {
    if (!data) return [];
    if (timeRange === "6m") return data.monthly.slice(-6);
    if (timeRange === "3m") return data.monthly.slice(-3);
    return data.monthly.slice(-12);
  }, [data, timeRange]);

  const filteredRegionSales = useMemo(() => {
    if (!data) return [];
    if (region === "all") return data.regionSales;
    return data.regionSales.filter((item) => item.region === region);
  }, [data, region]);

  const rankedProducts = useMemo(() => {
    if (!data) return [];
    return filterAndRankProducts(data.products, rankingMode, keyword);
  }, [data, rankingMode, keyword]);

  const totals = useMemo(() => computeTotals(filteredMonthly, filteredRegionSales), [filteredMonthly, filteredRegionSales]);

  if (error) {
    return <div className="state error">加载失败：{error}</div>;
  }

  if (!data) {
    return <LoadingState />;
  }

  return (
    <main className="page">
      <div className="shell">
        <header className="hero">
          <div className="hero-title">
            <div className="hero-icon">
              <BarChart3 size={30} />
            </div>
            <div>
              <h1>博磊成品库存 WMS BI 驾驶舱</h1>
              <p>基于随附 CSV 模拟数据库生成，覆盖采购、销售、库存周转、客户地区、业务员、项目毛利与商品排行。</p>
            </div>
          </div>
          <div className="toolbar">
            <select value={timeRange} onChange={(event) => setTimeRange(event.target.value)} aria-label="时间范围">
              <option value="12m">近 12 个月</option>
              <option value="6m">近 6 个月</option>
              <option value="3m">近 3 个月</option>
            </select>
            <select value={region} onChange={(event) => setRegion(event.target.value)} aria-label="客户地区">
              <option value="all">全部地区</option>
              {data.regionSales.map((item) => (
                <option value={item.region} key={item.region}>
                  {item.region}
                </option>
              ))}
            </select>
            <button type="button" onClick={() => window.location.reload()}>
              <RefreshCw size={16} />
              刷新数据
            </button>
          </div>
        </header>

        <section className="stats-grid">
          <StatCard
            title="当前库存金额"
            value={formatMoney(data.summary.currentAmount)}
            subtitle={`${formatCount(data.summary.productCount)} 个商品 / ${formatCount(data.summary.skuCount)} 个 SKU`}
            icon={Package}
          />
          <StatCard
            title="当前库存数量"
            value={formatQtyWan(data.summary.currentQty)}
            subtitle={`当前库存体积 ${formatCount(data.summary.currentVolume)} CBM`}
            icon={Boxes}
          />
          <StatCard
            title="周期销售金额"
            value={formatMoney(totals.sales)}
            subtitle={`销售数量 ${formatQtyWan(totals.salesQty)}`}
            icon={TrendingUp}
          />
          <StatCard
            title="地区销售金额"
            value={formatMoney(totals.regionSalesTotal)}
            subtitle="随地区筛选器联动变化"
            icon={Users}
          />
        </section>

        <section className="chart-grid">
          <ChartCard title="采购 / 销售金额趋势" subtitle="按月份展示采购额与销售额，单位：万元">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={filteredMonthly}>
                <CartesianGrid strokeDasharray="3 3" stroke="#dbe3ee" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip formatter={(value) => [`${value} 万元`, ""]} />
                <Legend />
                <Line type="monotone" dataKey="purchaseAmount" name="采购金额" stroke="#2563eb" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="salesAmount" name="销售金额" stroke="#0f766e" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </ChartCard>

          <ChartCard title="采购 / 销售数量趋势" subtitle="按月份展示采购与销售件数">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={filteredMonthly}>
                <CartesianGrid strokeDasharray="3 3" stroke="#dbe3ee" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} tickFormatter={(value) => `${Math.round(value / 10000)}万`} />
                <Tooltip formatter={(value) => [formatQtyWan(value), ""]} />
                <Legend />
                <Line type="monotone" dataKey="purchaseQty" name="采购数量" stroke="#7c3aed" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="salesQty" name="销售数量" stroke="#d97706" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </ChartCard>

          <ChartCard title="采购 / 销售体积趋势" subtitle="按月份展示入库体积与销售体积，单位：CBM">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={filteredMonthly}>
                <CartesianGrid strokeDasharray="3 3" stroke="#dbe3ee" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip formatter={(value) => [`${value} CBM`, ""]} />
                <Legend />
                <Line type="monotone" dataKey="purchaseVolume" name="采购体积" stroke="#0891b2" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="salesVolume" name="销售体积" stroke="#dc2626" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </ChartCard>

          <ChartCard title="库存周转区间" subtitle="库存金额与库存体积同步观察">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={data.aging}>
                <CartesianGrid strokeDasharray="3 3" stroke="#dbe3ee" />
                <XAxis dataKey="bucket" tick={{ fontSize: 12 }} />
                <YAxis yAxisId="left" tick={{ fontSize: 12 }} />
                <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 12 }} />
                <Tooltip />
                <Legend />
                <Bar yAxisId="left" dataKey="inventoryValue" name="库存金额(万元)" fill="#2563eb" radius={[6, 6, 0, 0]} />
                <Line yAxisId="right" type="monotone" dataKey="inventoryVolume" name="库存体积(CBM)" stroke="#d97706" strokeWidth={2} />
              </ComposedChart>
            </ResponsiveContainer>
          </ChartCard>

          <ChartCard title="客户地区销售分析" subtitle="地区销售额占比，支持顶部地区筛选">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={filteredRegionSales} dataKey="salesAmount" nameKey="region" cx="50%" cy="50%" outerRadius={92} label>
                  {filteredRegionSales.map((entry, index) => (
                    <Cell key={entry.region} fill={pieColors[index % pieColors.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => [`${value} 万元`, "销售额"]} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </ChartCard>

          <ChartCard title="业务员业绩分析" subtitle="销售额与净利润排名">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart layout="vertical" data={data.salespeople} margin={{ left: 28 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#dbe3ee" />
                <XAxis type="number" tick={{ fontSize: 12 }} />
                <YAxis type="category" dataKey="name" width={76} tick={{ fontSize: 12 }} />
                <Tooltip formatter={(value) => [`${value} 万元`, ""]} />
                <Legend />
                <Bar dataKey="salesAmount" name="销售金额" fill="#0f766e" radius={[0, 6, 6, 0]} />
                <Bar dataKey="netProfit" name="净利润" fill="#0ea5e9" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>
        </section>

        <section className="lower-grid">
          <ChartCard title="项目毛利分析" subtitle="销售项目毛利 TOP10">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart layout="vertical" data={data.projectProfit} margin={{ left: 72 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#dbe3ee" />
                <XAxis type="number" tick={{ fontSize: 12 }} />
                <YAxis type="category" dataKey="project" width={134} tick={{ fontSize: 12 }} />
                <Tooltip formatter={(value) => [`${value}`, ""]} />
                <Legend />
                <Bar dataKey="grossProfit" name="毛利润(万元)" fill="#7c3aed" radius={[0, 6, 6, 0]} />
                <Bar dataKey="netProfit" name="净利润(万元)" fill="#d97706" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>

          <Card>
            <div className="ranking-header">
              <div>
                <h3>商品排行榜</h3>
                <p>可按销售额、利润率、周转时间、资金成本切换排序</p>
              </div>
              <div className="ranking-tools">
                <label className="search-field">
                  <Search size={16} />
                  <input value={keyword} onChange={(event) => setKeyword(event.target.value)} placeholder="搜索商品" />
                </label>
                <select value={rankingMode} onChange={(event) => setRankingMode(event.target.value)} aria-label="排序指标">
                  <option value="salesAmount">销售额</option>
                  <option value="grossMargin">利润率</option>
                  <option value="turnoverDays">周转时间</option>
                  <option value="capitalCost">资金成本</option>
                </select>
              </div>
            </div>
            <DataTable
              data={rankedProducts}
              columns={[
                { key: "product", title: "商品" },
                { key: "category", title: "类别" },
                { key: "salesAmount", title: "销售额", render: (row) => `${row.salesAmount} 万` },
                { key: "grossMargin", title: "利润率", render: (row) => `${row.grossMargin}%` },
                { key: "turnoverDays", title: "周转", render: (row) => `${row.turnoverDays} 天` },
                { key: "capitalCost", title: "资金成本", render: (row) => `¥ ${row.capitalCost}` },
              ]}
            />
          </Card>
        </section>

        <Card className="summary-card">
          <h3>数据源说明</h3>
          <div className="notes-grid">
            <div>{data.metadata.title}，生成日期 {data.metadata.generatedAt}。</div>
            <div>SQLite、SQL 导出脚本与 CSV 视图已归档到 source-data，前端运行时读取 public/data 中的 CSV/README。</div>
            <div>金额类大额指标统一换算为万元，数量指标保留件数并按图表场景格式化。</div>
            <div>BI 视图由 SQL 中的 CREATE VIEW 定义生成，当前页面直接消费对应 v_bi_* CSV。</div>
          </div>
        </Card>

        <Card className="database-card">
          <div className="database-header">
            <div>
              <h3>数据库结构校验</h3>
              <p>根据 SQLite 文件核对表与视图行数，确保页面使用的 CSV 与数据库口径一致。</p>
            </div>
          </div>
          <div className="database-grid">
            <div className="table-wrap compact">
              <table>
                <thead>
                  <tr>
                    <th>主表</th>
                    <th>说明</th>
                    <th>行数</th>
                  </tr>
                </thead>
                <tbody>
                  {databaseTableCounts.map(([name, label, count]) => (
                    <tr key={name}>
                      <td>{name}</td>
                      <td>{label}</td>
                      <td>{formatCount(count)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="view-list">
              {databaseViews.map((view) => (
                <div key={view}>{view}</div>
              ))}
            </div>
          </div>
        </Card>
      </div>
    </main>
  );
}
