import React from "react";
import {
  Bar, BarChart, CartesianGrid, ComposedChart, Legend, Line,
  ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts";

const fmt = (v) => Number(v).toLocaleString("zh-CN", { maximumFractionDigits: 0 });
const fmtWan = (v) => (v / 10000).toFixed(1);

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

export default function SalesPage({ data }) {
  const { salesMonthly, regionSales, negativeOrders, orderStructure, monthlyMerged } = data;

  const profitTrend = salesMonthly.map((r) => ({
    month: r.month,
    salesAmount: +(r.salesAmount / 10000).toFixed(1),
    grossProfit: +(r.grossProfit / 10000).toFixed(1),
    netProfit: +(r.netProfit / 10000).toFixed(1),
  }));

  const regionData = regionSales.map((r) => ({
    ...r,
    salesAmountWan: +(r.salesAmount / 10000).toFixed(1),
    netProfitWan: +(r.netProfit / 10000).toFixed(1),
  }));

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>销售利润</h2>
          <p>销售额、利润、地区、订单分析——卖得多不等于赚得多</p>
        </div>
      </div>

      <Action type="">
        <strong>销售利润页核心逻辑：</strong>
        很多老板最怕一种情况：销售额看起来很高，但利润很差，甚至越卖越亏。
        这一页帮老板看清：(1) 销售增长是否健康？(2) 毛利被什么吃掉了？(3) 哪些订单在亏钱？(4) 哪些地区真正赚钱？
      </Action>

      {/* Monthly Trend */}
      <div className="chart-full" style={{marginTop:20}}>
        <div className="card">
          <div className="card-title">月度销售额 / 毛利 / 净利润趋势</div>
          <div className="card-subtitle">如果老板只看一张销售趋势图，就做这张</div>
          <Guide>
            <Dot color="blue" text="柱子（蓝色）= 销售额" />
            <Dot color="green" text="实线（绿色）= 毛利润" />
            <Dot color="yellow" text="虚线（橙色）= 净利润" />
            <Sep />
            <Dot color="red" text="如果毛利和销售额差距大 = 采购成本高或折扣大" />
            <Dot color="red" text="如果净利和毛利差距大 = 资金成本/仓储/费用在吃利润" />
          </Guide>
          <Action>
            <strong>怎么看：</strong>
            最健康的形态：三根线一起往上走，且间距稳定。
            如果销售额涨、毛利涨但净利润没涨 = 资金成本或仓储成本在增加（库存积压导致）。
            如果销售额涨但毛利没涨 = 在低价走量或给了太大折扣。
            如果三条线都下降 = 整体业务在萎缩，需要引起高度警惕。
          </Action>
          <div className="chart-box">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={profitTrend}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Legend />
                <Bar dataKey="salesAmount" name="销售额(万)" fill="#2563eb" radius={[4,4,0,0]} />
                <Line type="monotone" dataKey="grossProfit" name="毛利润(万)" stroke="#0f766e" strokeWidth={2} />
                <Line type="monotone" dataKey="netProfit" name="净利润(万)" stroke="#d97706" strokeWidth={2} strokeDasharray="6 3" />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Region Sales + Order Structure */}
      <div className="chart-grid-2">
        <div className="card">
          <div className="card-title">地区销售与净利润</div>
          <div className="card-subtitle">有些地区销售额大但利润率低，有些地区销售额小但利润很好</div>
          <Guide>
            <Dot color="blue" text="蓝色=销售额，绿色=净利润" />
            <Sep />
            <Dot color="green" text="两个柱子高度接近 = 该地区利润率高" />
            <Dot color="red" text="蓝色远高于绿色 = 销售大但利润薄" />
          </Guide>
          <Action>
            <strong>怎么看：</strong>
            销售额大的地区不一定是最好的地区。
            如果某个地区销售额很高但净利润很低 = 可能物流成本高、客户要折扣、退货多。
            反而一些销售额不大但净利润率高的地区，可能是被忽略的蓝海市场，值得多投销售资源。
          </Action>
          <div className="chart-box">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={regionData} layout="vertical" margin={{ left: 40 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis type="number" xAxisId="top" tick={{ fontSize: 11 }} />
                <XAxis type="number" xAxisId="bottom" orientation="bottom" tick={{ fontSize: 11 }} unit="%" domain={[0, 100]} />
                <YAxis type="category" dataKey="region" width={60} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Legend />
                <Bar xAxisId="top" dataKey="salesAmountWan" name="销售额(万)" fill="#2563eb" radius={[0,4,4,0]} barSize={20} />
                <Bar xAxisId="top" dataKey="netProfitWan" name="净利润(万)" fill="#0f766e" radius={[0,4,4,0]} barSize={20} />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <div className="card-title">订单结构分布</div>
          <div className="card-subtitle">看客户下单是小单还是大单——影响销售模式和成本</div>
          <Guide>
            <Dot color="blue" text="1-5行 = 小单（试水/补货）" />
            <Dot color="yellow" text="6-10行 = 中单（常规批发）" />
            <Dot color="green" text="10行以上 = 大单（大客户/季节备货）" />
          </Guide>
          <Action>
            <strong>怎么看：</strong>
            如果大单（10行以上）占比高 = 销售集中在大客户，依赖性强，风险集中。
            如果小单（1-5行）占比高 = 客户分散，销售费用高但抗风险能力强。
            理想状态：中单为主、大单为辅、小单补充。看平均金额和订单数的关系。
          </Action>
          <div className="chart-box">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={orderStructure}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="bucket" tick={{ fontSize: 12 }} />
                <YAxis yAxisId="left" tick={{ fontSize: 11 }} />
                <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 11 }} />
                <Tooltip />
                <Legend />
                <Bar yAxisId="left" dataKey="orderCount" name="订单数" fill="#2563eb" radius={[4,4,0,0]} />
                <Line yAxisId="right" type="monotone" dataKey="avgOrderAmount" name="平均金额(¥)" stroke="#d97706" strokeWidth={2} />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Negative Profit Orders + Purchase Trend */}
      <div className="chart-grid-2">
        <div className="card">
          <div className="card-title">负利润订单</div>
          <div className="card-subtitle">亏损订单清单，{negativeOrders.length} 笔——找出亏在哪里</div>
          <Guide>
            <Dot color="red" text="净利率为负 = 卖一单亏一单" />
            <Sep />
            <Dot color="yellow" text="关注库龄列：库龄越长 = 库存成本越高" />
          </Guide>
          <Action type="danger">
            <strong>老板重点关注：</strong>
            这张表老板会很有兴趣——"哪几单是亏钱卖的？"
            亏钱原因通常是：(1) 老库存导致仓储/资金成本高；(2) 折扣太大；(3) 客户议价能力强但运费/成本高。
            行动建议：对这些客户调整报价策略、检查折扣权限、看是否要继续合作。
          </Action>
          <div className="table-wrap" style={{ maxHeight: 400 }}>
            {negativeOrders.length === 0 ? (
              <div style={{ padding: 40, textAlign: "center", color: "#94a3b8" }}>暂无负利润订单</div>
            ) : (
              <table>
                <thead>
                  <tr>
                    <th>出库单号</th>
                    <th>日期</th>
                    <th>客户</th>
                    <th>地区</th>
                    <th>销售额</th>
                    <th>毛利</th>
                    <th>净利润</th>
                    <th>净利率</th>
                    <th>库龄</th>
                  </tr>
                </thead>
                <tbody>
                  {negativeOrders.map((r) => (
                    <tr key={r.orderId}>
                      <td>{r.outboundNo}</td>
                      <td>{r.outboundDate}</td>
                      <td style={{maxWidth:140,overflow:"hidden",textOverflow:"ellipsis"}} title={r.customerName}>{r.customerName}</td>
                      <td>{r.region}</td>
                      <td>¥ {fmtWan(r.saleAmount)}</td>
                      <td>¥ {fmtWan(r.grossProfit)}</td>
                      <td style={{color:"#dc2626",fontWeight:600}}>¥ {fmtWan(r.netProfit)}</td>
                      <td><span className="tag tag-danger">{(r.netProfitRate * 100).toFixed(1)}%</span></td>
                      <td>{r.avgInventoryAge} 天</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>

        <div className="card">
          <div className="card-title">采购 vs 销售月度对比</div>
          <div className="card-subtitle">看采购节奏是否健康——采购高而销售没跟上则库存压力增加</div>
          <Guide>
            <Dot color="blue" text="绿色柱=销售金额，紫色柱=采购金额" />
            <Sep />
            <Dot color="yellow" text="如果某月采购远高于销售 = 库存即将积压" />
            <Dot color="green" text="如果销售持续高于采购 = 库存在消耗，要补货" />
          </Guide>
          <Action>
            <strong>怎么看：</strong>
            这张图帮老板判断"进货和出货的节奏是否匹配"。
            如果连续几个月采购都高于销售 = 库存越积越多，资金压力在增大。
            如果销售持续高于采购 = 库存在消耗，好消息但要看是否需要补货。
            服装行业最忌讳的是：旺季前没备够货，淡季前又进了太多货。
          </Action>
          <div className="chart-box">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={monthlyMerged}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                <YAxis yAxisId="left" tick={{ fontSize: 11 }} tickFormatter={(v) => `${(v/10000).toFixed(0)}万`} />
                <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 11 }} />
                <Tooltip />
                <Legend />
                <Bar yAxisId="left" dataKey="purchaseAmount" name="采购金额(¥)" fill="#7c3aed" radius={[4,4,0,0]} opacity={0.7} />
                <Bar yAxisId="left" dataKey="salesAmount" name="销售金额(¥)" fill="#0f766e" radius={[4,4,0,0]} opacity={0.7} />
                <Line yAxisId="right" type="monotone" dataKey="purchaseQty" name="采购数量" stroke="#7c3aed" strokeWidth={2} dot={false} />
                <Line yAxisId="right" type="monotone" dataKey="salesQty" name="销售数量" stroke="#0f766e" strokeWidth={2} dot={false} />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
