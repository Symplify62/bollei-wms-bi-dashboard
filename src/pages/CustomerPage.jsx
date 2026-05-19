import React, { useMemo } from "react";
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

export default function CustomerPage({ data }) {
  const { customerProfit, salespeople, supplierInventory, monthlyMerged } = data;

  const customerTop20 = useMemo(
    () => [...customerProfit]
      .sort((a, b) => b.netProfit - a.netProfit)
      .slice(0, 20)
      .map((r) => ({
        ...r,
        salesAmountWan: +(r.salesAmount / 10000).toFixed(1),
        netProfitWan: +(r.netProfit / 10000).toFixed(1),
      })),
    [customerProfit]
  );

  const customerLowMargin = useMemo(
    () => [...customerProfit]
      .filter((r) => r.salesAmount > 0)
      .sort((a, b) => a.netProfitRate - b.netProfitRate)
      .slice(0, 20),
    [customerProfit]
  );

  const salespersonData = useMemo(
    () => salespeople.map((r) => ({
      ...r,
      salesAmountWan: +(r.salesAmount / 10000).toFixed(1),
      netProfitWan: +(r.netProfit / 10000).toFixed(1),
      targetPct: +(r.targetAchievement * 100).toFixed(1),
    })),
    [salespeople]
  );

  const supplierData = useMemo(
    () => [...supplierInventory].sort((a, b) => b.slowMovingAmount - a.slowMovingAmount).slice(0, 20),
    [supplierInventory]
  );

  const purchaseTrend = useMemo(
    () => monthlyMerged.map((r) => ({
      month: r.month,
      purchaseAmountWan: +(r.purchaseAmount / 10000).toFixed(1),
      purchaseQtyWan: +(r.purchaseQty / 10000).toFixed(2),
    })),
    [monthlyMerged]
  );

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>客户 / 业务员 / 供应商</h2>
          <p>谁在赚钱？谁在占资源？谁创造的利润最多？</p>
        </div>
      </div>

      <Action>
        <strong>客户管理页核心逻辑：</strong>
        服装/内衣批发、外贸、分销行业里，客户质量非常关键。
        销售额第一的客户，不一定是利润第一的客户。销售额第一的业务员，也不一定是老板最想奖励的人。
        这一页帮老板看清：哪些客户和业务员在创造利润，哪些在占资源但不赚钱。
      </Action>

      {/* Customer TOP20 + Low Margin */}
      <div className="chart-grid-2" style={{marginTop:20}}>
        <div className="card">
          <div className="card-title">客户净利润 TOP 20</div>
          <div className="card-subtitle">按净利润降序——看哪些客户真正有价值</div>
          <Guide>
            <Dot color="blue" text="浅蓝=销售额（总量），深绿=净利润（真赚到手的）" />
            <Sep />
            <Dot color="green" text="两个柱子高度接近 = 利润率高，好客户" />
            <Dot color="red" text="浅蓝远高于深绿 = 买了不少但利润薄" />
          </Guide>
          <Action type="success">
            <strong>怎么看：</strong>
            排在前面的客户是公司的"利润支柱"。老板要亲自维护这些关系。
            如果前 5 个客户占了大部分利润，说明客户集中度高，一旦流失影响巨大——要考虑客户分散策略。
            客户不要只看"买了多少"，要看"赚了多少"。买 100 万赚 5 万的客户，不如买 50 万赚 10 万的客户。
          </Action>
          <div className="chart-box tall">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart layout="vertical" data={customerTop20} margin={{ left: 80 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis type="number" tick={{ fontSize: 11 }} unit="万" />
                <YAxis type="category" dataKey="customerName" width={180} tick={{ fontSize: 10 }} />
                <Tooltip formatter={(v) => [`${v} 万元`, ""]} />
                <Legend />
                <Bar dataKey="salesAmountWan" name="销售额(万)" fill="#2563eb" opacity={0.5} radius={[0,4,4,0]} />
                <Bar dataKey="netProfitWan" name="净利润(万)" fill="#0f766e" radius={[0,4,4,0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <div className="card-title">销售额高但净利率低的客户</div>
          <div className="card-subtitle">按净利率升序——看哪些客户占资源但不赚钱</div>
          <Guide>
            <Dot color="red" text="净利率 &lt;15%：利润被成本吃掉了" />
            <Dot color="yellow" text="可能原因：要折扣多、运费高、退货多、账期长" />
          </Guide>
          <Action type="danger">
            <strong>老板决策：</strong>
            这些客户虽然买了不少货，但公司几乎没赚到钱。
            建议操作：(1) 重新谈判价格和账期；(2) 减少折扣力度；(3) 分析是否值得继续维护。
            如果客户平均库龄也很高 = 说明他们在买老库存，毛利率本来就低。
          </Action>
          <div className="table-wrap" style={{ maxHeight: 420 }}>
            <table>
              <thead>
                <tr>
                  <th>客户</th>
                  <th>地区</th>
                  <th>订单数</th>
                  <th>销售额</th>
                  <th>净利润</th>
                  <th>净利率</th>
                  <th>平均库龄</th>
                </tr>
              </thead>
              <tbody>
                {customerLowMargin.map((r) => (
                  <tr key={r.customerId}>
                    <td style={{maxWidth:160,overflow:"hidden",textOverflow:"ellipsis"}} title={r.customerName}>{r.customerName}</td>
                    <td>{r.region}</td>
                    <td>{r.orderCount}</td>
                    <td>¥ {fmtWan(r.salesAmount)} 万</td>
                    <td>¥ {fmtWan(r.netProfit)} 万</td>
                    <td><span className={`tag ${r.netProfitRate < 0.15 ? "tag-danger" : "tag-warning"}`}>{(r.netProfitRate * 100).toFixed(1)}%</span></td>
                    <td>{r.avgInventoryAge} 天</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Salesperson + Supplier */}
      <div className="chart-grid-2">
        <div className="card">
          <div className="card-title">业务员业绩分析</div>
          <div className="card-subtitle">柱形=销售额/净利润，折线=目标达成率——看谁冲量谁赚钱</div>
          <Guide>
            <Dot color="blue" text="蓝色=销售额，绿色=净利润" />
            <Dot color="yellow" text="橙色折线=目标达成率" />
            <Sep />
            <Dot color="green" text="销售额和净利润都高 = 真正赚钱的业务员" />
            <Dot color="red" text="销售额高但净利润低 = 只冲量不管利润" />
          </Guide>
          <Action>
            <strong>老板怎么看：</strong>
            老板关心的不是谁卖得最多，而是谁最赚钱。
            如果某个业务员销售额第一但净利润很低 = 可能在低价冲量、给客户太大折扣。
            目标达成率（折线）低于 100% 的业务员需要关注——是客户不够、还是产品不对、还是个人能力问题？
            最理想的业务员：净利润高 + 目标达成率高 = 既赚钱又靠谱。
          </Action>
          <div className="chart-box tall">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={salespersonData} margin={{ bottom: 40 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="name" tick={{ fontSize: 11, angle: -30, textAnchor: "end" }} interval={0} height={60} />
                <YAxis yAxisId="left" tick={{ fontSize: 11 }} />
                <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 11 }} unit="%" domain={[0, "auto"]} />
                <Tooltip />
                <Legend />
                <Bar yAxisId="left" dataKey="salesAmountWan" name="销售额(万)" fill="#2563eb" radius={[4,4,0,0]} />
                <Bar yAxisId="left" dataKey="netProfitWan" name="净利润(万)" fill="#0f766e" radius={[4,4,0,0]} />
                <Line yAxisId="right" type="monotone" dataKey="targetPct" name="目标达成(%)" stroke="#d97706" strokeWidth={2} />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <div className="card-title">供应商库存风险</div>
          <div className="card-subtitle">看哪些供应商的货更容易积压——采购老板重点关注</div>
          <Guide>
            <Dot color="red" text="红色=慢动销金额（库龄 &gt;180天的货值）" />
            <Dot color="yellow" text="橙色=剩余库存金额（还没卖掉的）" />
          </Guide>
          <Action>
            <strong>老板决策：</strong>
            这张图适合采购老板看——"哪个供应商的货压仓最多？"
            如果某个供应商的慢动销金额很高 = 这家供应商的产品不适合我们的客户群，或者采购策略需要调整。
            行动建议：(1) 减少该供应商的新品采购；(2) 把老库存清掉再下新单；(3) 考虑换供应商或调整选款。
          </Action>
          <div className="chart-box tall">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart layout="vertical" data={supplierData} margin={{ left: 80 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis type="number" tick={{ fontSize: 11 }} tickFormatter={(v) => `${fmtWan(v)}万`} />
                <YAxis type="category" dataKey="supplierName" width={140} tick={{ fontSize: 10 }} />
                <Tooltip formatter={(v, name) => [`¥ ${fmtWan(v)} 万`, name]} />
                <Legend />
                <Bar dataKey="slowMovingAmount" name="慢动销金额(¥)" fill="#dc2626" radius={[0,4,4,0]} />
                <Bar dataKey="remainingAmount" name="剩余金额(¥)" fill="#d97706" radius={[0,4,4,0]} opacity={0.5} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Purchase Trend */}
      <div className="chart-full">
        <div className="card">
          <div className="card-title">采购入库月度趋势</div>
          <div className="card-subtitle">看采购节奏——柱形=金额，折线=数量</div>
          <Guide>
            <Dot color="blue" text="如果某个月采购激增 = 要看销售能否跟上" />
            <Dot color="yellow" text="如果连续几个月采购高位但销售平稳 = 库存压力在积累" />
          </Guide>
          <Action>
            <strong>怎么看：</strong>
            这张图和"销售利润"页的采购vs销售对比图一起看。
            服装行业最忌讳"淡季进货、旺季没货"。老板要看采购节奏是否跟上了销售节奏。
            如果某个月采购突然很高，需要问：是提前备货旺季？还是采购没控制住？
            采购是库存压力的源头——每一笔采购都是未来的库存。
          </Action>
          <div className="chart-box">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={purchaseTrend}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                <YAxis yAxisId="left" tick={{ fontSize: 11 }} />
                <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 11 }} unit="万件" />
                <Tooltip />
                <Legend />
                <Bar yAxisId="left" dataKey="purchaseAmountWan" name="采购金额(万)" fill="#7c3aed" radius={[4,4,0,0]} />
                <Line yAxisId="right" type="monotone" dataKey="purchaseQtyWan" name="采购数量(万件)" stroke="#2563eb" strokeWidth={2} />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
