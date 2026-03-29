"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
  PieChart,
  Pie,
} from "recharts";
import { revenueData } from "@/data/revenue";
import { formatCurrency, formatPercent } from "@/lib/utils";

export default function ProductsPage() {
  // OEM案件
  const oemItems = revenueData.filter((d) => d.category === "OEM製造");
  const oemTotal = oemItems.reduce((s, i) => s + i.revenue, 0);
  const oemProfit = oemItems.reduce((s, i) => s + i.grossProfit, 0);

  // 原料卸
  const materialItems = revenueData.filter((d) => d.category === "原料卸");
  const materialTotal = materialItems.reduce((s, i) => s + i.revenue, 0);
  const materialProfit = materialItems.reduce((s, i) => s + i.grossProfit, 0);

  // 自社製品
  const ownItems = revenueData.filter((d) => d.category === "自社製品販売");
  const ec = ownItems.find((d) => d.id === "s01")!;
  const wholesale = ownItems.find((d) => d.id === "s02")!;
  const ownTotal = ec.revenue + wholesale.revenue;
  const ownProfit = ec.grossProfit + wholesale.grossProfit;

  // 全モノ事業
  const allPhysical = [...oemItems, ...materialItems, ...ownItems];
  const physicalTotal = allPhysical.reduce((s, i) => s + i.revenue, 0);
  const physicalProfit = allPhysical.reduce((s, i) => s + i.grossProfit, 0);

  // OEM バーチャート
  const oemBarData = oemItems
    .sort((a, b) => b.revenue - a.revenue)
    .map((d) => ({
      name: d.client,
      売上: d.revenue,
      粗利: d.grossProfit,
      marginRate: d.marginRate,
    }));

  const CustomTooltip = ({ active, payload }: any) => {
    if (!active || !payload?.length) return null;
    const d = payload[0].payload;
    return (
      <div className="bg-white border border-sumi-100 rounded-xl px-4 py-3 shadow-lg">
        <div className="text-xs font-medium text-sumi-800 mb-1">{d.name}</div>
        {d.売上 !== undefined && (
          <div className="flex justify-between gap-4 text-xs">
            <span className="text-sumi-400">売上</span>
            <span className="font-medium">{formatCurrency(d.売上)}</span>
          </div>
        )}
        {d.粗利 !== undefined && (
          <div className="flex justify-between gap-4 text-xs">
            <span className="text-sumi-400">粗利</span>
            <span className="font-medium">{formatCurrency(d.粗利)}</span>
          </div>
        )}
        {d.marginRate !== undefined && (
          <div className="flex justify-between gap-4 text-xs">
            <span className="text-sumi-400">粗利率</span>
            <span className="font-medium">{d.marginRate.toFixed(1)}%</span>
          </div>
        )}
      </div>
    );
  };

  const productChannelData = [
    { name: "EC", value: ec.revenue, color: "#435336" },
    { name: "業務用卸", value: wholesale.revenue, color: "#8fa176" },
  ];

  return (
    <div className="page-container">
      <div className="mb-8 animate-fade-in">
        <h1 className="page-title">商品・OEM・原料</h1>
        <p className="page-subtitle">
          「モノの事業」の経済性と拡張余地を把握する
        </p>
      </div>

      {/* KPI */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8 animate-fade-in-delay-1">
        <div className="kpi-card">
          <div className="kpi-label">モノ事業 総売上</div>
          <div className="kpi-value text-2xl">{formatCurrency(physicalTotal)}</div>
          <div className="kpi-sub">OEM + 原料卸 + 自社製品</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">モノ事業 粗利</div>
          <div className="kpi-value text-2xl">{formatCurrency(physicalProfit)}</div>
          <div className="kpi-sub">粗利率 {formatPercent((physicalProfit / physicalTotal) * 100)}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">OEM製造 売上</div>
          <div className="kpi-value text-2xl">{formatCurrency(oemTotal)}</div>
          <div className="kpi-sub">粗利率 {formatPercent((oemProfit / oemTotal) * 100)}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">原料卸 売上</div>
          <div className="kpi-value text-2xl">{formatCurrency(materialTotal)}</div>
          <div className="kpi-sub">粗利率 {formatPercent((materialProfit / materialTotal) * 100)}</div>
        </div>
      </div>

      {/* 自社製品 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8 animate-fade-in-delay-2">
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">自社製品販売 チャネル構成</h3>
          </div>
          <div className="card-body">
            <div className="flex items-center gap-6">
              <div className="w-[160px] h-[160px] flex-shrink-0">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={productChannelData}
                      cx="50%"
                      cy="50%"
                      innerRadius={45}
                      outerRadius={72}
                      paddingAngle={3}
                      dataKey="value"
                      stroke="none"
                    >
                      {productChannelData.map((d, i) => (
                        <Cell key={i} fill={d.color} />
                      ))}
                    </Pie>
                    <Tooltip content={<CustomTooltip />} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="flex-1 space-y-4">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <div className="w-2.5 h-2.5 rounded-full bg-kusaki-800" />
                    <span className="text-xs font-medium text-sumi-600">EC（通販）</span>
                  </div>
                  <div className="text-lg font-bold text-sumi-800">{formatCurrency(ec.revenue)}</div>
                  <div className="text-xs text-sumi-400">
                    粗利率 <span className="text-kusaki-700 font-medium">{formatPercent(ec.marginRate)}</span>
                    {" "}/ 粗利 {formatCurrency(ec.grossProfit)}
                  </div>
                </div>
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <div className="w-2.5 h-2.5 rounded-full bg-kusaki-400" />
                    <span className="text-xs font-medium text-sumi-600">業務用卸</span>
                  </div>
                  <div className="text-lg font-bold text-sumi-800">{formatCurrency(wholesale.revenue)}</div>
                  <div className="text-xs text-sumi-400">
                    粗利率 <span className="text-sumi-500 font-medium">{formatPercent(wholesale.marginRate)}</span>
                    {" "}/ 粗利 {formatCurrency(wholesale.grossProfit)}
                  </div>
                </div>
              </div>
            </div>
            <div className="insight-box mt-4 text-xs">
              ECと卸で粗利率に{(ec.marginRate - wholesale.marginRate).toFixed(0)}ポイントの差。
              卸チャネルの粗利率改善（価格改定 or 高付加価値ライン強化）が収益改善の即効性が高い。
              卸の商品構成はジン55-60%、ノンアル40-35%、調味料系はほぼ卸していない。
            </div>
          </div>
        </div>

        {/* OEM */}
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">OEM案件別 売上・粗利</h3>
          </div>
          <div className="card-body">
            <div className="h-[240px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={oemBarData}
                  layout="vertical"
                  margin={{ top: 0, right: 20, left: 10, bottom: 0 }}
                  barGap={2}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e4e1" horizontal={false} />
                  <XAxis
                    type="number"
                    tickFormatter={(v) => `${Math.round(v / 10000)}万`}
                    tick={{ fontSize: 11, fill: "#8f8b80" }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    type="category"
                    dataKey="name"
                    width={120}
                    tick={{ fontSize: 10, fill: "#504d45" }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip content={<CustomTooltip />} cursor={{ fill: "rgba(0,0,0,0.02)" }} />
                  <Bar dataKey="売上" radius={[0, 4, 4, 0]} barSize={12} fill="#8fa176" opacity={0.35} />
                  <Bar dataKey="粗利" radius={[0, 4, 4, 0]} barSize={12} fill="#435336" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>

      {/* 原料卸 */}
      <div className="card mb-6">
        <div className="card-header">
          <h3 className="card-title">原料卸 詳細</h3>
        </div>
        <div className="card-body">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {materialItems.map((d) => (
              <div key={d.id} className="border border-sumi-100 rounded-xl px-5 py-4">
                <div className="text-sm font-medium text-sumi-800 mb-2">{d.client}</div>
                <div className="grid grid-cols-3 gap-4 mb-3">
                  <div>
                    <div className="text-[10px] text-sumi-400">売上</div>
                    <div className="text-sm font-bold text-sumi-800">{formatCurrency(d.revenue)}</div>
                  </div>
                  <div>
                    <div className="text-[10px] text-sumi-400">粗利</div>
                    <div className="text-sm font-bold text-sumi-800">{formatCurrency(d.grossProfit)}</div>
                  </div>
                  <div>
                    <div className="text-[10px] text-sumi-400">粗利率</div>
                    <div className="text-sm font-bold text-sumi-800">{formatPercent(d.marginRate)}</div>
                  </div>
                </div>
                {d.isEstimated.supplyCap && (
                  <div className="bg-kinari-100 border border-kinari-300 rounded-lg px-3 py-2 text-[11px] text-sumi-600">
                    <span className="font-medium text-sumi-700">供給制約フラグ：</span>
                    売上ボトルネックが需要ではなく供給面にある。産地開発・パートナー拡充による供給キャパ拡大が成長の鍵。
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 全体テーブル */}
      <div className="card mb-6">
        <div className="card-header">
          <h3 className="card-title">モノ事業 一覧</h3>
        </div>
        <div className="card-body overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-sumi-100">
                <th className="table-header text-left pb-3">案件 / 商品</th>
                <th className="table-header text-left pb-3">カテゴリ</th>
                <th className="table-header text-right pb-3">売上</th>
                <th className="table-header text-right pb-3">原価</th>
                <th className="table-header text-right pb-3">粗利</th>
                <th className="table-header text-right pb-3">粗利率</th>
                <th className="table-header text-left pb-3">備考</th>
              </tr>
            </thead>
            <tbody>
              {allPhysical
                .sort((a, b) => b.revenue - a.revenue)
                .map((d) => (
                  <tr key={d.id} className="border-b border-sumi-50">
                    <td className="table-cell py-3 font-medium text-xs">{d.client}</td>
                    <td className="table-cell py-3 text-xs text-sumi-500">{d.category}</td>
                    <td className="table-cell py-3 text-right text-xs">{formatCurrency(d.revenue)}</td>
                    <td className="table-cell py-3 text-right text-xs text-sumi-400">{formatCurrency(d.cost)}</td>
                    <td className="table-cell py-3 text-right text-xs font-medium">{formatCurrency(d.grossProfit)}</td>
                    <td className="table-cell py-3 text-right text-xs">
                      <span className={d.marginRate > 50 ? "text-kusaki-700 font-medium" : ""}>{formatPercent(d.marginRate)}</span>
                    </td>
                    <td className="table-cell py-3 text-[10px] text-sumi-400 max-w-[200px] truncate">
                      {d.notes || "—"}
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 供給と拡張の示唆 */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="card px-5 py-4 border-l-4 border-l-kusaki-600">
          <div className="text-xs font-medium text-kusaki-700 mb-2">拡張余地が大きい領域</div>
          <ul className="text-xs text-sumi-600 leading-relaxed space-y-1">
            <li>OEM製造：成田空港型の大型案件の再現。香り設計＋プロダクト納品のバンドル。</li>
            <li>原料卸：供給キャパ拡大＋「一社一草木」ブランドの強化。</li>
            <li>自社製品卸：調味料系の卸展開（現状ほぼ未着手）。</li>
          </ul>
        </div>
        <div className="card px-5 py-4 border-l-4 border-l-kinari-400">
          <div className="text-xs font-medium text-sumi-500 mb-2">供給制約・リスク</div>
          <ul className="text-xs text-sumi-600 leading-relaxed space-y-1">
            <li>原料卸は需要 ＞ 供給。産地パートナーの拡充が成長の前提条件。</li>
            <li>OEM製造は代表の稼働が製造ディレクションに入る構造。外部化・仕組み化が必要。</li>
            <li>季節性のある原料の安定供給と在庫リスク管理。</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
