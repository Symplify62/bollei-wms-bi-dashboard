import React from "react";
import {
  Bar, BarChart, CartesianGrid, ComposedChart, Legend, Line,
  ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts";
import { TrendingUp, Package, AlertTriangle, DollarSign, Archive, ShieldAlert } from "lucide-react";

const fmt = (v) => Number(v).toLocaleString("zh-CN", { maximumFractionDigits: 2 });
const fmtWan = (v) => (v / 10000).toFixed(1);
const fmtPct = (v) => (v * 100).toFixed(1) + "%";

function Guide({ children }) {
  return <div className="chart-guide">{children}</div>;
}

function Action({ children, type = "" }) {
  return <div className={`chart-action ${type}`}>{children}</div>;
}

function Dot({ color = "blue", text }) {
  return <span className={`chart-guide-item dot-${color}`}>{text}</span>;
}

function Sep() {
  return <span className="chart-guide-sep">|</span>;
}

export default function OverviewPage({ data }) {
  const { kpi, inventoryAge, inventoryByProduct, slowMoving, salesMonthly } = data;

  const over180 = inventoryAge.find((b) => b.bucket === "180天以上");
  const over180Amount = over180 ? over180.inventoryAmount : 0;
  const over180Ratio = kpi.currentInventoryAmount > 0
    ? (over180Amount / kpi.currentInventoryAmount * 100).toFixed(1)
    : 0;

  const netProfitRate = kpi.historicalSalesAmount > 0
    ? (kpi.historicalNetProfit / kpi.historicalSalesAmount * 100).toFixed(1)
    : 0;

  const top20ByAmount = [...inventoryByProduct]
    .sort((a, b) => b.currentAmount - a.currentAmount)
    .slice(0, 20);

  const salesTrend = salesMonthly.map((r) => ({
    month: r.month,
    salesAmount: +(r.salesAmount / 10000).toFixed(1),
    netProfit: +(r.netProfit / 10000).toFixed(1),
    netProfitRate: +(r.netProfitRate * 100).toFixed(1),
  }));

  const latestMonth = salesMonthly[salesMonthly.length - 1];
  const prevMonth = salesMonthly[salesMonthly.length - 2];
  const salesGrowth = latestMonth && prevMonth && prevMonth.salesAmount > 0
    ? ((latestMonth.salesAmount - prevMonth.salesAmount) / prevMonth.salesAmount * 100).toFixed(1)
    : null;

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>老板总览</h2>
          <p>核心经营指标一览：钱赚了没、钱压在哪、风险在哪、下一步做什么</p>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="kpi-grid">
        <div className="kpi-card success">
          <div className="kpi-label"><DollarSign size={14} style={{verticalAlign:"middle",marginRight:4}} />历史销售额</div>
          <div className="kpi-value">¥ {fmtWan(kpi.historicalSalesAmount)} 万</div>
          <div className="kpi-sub">{fmt(kpi.historicalSalesQty)} 件</div>
        </div>
        <div className="kpi-card success">
          <div className="kpi-label"><TrendingUp size={14} style={{verticalAlign:"middle",marginRight:4}} />历史净利润</div>
          <div className="kpi-value">¥ {fmtWan(kpi.historicalNetProfit)} 万</div>
          <div className="kpi-sub">净利率 {netProfitRate}%</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label"><Package size={14} style={{verticalAlign:"middle",marginRight:4}} />当前库存金额</div>
          <div className="kpi-value">¥ {fmtWan(kpi.currentInventoryAmount)} 万</div>
          <div className="kpi-sub">{fmt(kpi.currentInventoryQty)} 件</div>
        </div>
        <div className="kpi-card highlight">
          <div className="kpi-label"><AlertTriangle size={14} style={{verticalAlign:"middle",marginRight:4}} />180天以上库存金额</div>
          <div className="kpi-value">¥ {fmtWan(over180Amount)} 万</div>
          <div className="kpi-sub">占库存 {over180Ratio}%，库存越老越危险</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label"><Archive size={14} style={{verticalAlign:"middle",marginRight:4}} />可用库存</div>
          <div className="kpi-value">{fmt(kpi.availableQty)}</div>
          <div className="kpi-sub">锁定 {fmt(kpi.lockedQty)} / 质检 {fmt(kpi.qcHoldQty)}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label"><ShieldAlert size={14} style={{verticalAlign:"middle",marginRight:4}} />残次库存</div>
          <div className="kpi-value">{fmt(kpi.defectiveQty)}</div>
          <div className="kpi-sub">不可售，需处理或计提损失</div>
        </div>
      </div>

      <Action type="">
        <strong>老板总览怎么看：</strong>
        先看净利润（不是销售额）→ 再看库存金额（钱压了多少）→ 再看 180天以上库存（哪些钱可能回不来）→ 残次库存是要计提损失的。
        {salesGrowth && (
          <> 最近一个月销售额环比 {Number(salesGrowth) > 0 ? "+" : ""}{salesGrowth}%。</>
        )}
        {Number(over180Ratio) > 50 && (
          <><strong style={{color:"#dc2626"}}> 当前 180天以上库存占比 {over180Ratio}%，超过 50%，老库存风险高，建议立即查看"库存风险"页。</strong></>
        )}
      </Action>

      {/* Sales + Profit Trend */}
      <div className="chart-grid-2" style={{marginTop:20}}>
        <div className="card">
          <div className="card-title">销售额 / 净利润月度趋势</div>
          <div className="card-subtitle">柱形=销售额，折线=净利润，虚线=净利率</div>
          <Guide>
            <Dot color="green" text="销售额上升 + 净利润同步上升 = 健康增长" />
            <Sep />
            <Dot color="red" text="销售额上升 + 净利润下降 = 可能在低价清货或成本过高" />
            <Sep />
            <Dot color="yellow" text="净利率持续走低 = 毛利被资金成本/仓储/费用吃掉" />
          </Guide>
          <Action>
            <strong>怎么看：</strong>
            如果柱子（销售额）越来越高，但折线（净利润）没跟上，说明"卖得多但赚得少"。
            服装行业最怕这种"虚胖"——要看净利率是否稳定在 15% 以上。
            如果净利率跌破 10%，需要马上查成本结构（资金占用、仓储、折扣）。
          </Action>
          <div className="chart-box">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={salesTrend}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                <YAxis yAxisId="left" tick={{ fontSize: 11 }} />
                <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 11 }} unit="%" />
                <Tooltip />
                <Legend />
                <Bar yAxisId="left" dataKey="salesAmount" name="销售额(万)" fill="#2563eb" radius={[4,4,0,0]} />
                <Line yAxisId="left" type="monotone" dataKey="netProfit" name="净利润(万)" stroke="#0f766e" strokeWidth={2} />
                <Line yAxisId="right" type="monotone" dataKey="netProfitRate" name="净利率(%)" stroke="#d97706" strokeWidth={2} strokeDasharray="4 4" />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Inventory Age Distribution */}
        <div className="card">
          <div className="card-title">库存库龄分布</div>
          <div className="card-subtitle">按库龄区间看库存金额，颜色从绿到红 = 风险递增</div>
          <Guide>
            <Dot color="green" text="0-30天：新货，正常销售期" />
            <Dot color="yellow" text="91-180天：开始有压力，关注促销" />
            <Dot color="red" text="180天以上：老库存，应进入清仓策略" />
          </Guide>
          <Action type="danger">
            <strong>老板重点关注：</strong>
            180天以上库存就是"钱可能回不来的货"。内衣行业一旦过季、过款，价值会快速贬值。
            如果红色柱子比绿色高很多，说明仓库里大部分是老货，资金被严重占用。
            建议操作：打包清仓 → 渠道甩货 → 计提跌价准备。
          </Action>
          <div className="chart-box">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={inventoryAge}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="bucket" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => `${(v/10000).toFixed(0)}万`} />
                <Tooltip formatter={(v) => [`¥ ${(v/10000).toFixed(1)} 万`, ""]} />
                <Legend />
                <Bar dataKey="inventoryAmount" name="库存金额(¥)" radius={[4,4,0,0]}>
                  {inventoryAge.map((entry, i) => (
                    <rect key={i} fill={entry.bucket === "180天以上" ? "#dc2626" : entry.bucket === "91-180天" ? "#d97706" : "#2563eb"} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="chart-grid-2">
        {/* Product Inventory TOP 20 */}
        <div className="card">
          <div className="card-title">产品库存金额 TOP 20</div>
          <div className="card-subtitle">回答老板最直接的问题："现在仓库里最压钱的是哪些款？"</div>
          <Guide>
            <Dot color="blue" text="这些产品占了最多的仓库资金" />
            <Sep />
            <Dot color="yellow" text="如果这些产品售罄率低 = 资金被低效占用" />
            <Sep />
            <Dot color="red" text="如果库龄还很长 = 考虑打折清仓回笼资金" />
          </Guide>
          <Action>
            <strong>怎么看：</strong>
            排在前面的产品就是"钱压得最多的地方"。
            看这些产品是否卖得动——如果库存高、销售慢，就是压钱的根源。
            结合"商品经营"页的售罄率一起看，判断是该补货还是该清仓。
          </Action>
          <div className="chart-box tall">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart layout="vertical" data={top20ByAmount} margin={{ left: 60 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis type="number" tick={{ fontSize: 11 }} tickFormatter={(v) => `${(v/10000).toFixed(0)}万`} />
                <YAxis type="category" dataKey="productName" width={160} tick={{ fontSize: 10 }} />
                <Tooltip formatter={(v) => [`¥ ${(v/10000).toFixed(1)} 万`, "库存金额"]} />
                <Bar dataKey="currentAmount" fill="#2563eb" radius={[0,4,4,0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Slow Moving Products Table */}
        <div className="card">
          <div className="card-title">慢动销 / 清仓产品清单</div>
          <div className="card-subtitle">库龄 &gt;180天的产品，按库存金额降序 | 共 {slowMoving.length} 个产品进入清仓候选</div>
          <Guide>
            <Dot color="red" text="High clearance：库龄 &gt;365天 + 售罄率 &lt;12%，强制清仓" />
            <Dot color="yellow" text="Medium clearance：库龄 &gt;180天 + 售罄率 &lt;20%，中优先清仓" />
            <Dot color="blue" text="Monitor：继续观察" />
          </Guide>
          <Action type="danger">
            <strong>老板决策参考：</strong>
            这张表就是"该处理的货的清单"。内衣行业库存越老越难卖，建议：
            (1) High clearance → 立即打包处理、渠道甩货，回收多少算多少；
            (2) Medium clearance → 谈客户、做促销、捆绑销售；
            (3) 如果库存金额大但售罄率极低 → 不建议再补货同类款式。
          </Action>
          <div className="table-wrap" style={{ maxHeight: 380 }}>
            <table>
              <thead>
                <tr>
                  <th>货号</th>
                  <th>品名</th>
                  <th>类别</th>
                  <th>库存金额</th>
                  <th>库龄</th>
                  <th>售罄率</th>
                  <th>建议</th>
                </tr>
              </thead>
              <tbody>
                {slowMoving.slice(0, 30).map((r) => (
                  <tr key={r.productId}>
                    <td>{r.productCode}</td>
                    <td style={{maxWidth:160,overflow:"hidden",textOverflow:"ellipsis"}} title={r.productName}>{r.productName}</td>
                    <td>{r.category}</td>
                    <td>¥ {fmtWan(r.currentAmount)} 万</td>
                    <td>{r.productAgeDays} 天</td>
                    <td>{(r.sellThroughRate * 100).toFixed(1)}%</td>
                    <td>
                      <span className={`tag ${r.action.includes("High") ? "tag-danger" : r.action.includes("Medium") ? "tag-warning" : "tag-info"}`}>
                        {r.action}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
