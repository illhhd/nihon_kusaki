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
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
} from "recharts";
import { consultingMenus, scoringLogic } from "@/data/consulting";
import { formatCurrency, formatPercent } from "@/lib/utils";
import { useState } from "react";

const MENU_COLORS = [
  "#435336",
  "#546841",
  "#6d8354",
  "#8fa176",
  "#a8b892",
  "#b4c0a0",
];

export default function ConsultingPage() {
  const [selectedMenu, setSelectedMenu] = useState<string | null>(null);

  const barData = consultingMenus.map((m, i) => ({
    name: m.label.length > 10 ? m.label.slice(0, 10) + "…" : m.label,
    fullName: m.label,
    売上: m.estimatedRevenue,
    粗利: Math.round(m.estimatedRevenue * m.estimatedMarginRate / 100),
    color: MENU_COLORS[i],
  }));

  const totalConsultingRevenue = consultingMenus.reduce(
    (s, m) => s + m.estimatedRevenue,
    0
  );

  const selected = selectedMenu
    ? consultingMenus.find((m) => m.id === selectedMenu)
    : null;

  const radarData = selected
    ? [
        { subject: "継続性", value: selected.continuityScore, fullMark: 5 },
        { subject: "展開可能性", value: selected.expansionScore, fullMark: 5 },
        { subject: "パッケージ化", value: selected.packageScore, fullMark: 5 },
        {
          subject: "粗利率",
          value: Math.round(selected.estimatedMarginRate / 20),
          fullMark: 5,
        },
        {
          subject: "単価",
          value: Math.min(5, Math.round(selected.avgUnitPrice / 2000000)),
          fullMark: 5,
        },
      ]
    : [];

  const CustomTooltip = ({ active, payload }: any) => {
    if (!active || !payload?.length) return null;
    const d = payload[0].payload;
    return (
      <div className="bg-white border border-sumi-100 rounded-xl px-4 py-3 shadow-lg">
        <div className="text-xs font-medium text-sumi-800 mb-1">
          {d.fullName}
        </div>
        <div className="flex justify-between gap-4 text-xs">
          <span className="text-sumi-400">売上</span>
          <span className="font-medium">{formatCurrency(d.売上)}</span>
        </div>
        <div className="flex justify-between gap-4 text-xs">
          <span className="text-sumi-400">粗利</span>
          <span className="font-medium">{formatCurrency(d.粗利)}</span>
        </div>
      </div>
    );
  };

  // パッケージ化推奨メニュー
  const packageRanking = [...consultingMenus]
    .sort((a, b) => {
      const scoreA = a.packageScore * 2 + a.expansionScore + a.continuityScore;
      const scoreB = b.packageScore * 2 + b.expansionScore + b.continuityScore;
      return scoreB - scoreA;
    })
    .slice(0, 3);

  return (
    <div className="page-container">
      <div className="mb-8 animate-fade-in">
        <h1 className="page-title">コンサルワーク分析</h1>
        <p className="page-subtitle">
          再現可能なソリューション群としてコンサルを整理する
        </p>
      </div>

      {/* パッケージ化推奨 insight */}
      <div className="insight-box mb-8 animate-fade-in-delay-1">
        <span className="font-medium text-kusaki-800">
          パッケージ化推奨メニュー：
        </span>
        {packageRanking.map((m, i) => (
          <span key={m.id}>
            {i > 0 && "、"}
            <span className="font-medium">「{m.label}」</span>
          </span>
        ))}
        。これらは再現性・展開可能性が高く、メニュー化による営業効率向上が見込まれる。
      </div>

      {/* メニュー別売上バーチャート */}
      <div className="card mb-6 animate-fade-in-delay-2">
        <div className="card-header">
          <h3 className="card-title">メニュー別 売上・粗利</h3>
          <p className="text-[10px] text-sumi-400 mt-0.5">
            合計 {formatCurrency(totalConsultingRevenue)}（コンサル＋OEM含む）
          </p>
        </div>
        <div className="card-body">
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={barData}
                margin={{ top: 10, right: 20, left: 0, bottom: 0 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="#e5e4e1"
                  vertical={false}
                />
                <XAxis
                  dataKey="name"
                  tick={{ fontSize: 10, fill: "#504d45" }}
                  axisLine={false}
                  tickLine={false}
                  interval={0}
                  angle={-20}
                  textAnchor="end"
                  height={60}
                />
                <YAxis
                  tickFormatter={(v) => `${Math.round(v / 10000)}万`}
                  tick={{ fontSize: 11, fill: "#8f8b80" }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip content={<CustomTooltip />} cursor={{ fill: "rgba(0,0,0,0.02)" }} />
                <Bar dataKey="売上" radius={[4, 4, 0, 0]} barSize={24} opacity={0.35}>
                  {barData.map((d, i) => (
                    <Cell key={i} fill={d.color} />
                  ))}
                </Bar>
                <Bar dataKey="粗利" radius={[4, 4, 0, 0]} barSize={24}>
                  {barData.map((d, i) => (
                    <Cell key={i} fill={d.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* メニュー詳細テーブル + レーダー */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        {/* テーブル */}
        <div className="lg:col-span-2 card">
          <div className="card-header">
            <h3 className="card-title">
              メニュー評価マトリクス
            </h3>
            <p className="text-[10px] text-sumi-400 mt-0.5 flex items-center gap-1">
              <span className="estimation-tag">推定値含む</span>
              スコアリングロジックは下部に記載
            </p>
          </div>
          <div className="card-body overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-sumi-100">
                  <th className="table-header text-left pb-3">メニュー</th>
                  <th className="table-header text-right pb-3">売上</th>
                  <th className="table-header text-right pb-3">粗利率</th>
                  <th className="table-header text-right pb-3">平均単価</th>
                  <th className="table-header text-center pb-3">継続性</th>
                  <th className="table-header text-center pb-3">展開性</th>
                  <th className="table-header text-center pb-3">型化</th>
                </tr>
              </thead>
              <tbody>
                {consultingMenus.map((m) => (
                  <tr
                    key={m.id}
                    className={`border-b border-sumi-50 cursor-pointer transition-colors ${
                      selectedMenu === m.id
                        ? "bg-kusaki-50/50"
                        : "hover:bg-sumi-50/50"
                    }`}
                    onClick={() =>
                      setSelectedMenu(selectedMenu === m.id ? null : m.id)
                    }
                  >
                    <td className="table-cell py-3">
                      <div className="font-medium text-xs">{m.label}</div>
                      <div className="text-[10px] text-sumi-400 mt-0.5 max-w-[200px] truncate">
                        {m.description}
                      </div>
                    </td>
                    <td className="table-cell py-3 text-right text-xs">
                      {formatCurrency(m.estimatedRevenue)}
                    </td>
                    <td className="table-cell py-3 text-right text-xs">
                      <span
                        className={
                          m.estimatedMarginRate > 80
                            ? "text-kusaki-700 font-medium"
                            : ""
                        }
                      >
                        {formatPercent(m.estimatedMarginRate)}
                      </span>
                    </td>
                    <td className="table-cell py-3 text-right text-xs">
                      {formatCurrency(m.avgUnitPrice)}
                    </td>
                    <td className="table-cell py-3 text-center">
                      <ScoreBar value={m.continuityScore} />
                    </td>
                    <td className="table-cell py-3 text-center">
                      <ScoreBar value={m.expansionScore} />
                    </td>
                    <td className="table-cell py-3 text-center">
                      <ScoreBar value={m.packageScore} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* レーダーチャート */}
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">
              {selected ? selected.label : "メニューを選択"}
            </h3>
          </div>
          <div className="card-body">
            {selected ? (
              <>
                <div className="h-[220px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <RadarChart data={radarData}>
                      <PolarGrid stroke="#e5e4e1" />
                      <PolarAngleAxis
                        dataKey="subject"
                        tick={{ fontSize: 10, fill: "#504d45" }}
                      />
                      <PolarRadiusAxis
                        domain={[0, 5]}
                        tick={false}
                        axisLine={false}
                      />
                      <Radar
                        dataKey="value"
                        stroke="#435336"
                        fill="#435336"
                        fillOpacity={0.15}
                        strokeWidth={2}
                      />
                    </RadarChart>
                  </ResponsiveContainer>
                </div>
                <div className="space-y-2 mt-4">
                  <div className="text-xs text-sumi-600 leading-relaxed">
                    {selected.description}
                  </div>
                  <div className="text-xs text-sumi-500">
                    <span className="font-medium">主要顧客：</span>
                    {selected.exampleClients.join("、")}
                  </div>
                  <div className="text-[10px] text-sumi-400 bg-kinari-100 rounded-lg px-3 py-2">
                    <span className="font-medium">推定根拠：</span>
                    {selected.estimationBasis}
                  </div>
                </div>
              </>
            ) : (
              <div className="h-[220px] flex items-center justify-center text-sm text-sumi-300">
                左のテーブルからメニューを選択
              </div>
            )}
          </div>
        </div>
      </div>

      {/* スコアリングロジック */}
      <div className="card">
        <div className="card-header">
          <h3 className="card-title flex items-center gap-2">
            スコアリングロジック
            <span className="estimation-tag">推定</span>
          </h3>
        </div>
        <div className="card-body">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {(
              Object.entries(scoringLogic) as [
                string,
                Record<number, string>
              ][]
            ).map(([key, values]) => (
              <div key={key}>
                <div className="text-xs font-medium text-sumi-600 mb-2">
                  {key === "continuity"
                    ? "継続性"
                    : key === "expansion"
                    ? "他カテゴリ展開可能性"
                    : "パッケージ化しやすさ"}
                </div>
                <div className="space-y-1">
                  {Object.entries(values)
                    .reverse()
                    .map(([score, desc]) => (
                      <div
                        key={score}
                        className="flex items-start gap-2 text-[11px]"
                      >
                        <span className="font-medium text-kusaki-700 w-4 flex-shrink-0">
                          {score}
                        </span>
                        <span className="text-sumi-500">{desc}</span>
                      </div>
                    ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function ScoreBar({ value }: { value: number }) {
  return (
    <div className="flex items-center gap-0.5 justify-center">
      {[1, 2, 3, 4, 5].map((i) => (
        <div
          key={i}
          className={`w-2 h-2 rounded-full ${
            i <= value ? "bg-kusaki-600" : "bg-sumi-100"
          }`}
        />
      ))}
    </div>
  );
}
