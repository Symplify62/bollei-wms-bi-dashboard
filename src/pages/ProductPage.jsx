import React, { useMemo } from "react";
import {
  Bar, BarChart, CartesianGrid, Cell, ComposedChart, Legend,
  ResponsiveContainer, Scatter, ScatterChart, Tooltip, XAxis, YAxis, ZAxis,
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

const lifecycleColors = {
  New: "#22c55e",
  Growth: "#2563eb",
  Mature: "#d97706",
  Decline: "#f97316",
  Clearance: "#dc2626",
};

export default function ProductPage({ data }) {
  const { sellThrough, productProfit, slowMoving } = data;

  const scatterData = useMemo(() => {
    const profitMap = new Map(productProfit.map((r) => [r.productId, r]));
    return sellThrough.map((r) => {
      const p = profitMap.get(r.productId) || {};
      return {
        ...r,
        netProfitRate: p.netProfitRate || 0,
        netProfit: p.netProfit || 0,
        lifecycle: r.lifecycleStatus,
      };
    }).filter((r) => r.simulatedInboundQty > 0);
  }, [sellThrough, productProfit]);

  const sellThroughTop20 = useMemo(
    () => [...sellThrough].filter(r => r.simulatedInboundQty > 0).sort((a, b) => b.sellThroughRate - a.sellThroughRate).slice(0, 20),
    [sellThrough]
  );
  const sellThroughBottom20 = useMemo(
    () => [...sellThrough].filter(r => r.simulatedInboundQty > 0).sort((a, b) => a.sellThroughRate - b.sellThroughRate).slice(0, 20),
    [sellThrough]
  );

  const profitTop20 = useMemo(
    () => [...productProfit].sort((a, b) => b.netProfit - a.netProfit).slice(0, 20),
    [productProfit]
  );

  const lowProfitProducts = useMemo(
    () => [...productProfit].sort((a, b) => a.netProfitRate - b.netProfitRate).slice(0, 30),
    [productProfit]
  );

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>商品经营</h2>
          <p>哪些货要补？哪些货要清？哪些货真正赚钱？产品决策一目了然</p>
        </div>
      </div>

      <Action>
        <strong>商品经营页核心逻辑：</strong>
        老板不只是看报表，他要做决策——补货、停产、清仓、涨价、降价。
        这一页把所有产品分成四类：爆款（立即补货）、走量款（谈成本调价）、滞销款（清仓处理）、潜力款（推销售做促销）。
        老板一眼就能看到：哪些是赚钱的货，哪些是压钱的货，哪些是该清的货。
      </Action>

      {/* Scatter Matrix */}
      <div className="chart-full" style={{marginTop:20}}>
        <div className="card">
          <div className="card-title">商品经营矩阵：售罄率 x 净利率 x 库存金额</div>
          <div className="card-subtitle">X=售罄率，Y=净利率，气泡=库存金额，颜色=生命周期</div>
          <Guide>
            <Dot color="green" text="右上角（高售罄+高利润）= 爆款 → 立即补货" />
            <Dot color="blue" text="右下角（高售罄+低利润）= 走量款 → 谈成本/调价" />
            <Dot color="red" text="左上角（低售罄+高库存）= 滞销款 → 清仓处理" />
            <Dot color="yellow" text="左下角（低售罄+高利润）= 潜力款 → 推销售/做促销" />
          </Guide>
          <Action type="">
            <strong>怎么看这个图：</strong>
            气泡越大 = 占用资金越多。颜色代表产品生命周期（New 新品 / Growth 增长期 / Mature 成熟期 / Decline 衰退期 / Clearance 清仓期）。
            老板最该关注的：左上角的大气泡——占用大量资金但卖不动，是清仓首选。
            右上角的大气泡——卖得好也赚钱，是补货首选。千万别断货。
          </Action>
          <div className="chart-box tall">
            <ResponsiveContainer width="100%" height="100%">
              <ScatterChart margin={{ bottom: 20, left: 10, right: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis type="number" dataKey="sellThroughRate" name="售罄率" tickFormatter={(v) => `${(v*100).toFixed(0)}%`} tick={{ fontSize: 11 }} domain={[0, "auto"]} />
                <YAxis type="number" dataKey="netProfitRate" name="净利率" tickFormatter={(v) => `${(v*100).toFixed(0)}%`} tick={{ fontSize: 11 }} domain={["auto", "auto"]} />
                <ZAxis type="number" dataKey="currentAmount" range={[40, 800]} name="库存金额" />
                <Tooltip
                  formatter={(v, name) => {
                    if (name === "售罄率") return [(v * 100).toFixed(1) + "%", name];
                    if (name === "净利率") return [(v * 100).toFixed(1) + "%", name];
                    if (name === "库存金额") return ["¥ " + fmtWan(v) + " 万", name];
                    return [v, name];
                  }}
                  labelFormatter={(_, payload) => {
                    if (payload?.[0]?.payload) {
                      const p = payload[0].payload;
                      return `${p.productName} (${p.productCode})`;
                    }
                    return "";
                  }}
                />
                <Legend />
                {Object.entries(lifecycleColors).map(([status, color]) => (
                  <Scatter
                    key={status}
                    name={status}
                    data={scatterData.filter((r) => r.lifecycle === status)}
                    fill={color}
                    opacity={0.7}
                  />
                ))}
              </ScatterChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Sell Through TOP20 + BOTTOM20 */}
      <div className="chart-grid-2">
        <div className="card">
          <div className="card-title">售罄率 TOP 20（补货关注）</div>
          <div className="card-subtitle">卖得最快的 20 个产品——这些货要确保不断货</div>
          <Guide>
            <Dot color="green" text="售罄率高 = 货到很快就卖完了" />
            <Sep />
            <Dot color="yellow" text="如果售罄率 &gt;80% 且库存低 = 马上要断货，立即补" />
          </Guide>
          <Action type="success">
            <strong>老板决策：</strong>
            这些是真正的爆款/畅销款。如果售罄率高但库存已经很少了，说明马上要断货——断货 = 丢销售。
            内衣行业补货周期一般 30-60 天，所以要提前下单，不要等卖完了再补。
            特别是核心尺码（S/M/L）和基础色（黑色/肤色），断货影响最大。
          </Action>
          <div className="chart-box tall">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart layout="vertical" data={sellThroughTop20} margin={{ left: 60 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis type="number" tick={{ fontSize: 11 }} tickFormatter={(v) => `${(v*100).toFixed(0)}%`} domain={[0, 1]} />
                <YAxis type="category" dataKey="productName" width={160} tick={{ fontSize: 10 }} />
                <Tooltip formatter={(v) => [`${(v*100).toFixed(1)}%`, "售罄率"]} />
                <Bar dataKey="sellThroughRate" name="售罄率" radius={[0,4,4,0]}>
                  {sellThroughTop20.map((_, i) => (
                    <Cell key={i} fill="#0f766e" />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <div className="card-title">售罄率 BOTTOM 20（清仓关注）</div>
          <div className="card-subtitle">卖得最慢的 20 个产品——这些货在占用资金和仓库空间</div>
          <Guide>
            <Dot color="red" text="售罄率低 = 货到了很久还卖不动" />
            <Sep />
            <Dot color="yellow" text="如果售罄率 &lt;15% + 库存金额高 = 清仓首选" />
          </Guide>
          <Action type="danger">
            <strong>老板决策：</strong>
            这些是滞销款。售罄率极低说明市场不认这个款。
            建议操作：(1) 打包特价清仓；(2) 捆绑在畅销款上做赠品；(3) 推给专门做尾货的客户。
            不建议继续补货或投入营销费用——投入越多亏越多。
          </Action>
          <div className="chart-box tall">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart layout="vertical" data={sellThroughBottom20} margin={{ left: 60 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis type="number" tick={{ fontSize: 11 }} tickFormatter={(v) => `${(v*100).toFixed(0)}%`} domain={[0, 1]} />
                <YAxis type="category" dataKey="productName" width={160} tick={{ fontSize: 10 }} />
                <Tooltip formatter={(v) => [`${(v*100).toFixed(1)}%`, "售罄率"]} />
                <Bar dataKey="sellThroughRate" name="售罄率" radius={[0,4,4,0]}>
                  {sellThroughBottom20.map((_, i) => (
                    <Cell key={i} fill="#dc2626" />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Product Profit TOP20 + Low Profit Table */}
      <div className="chart-grid-2">
        <div className="card">
          <div className="card-title">产品净利润 TOP 20</div>
          <div className="card-subtitle">老板不应该只看销售额 TOP，而应该看净利润 TOP</div>
          <Guide>
            <Dot color="green" text="净利润高 = 真正给公司赚钱的产品" />
            <Sep />
            <Dot color="yellow" text="销售额高但净利润没进 TOP = 可能是走量但不赚钱" />
          </Guide>
          <Action type="success">
            <strong>怎么看：</strong>
            很多老板容易被销售额误导——某个产品卖了 100 万但净利润只有 5 万，不如卖 50 万赚 15 万的产品。
            这张图才是真正的"赚钱榜"。排在前面的产品是公司的利润支柱，要重点维护。
            如果前 5 个产品占了大部分利润，说明利润集中度很高，要注意风险分散。
          </Action>
          <div className="chart-box tall">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart layout="vertical" data={profitTop20} margin={{ left: 60 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis type="number" tick={{ fontSize: 11 }} tickFormatter={(v) => `${fmtWan(v)}万`} />
                <YAxis type="category" dataKey="productName" width={160} tick={{ fontSize: 10 }} />
                <Tooltip formatter={(v) => [`¥ ${fmtWan(v)} 万`, "净利润"]} />
                <Bar dataKey="netProfit" name="净利润" fill="#0f766e" radius={[0,4,4,0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <div className="card-title">产品亏损 / 低利润表</div>
          <div className="card-subtitle">净利率最低的 30 个产品——卖得多但不赚钱的货</div>
          <Guide>
            <Dot color="red" text="净利率 &lt;0%：亏钱在卖" />
            <Dot color="yellow" text="净利率 0-15%：利润被成本吃掉了" />
            <Dot color="green" text="净利率 &gt;15%：相对健康" />
          </Guide>
          <Action type="danger">
            <strong>老板重点关注：</strong>
            这张表很重要——看哪些产品"卖得多但不赚钱"。
            毛利被什么吃掉了？看"资金成本"和"仓储成本"这两列。
            如果资金成本高 = 库存周转太慢，货在仓库待太久，资金占用利息把利润吃掉了。
            如果仓储成本高 = 体积大或库龄长，仓租也在吃利润。
            行动建议：提高周转率 / 降采购成本 / 调整售价 / 停止补货低利润款。
          </Action>
          <div className="table-wrap" style={{ maxHeight: 380 }}>
            <table>
              <thead>
                <tr>
                  <th>货号</th>
                  <th>品名</th>
                  <th>销售额</th>
                  <th>毛利</th>
                  <th>毛利率</th>
                  <th>净利润</th>
                  <th>净利率</th>
                  <th>资金成本</th>
                  <th>仓储成本</th>
                </tr>
              </thead>
              <tbody>
                {lowProfitProducts.map((r) => (
                  <tr key={r.productId}>
                    <td>{r.productCode}</td>
                    <td style={{maxWidth:120,overflow:"hidden",textOverflow:"ellipsis"}} title={r.productName}>{r.productName}</td>
                    <td>¥ {fmtWan(r.salesAmount)}</td>
                    <td>¥ {fmtWan(r.grossProfit)}</td>
                    <td>{(r.grossProfitRate * 100).toFixed(1)}%</td>
                    <td className={r.netProfitRate < 0 ? "tag-danger" : ""}>¥ {fmtWan(r.netProfit)}</td>
                    <td><span className={`tag ${r.netProfitRate < 0 ? "tag-danger" : r.netProfitRate < 0.15 ? "tag-warning" : "tag-success"}`}>{(r.netProfitRate * 100).toFixed(1)}%</span></td>
                    <td>¥ {fmtWan(r.capitalCost)}</td>
                    <td>¥ {fmtWan(r.warehouseCost)}</td>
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
