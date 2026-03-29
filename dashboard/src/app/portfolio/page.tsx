"use client";

import {
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ZAxis,
  Cell,
  ReferenceLine,
  Label,
} from "recharts";
import { revenueData, summarizeByCategory } from "@/data/revenue";
import {
  formatCurrency,
  formatPercent,
  CATEGORY_COLORS,
  VISION_LABELS,
} from "@/lib/utils";

export default function PortfolioPage() {
  // バブルチャート: X=ビジョン合致度, Y=粗利率, Size=売上
  const bubbleData = revenueData
    .filter((d) => d.visionFit !== "na")
    .map((d) => ({
      x: d.visionScore + (Math.random() - 0.5) * 0.3, // 少しジッター
      y: d.marginRate,
      z: d.revenue,
      name: d.client,
      category: d.category,
      color: CATEGORY_COLORS[d.category],
      visionFit: d.visionFit,
      revenue: d.revenue,
      grossProfit: d.grossProfit,
    }));

  // カテゴリ集約バブル
  const catData = summarizeByCategory().map((c) => ({
    x: c.avgVisionScore,
    y: c.marginRate,
    z: c.revenue,
    name: c.category,
    category: c.category,
    color: CATEGORY_COLORS[c.category],
    revenue: c.revenue,
    grossProfit: c.grossProfit,
  }));

  const CustomTooltip = ({ active, payload }: any) => {
    if (!active || !payload?.[0]) return null;
    const d = payload[0].payload;
    return (
      <div className="bg-white border border-sumi-100 rounded-xl px-4 py-3 shadow-lg max-w-[240px]">
        <div className="text-xs font-medium text-sumi-800">{d.name}</div>
        <div className="text-[10px] text-sumi-400 mb-2">{d.category}</div>
        <div className="space-y-0.5 text-xs">
          <div className="flex justify-between gap-4">
            <span className="text-sumi-400">売上</span>
            <span className="font-medium">{formatCurrency(d.revenue)}</span>
          </div>
          <div className="flex justify-between gap-4">
            <span className="text-sumi-400">粗利</span>
            <span className="font-medium">{formatCurrency(d.grossProfit)}</span>
          </div>
          <div className="flex justify-between gap-4">
            <span className="text-sumi-400">粗利率</span>
            <span className="font-medium">{d.y.toFixed(1)}%</span>
          </div>
          {d.visionFit && (
            <div className="flex justify-between gap-4">
              <span className="text-sumi-400">ビジョン合致</span>
              <span className="font-medium">{VISION_LABELS[d.visionFit]}</span>
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="page-container">
      <div className="mb-8 animate-fade-in">
        <h1 className="page-title">事業ポートフォリオ</h1>
        <p className="page-subtitle">
          ビジョン合致度と経済性のバランスで事業を位置づける
        </p>
      </div>

      {/* ビジョンスコアロジック */}
      <div className="insight-box mb-8 animate-fade-in-delay-1">
        <div className="flex items-start gap-2">
          <span className="estimation-tag mt-0.5">推定ロジック</span>
          <div>
            <span className="font-medium text-kusaki-800">ビジョン合致スコア：</span>
            元データの定性評価を5段階に数値化。excellent=5（草木研の思想と完全合致：森・在来植物の実装）、great=4（方向性一致）、so_so=3（直接合致はないが事業価値あり）、not_good=2（思想との乖離あり）。自社事業はデフォルト3。
          </div>
        </div>
      </div>

      {/* Bubble Chart - 個別案件 */}
      <div className="card mb-6 animate-fade-in-delay-2">
        <div className="card-header">
          <h3 className="card-title">案件別ポジショニング</h3>
          <p className="text-[10px] text-sumi-400 mt-0.5">
            横軸: ビジョン合致度 / 縦軸: 粗利率 / バブルサイズ: 売上額
          </p>
        </div>
        <div className="card-body">
          <div className="h-[450px]">
            <ResponsiveContainer width="100%" height="100%">
              <ScatterChart margin={{ top: 20, right: 30, bottom: 30, left: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e4e1" />
                <XAxis
                  type="number"
                  dataKey="x"
                  domain={[1.5, 5.5]}
                  ticks={[2, 3, 4, 5]}
                  tickFormatter={(v) => {
                    const labels: Record<number, string> = {
                      2: "低い",
                      3: "中程度",
                      4: "高い",
                      5: "非常に高い",
                    };
                    return labels[v] || "";
                  }}
                  tick={{ fontSize: 11, fill: "#8f8b80" }}
                  axisLine={false}
                  tickLine={false}
                >
                  <Label
                    value="← ビジョン合致度 →"
                    position="bottom"
                    offset={10}
                    style={{ fontSize: 11, fill: "#8f8b80" }}
                  />
                </XAxis>
                <YAxis
                  type="number"
                  dataKey="y"
                  domain={[0, 105]}
                  tickFormatter={(v) => `${v}%`}
                  tick={{ fontSize: 11, fill: "#8f8b80" }}
                  axisLine={false}
                  tickLine={false}
                >
                  <Label
                    value="粗利率"
                    angle={-90}
                    position="insideLeft"
                    offset={-5}
                    style={{ fontSize: 11, fill: "#8f8b80" }}
                  />
                </YAxis>
                <ZAxis
                  type="number"
                  dataKey="z"
                  range={[80, 600]}
                />
                <ReferenceLine
                  x={3.5}
                  stroke="#b4c0a0"
                  strokeDasharray="5 5"
                  strokeWidth={1}
                />
                <ReferenceLine
                  y={50}
                  stroke="#b4c0a0"
                  strokeDasharray="5 5"
                  strokeWidth={1}
                />
                <Tooltip content={<CustomTooltip />} />
                <Scatter data={bubbleData}>
                  {bubbleData.map((d, i) => (
                    <Cell
                      key={i}
                      fill={d.color}
                      fillOpacity={0.7}
                      stroke={d.color}
                      strokeWidth={1}
                    />
                  ))}
                </Scatter>
              </ScatterChart>
            </ResponsiveContainer>
          </div>

          {/* 凡例 */}
          <div className="flex flex-wrap gap-4 mt-4 justify-center">
            {Object.entries(CATEGORY_COLORS).map(([cat, color]) => (
              <div key={cat} className="flex items-center gap-1.5">
                <div
                  className="w-3 h-3 rounded-full"
                  style={{ backgroundColor: color }}
                />
                <span className="text-[10px] text-sumi-500">{cat}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 4象限の解釈 */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
        <div className="card px-5 py-4 border-l-4 border-l-kusaki-600">
          <div className="text-xs font-medium text-kusaki-700 mb-1">
            右上：理想領域
          </div>
          <div className="text-sm text-sumi-600 leading-relaxed">
            ビジョン合致度が高く粗利率も高い。温故知新、ダイナック、北こぶし、丹青社がここに位置。
            <span className="font-medium text-sumi-800">この領域の拡大が草木研らしい成長の核。</span>
          </div>
        </div>
        <div className="card px-5 py-4 border-l-4 border-l-kinari-400">
          <div className="text-xs font-medium text-sumi-500 mb-1">
            左上：収益は高いが思想から遠い
          </div>
          <div className="text-sm text-sumi-600 leading-relaxed">
            hakuhodo、matcha frontier。粗利は高いが草木研の思想との距離がある。
            受注基準の言語化により、ブランド価値を守る判断材料に。
          </div>
        </div>
        <div className="card px-5 py-4 border-l-4 border-l-kusaki-300">
          <div className="text-xs font-medium text-sumi-500 mb-1">
            右下：思想に合うが粗利が低い
          </div>
          <div className="text-sm text-sumi-600 leading-relaxed">
            OEM製造の一部（AMAN KYOTO、星のや等）。価値に見合う価格設計と、
            コンサルフィーの上乗せで改善可能。
          </div>
        </div>
        <div className="card px-5 py-4 border-l-4 border-l-sumi-200">
          <div className="text-xs font-medium text-sumi-400 mb-1">
            左下：要検討
          </div>
          <div className="text-sm text-sumi-600 leading-relaxed">
            ビジョン合致度も粗利率も低い案件。この象限の案件は意図的に減らすか、
            条件を見直して右上に移動させる戦略が必要。
          </div>
        </div>
      </div>

      {/* カテゴリ別ポジション */}
      <div className="card">
        <div className="card-header">
          <h3 className="card-title">カテゴリ別の戦略ポジション</h3>
        </div>
        <div className="card-body overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-sumi-100">
                <th className="table-header text-left pb-3">カテゴリ</th>
                <th className="table-header text-right pb-3">売上</th>
                <th className="table-header text-right pb-3">粗利率</th>
                <th className="table-header text-center pb-3">ビジョン平均</th>
                <th className="table-header text-left pb-3">戦略ポジション</th>
              </tr>
            </thead>
            <tbody>
              {catData.map((c) => {
                let position = "";
                if (c.y > 50 && c.x > 3.5) position = "理想：拡大";
                else if (c.y > 50 && c.x <= 3.5) position = "収益源：選別";
                else if (c.y <= 50 && c.x > 3.5) position = "育成：価格改善";
                else position = "検討：条件見直し";

                return (
                  <tr key={c.name} className="border-b border-sumi-50">
                    <td className="table-cell py-3">
                      <div className="flex items-center gap-2">
                        <div
                          className="w-2.5 h-2.5 rounded-full"
                          style={{ backgroundColor: c.color }}
                        />
                        <span className="font-medium">{c.name}</span>
                      </div>
                    </td>
                    <td className="table-cell py-3 text-right">{formatCurrency(c.revenue)}</td>
                    <td className="table-cell py-3 text-right">{c.y.toFixed(1)}%</td>
                    <td className="table-cell py-3 text-center">{c.x.toFixed(1)}</td>
                    <td className="table-cell py-3">
                      <span className={`badge ${
                        position.includes("拡大")
                          ? "badge-excellent"
                          : position.includes("選別")
                          ? "badge-great"
                          : position.includes("改善")
                          ? "badge-so-so"
                          : "badge-not-good"
                      }`}>
                        {position}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
