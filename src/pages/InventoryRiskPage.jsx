import React, { useMemo } from "react";
import {
  Bar, BarChart, CartesianGrid, Cell, ComposedChart, Legend, Line,
  ResponsiveContainer, Tooltip, XAxis, YAxis, Scatter, ScatterChart, ZAxis,
} from "recharts";

const fmt = (v) => Number(v).toLocaleString("zh-CN", { maximumFractionDigits: 0 });
const fmtWan = (v) => (v / 10000).toFixed(1);

const AGE_COLORS = ["#22c55e", "#84cc16", "#eab308", "#f97316", "#ef4444", "#dc2626"];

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

export default function InventoryRiskPage({ data }) {
  const { inventoryAge, inventoryByProduct, inventoryAbc, categorySizeColor } = data;

  const top20ByVolume = useMemo(
    () => [...inventoryByProduct].sort((a, b) => b.currentVolume - a.currentVolume).slice(0, 20),
    [inventoryByProduct]
  );

  const abcChartData = useMemo(() => {
    const aItems = inventoryAbc.filter((r) => r.abcClass === "A").slice(0, 15);
    const bItems = inventoryAbc.filter((r) => r.abcClass === "B").slice(0, 10);
    return [...aItems, ...bItems];
  }, [inventoryAbc]);

  const matrixData = useMemo(() => {
    const byCategorySize = new Map();
    categorySizeColor.forEach((r) => {
      const key = `${r.category}|${r.size}`;
      if (!byCategorySize.has(key)) {
        byCategorySize.set(key, { category: r.category, size: r.size, qty: 0 });
      }
      byCategorySize.get(key).qty += r.inventoryQty;
    });
    return Array.from(byCategorySize.values())
      .sort((a, b) => b.qty - a.qty)
      .slice(0, 40);
  }, [categorySizeColor]);

  const statusData = inventoryAge.map((r) => ({
    bucket: r.bucket,
    可售库存: r.availableQty,
    锁定库存: r.lockedQty,
    质检库存: r.qcHoldQty,
    残次库存: r.defectiveQty,
  }));

  const inventoryByAbcClass = useMemo(() => {
    const groups = { A: { count: 0, amount: 0 }, B: { count: 0, amount: 0 }, C: { count: 0, amount: 0 } };
    inventoryAbc.forEach((r) => {
      groups[r.abcClass].count++;
      groups[r.abcClass].amount += r.currentAmount;
    });
    const total = inventoryAbc.reduce((s, r) => s + r.currentAmount, 0);
    return Object.entries(groups).map(([cls, v]) => ({
      class: cls,
      count: v.count,
      amount: v.amount,
      ratio: (v.amount / total * 100).toFixed(1),
    }));
  }, [inventoryAbc]);

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>库存风险</h2>
          <p>库龄分析、库存状态、ABC 分类、尺码结构、体积排行——找出钱压在哪、风险在哪</p>
        </div>
      </div>

      <Action type="danger">
        <strong>库存风险页核心逻辑：</strong>
        服装/内衣行业最大的风险不是"没货"，而是货太多、卖不动、钱被库存吃掉。
        库存一旦滞销，会带来仓租、人工、保险、损耗、过季贬值等成本。
        这一页帮老板回答："哪些库存正在变成风险？我应该先处理哪批货？"
      </Action>

      {/* Age Distribution + Status */}
      <div className="chart-grid-2" style={{marginTop:20}}>
        <div className="card">
          <div className="card-title">库龄金额分布图</div>
          <div className="card-subtitle">颜色从绿到红 = 风险递增，看老库存占了多少资金</div>
          <Guide>
            <Dot color="green" text="0-30天：正常新货" />
            <Dot color="yellow" text="31-90天：关注动销" />
            <Dot color="red" text="91天以上：风险区域，180天以上应进入清仓" />
          </Guide>
          <Action>
            <strong>怎么看：</strong>
            如果右侧的红色/橙色柱子比左侧绿色高，说明仓库里老货比新货多。
            库龄 &gt;180天 的金额就是"可能要计提跌价的金额"。
            库龄 &gt;365天 的货建议立即处理——打包甩货、渠道特价、甚至捐赠来腾仓。
          </Action>
          <div className="chart-box">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={inventoryAge}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="bucket" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => `${(v/10000).toFixed(0)}万`} />
                <Tooltip formatter={(v) => [`¥ ${(v/10000).toFixed(1)} 万`, "库存金额"]} />
                <Bar dataKey="inventoryAmount" name="库存金额" radius={[4,4,0,0]}>
                  {inventoryAge.map((_, i) => (
                    <Cell key={i} fill={AGE_COLORS[i % AGE_COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <div className="card-title">库存状态结构图</div>
          <div className="card-subtitle">按库龄看可售、锁定、质检、残次库存构成</div>
          <Guide>
            <Dot color="green" text="可售：真正能卖出去的库存" />
            <Dot color="blue" text="锁定：已被订单锁住，即将发货" />
            <Dot color="yellow" text="质检：等待质检，暂时不能发" />
            <Dot color="red" text="残次：不可售，需处理或报废" />
          </Guide>
          <Action>
            <strong>怎么看：</strong>
            绿色（可售）占比越高越好。如果红色（残次）在老库存里占比大，说明越老的货残损率越高。
            老板要知道：账面库存 ≠ 真正能卖的库存。锁定 + 质检 + 残次这部分"占了位置但不产生收入"。
          </Action>
          <div className="chart-box">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={statusData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="bucket" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => `${(v/10000).toFixed(1)}万件`} />
                <Tooltip formatter={(v) => [fmt(v) + " 件", ""]} />
                <Legend />
                <Bar dataKey="可售库存" stackId="a" fill="#22c55e" />
                <Bar dataKey="锁定库存" stackId="a" fill="#2563eb" />
                <Bar dataKey="质检库存" stackId="a" fill="#d97706" />
                <Bar dataKey="残次库存" stackId="a" fill="#dc2626" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* ABC Pareto + Category Matrix */}
      <div className="chart-grid-2">
        <div className="card">
          <div className="card-title">库存 ABC 帕累托分析</div>
          <div className="card-subtitle">
            A 类 {inventoryByAbcClass.find(c=>c.class==="A")?.count || 0} 个（占 {inventoryByAbcClass.find(c=>c.class==="A")?.ratio || 0}% 金额），
            B 类 {inventoryByAbcClass.find(c=>c.class==="B")?.count || 0} 个，
            C 类 {inventoryByAbcClass.find(c=>c.class==="C")?.count || 0} 个
          </div>
          <Guide>
            <Dot color="blue" text="A 类（蓝色）：占 80% 金额的少数产品，重点管理" />
            <Dot color="yellow" text="B 类（橙色）：占 80-95% 金额，正常管理" />
            <Dot color="green" text="C 类：占剩余 5% 金额，可以简化管理" />
          </Guide>
          <Action type="success">
            <strong>怎么看：</strong>
            少数产品占大部分资金——这就是 80/20 法则。
            老板应该重点盯 A 类库存的周转和售罄率。
            如果 A 类产品出现滞销，影响比 C 类大很多。
            折线到达 80% 的地方就是 A/B 分界线——这些产品是"仓库的命脉"。
          </Action>
          <div className="chart-box tall">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={abcChartData} margin={{ bottom: 60 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="productName" tick={{ fontSize: 9, angle: -45, textAnchor: "end" }} interval={0} height={80} />
                <YAxis yAxisId="left" tick={{ fontSize: 11 }} tickFormatter={(v) => `${(v/10000).toFixed(0)}万`} />
                <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 11 }} unit="%" domain={[0, 100]} />
                <Tooltip />
                <Legend />
                <Bar yAxisId="left" dataKey="currentAmount" name="库存金额(¥)" radius={[3,3,0,0]}>
                  {abcChartData.map((entry, i) => (
                    <Cell key={i} fill={entry.abcClass === "A" ? "#2563eb" : entry.abcClass === "B" ? "#d97706" : "#94a3b8"} />
                  ))}
                </Bar>
                <Line yAxisId="right" type="monotone" dataKey="cumulativeRatio" name="累计占比" stroke="#dc2626" strokeWidth={2} dot={false} />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <div className="card-title">品类 / 尺码库存结构</div>
          <div className="card-subtitle">行=品类+尺码，看哪些尺码库存最多</div>
          <Guide>
            <Dot color="red" text="红色（&gt;10万件）：严重积压，要重点处理" />
            <Dot color="yellow" text="橙色（5-10万件）：偏高，关注动销" />
            <Dot color="blue" text="蓝色（&lt;5万件）：正常水平" />
          </Guide>
          <Action>
            <strong>内衣行业特别关注：</strong>
            老板不会只问"还有多少件"，会问"M/L/XL 还有没有？黑色肤色是不是卖完了？剩下的是不是全是 XXS 和 XXXL？"
            如果核心尺码（S/M/L）库存少、偏门尺码（XXS/XXXL）积压，说明尺码结构有问题。
            下一步去"商品经营"页看具体款式的售罄率和断码情况。
          </Action>
          <div className="chart-box tall">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart layout="vertical" data={matrixData} margin={{ left: 80 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis type="number" tick={{ fontSize: 11 }} tickFormatter={(v) => fmt(v)} />
                <YAxis type="category" dataKey="size" width={120} tick={{ fontSize: 10 }} />
                <Tooltip formatter={(v) => [fmt(v) + " 件", "库存数量"]} />
                <Bar dataKey="qty" name="库存数量" radius={[0,4,4,0]}>
                  {matrixData.map((entry, i) => (
                    <Cell key={i} fill={entry.qty > 100000 ? "#dc2626" : entry.qty > 50000 ? "#d97706" : "#2563eb"} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Volume TOP 20 */}
      <div className="chart-full">
        <div className="card">
          <div className="card-title">产品库存体积 TOP 20</div>
          <div className="card-subtitle">不是看钱，是看仓库空间——占地方的货会带来仓租压力</div>
          <Guide>
            <Dot color="blue" text="库存金额高不一定最占地方" />
            <Sep />
            <Dot color="yellow" text="体积大的货 = 仓租成本高 = 即使金额不大也在消耗现金流" />
          </Guide>
          <Action>
            <strong>怎么看：</strong>
            库存金额和库存体积是两回事。有些货便宜但体积大，同样会吃掉仓租。
            如果一个产品体积 TOP 排行里出现，但销售额不高，说明"占了仓但没赚钱"——优先清掉腾仓。
            内衣行业的包装箱体积也是一个隐性成本，这些都在吃利润。
          </Action>
          <div className="chart-box tall">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart layout="vertical" data={top20ByVolume} margin={{ left: 60 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis type="number" tick={{ fontSize: 11 }} unit=" CBM" />
                <YAxis type="category" dataKey="productName" width={160} tick={{ fontSize: 10 }} />
                <Tooltip formatter={(v) => [`${v.toFixed(1)} CBM`, "体积"]} />
                <Bar dataKey="currentVolume" fill="#0891b2" radius={[0,4,4,0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
