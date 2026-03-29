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
} from "recharts";
import { revenueData, summarizeBySegment } from "@/data/revenue";
import { formatCurrency, formatPercent, SEGMENT_COLORS } from "@/lib/utils";

// 顧客セグメントごとのクロスセル可能性と営業示唆
const segmentInsights: Record<
  string,
  { crossSell: string; salesInvestment: string; continuity: string }
> = {
  "ホテル・リゾート": {
    crossSell:
      "コンサル→OEM製造→原料卸のフルチェーン展開が可能。森づくり→業態開発→自社商品OEMの北こぶし型モデルが最も再現性が高い。",
    salesInvestment:
      "最優先セグメント。ラグジュアリーホテル・リゾートへの営業投資効率が最も高い。",
    continuity: "高い（フェーズ制の長期伴走）",
  },
  "レストラン・バー": {
    crossSell:
      "原料卸→OEM（シグネチャードリンク）→コンサル（業態開発）。ダイナック型の業態プロデュースが高単価化の鍵。",
    salesInvestment:
      "ミシュラン級・高級バーに絞った営業が有効。単価が低い案件は原料卸に集約。",
    continuity: "中程度（メニュー変更時にリピート）",
  },
  "食品・飲料メーカー": {
    crossSell:
      "原料コンサル→原料卸→OEM製造。JT型のR&D支援から始まり、原料供給契約に発展する可能性。",
    salesInvestment:
      "大手は営業コストが高いが、一度入ると継続発注が期待できる。クラフト系メーカーの方が決裁が速い。",
    continuity: "高い（年間契約型に移行可能）",
  },
  "小売・ギフト": {
    crossSell:
      "OEM製造が主。中川政七商店型のPB開発は再現性が高い。季節提案型のRetainer契約への発展余地あり。",
    salesInvestment: "セレクトショップ・百貨店への横展開が有効。",
    continuity: "中程度（シーズン毎のリピート）",
  },
  "展示・文化施設": {
    crossSell:
      "空間コンサル→OEM（香り・ディスプレイ）→ブランドストーリー開発。丹青社・成田空港型の大型案件。",
    salesInvestment: "案件単価は高いが発生頻度が低い。パートナー経由の間接営業が効率的。",
    continuity: "低い（プロジェクト型）",
  },
  "行政・地域": {
    crossSell: "講演→コンサル→森づくり。地域資源活用のマスタープラン策定が高単価化の鍵。",
    salesInvestment:
      "営業コストは低い（登壇依頼ベース）が、予算サイクルに依存。ブランディング効果も考慮。",
    continuity: "低〜中（年度予算型）",
  },
  自社EC: {
    crossSell: "—（自社チャネル）",
    salesInvestment: "マーケティング投資。LTV向上とリピート率改善が優先。",
    continuity: "高い（D2C）",
  },
  業務用卸先: {
    crossSell: "原料卸との統合。自社商品＋原料のセット提案で客単価向上。",
    salesInvestment: "既存顧客へのアップセルが優先。新規開拓は原料卸チームと連携。",
    continuity: "高い（定期発注）",
  },
};

export default function CustomersPage() {
  const segments = summarizeBySegment().sort((a, b) => b.revenue - a.revenue);
  const maxSegRevenue = segments[0]?.revenue || 1;

  const barData = segments
    .filter((s) => s.segment !== "自社EC" && s.segment !== "業務用卸先")
    .map((s) => ({
      name: s.segment,
      売上: s.revenue,
      粗利: s.grossProfit,
      color: SEGMENT_COLORS[s.segment] || "#8fa176",
    }));

  const CustomTooltip = ({ active, payload }: any) => {
    if (!active || !payload?.length) return null;
    const d = payload[0].payload;
    return (
      <div className="bg-white border border-sumi-100 rounded-xl px-4 py-3 shadow-lg">
        <div className="text-xs font-medium text-sumi-800 mb-1">{d.name}</div>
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

  return (
    <div className="page-container">
      <div className="mb-8 animate-fade-in">
        <h1 className="page-title">顧客セグメント分析</h1>
        <p className="page-subtitle">
          顧客属性ごとの売上構造とクロスセル機会を把握する
        </p>
      </div>

      {/* インサイト */}
      <div className="insight-box mb-8 animate-fade-in-delay-1">
        <span className="font-medium text-kusaki-800">注目ポイント：</span>
        ホテル・リゾートセグメントはコンサル→OEM→原料卸のフルチェーン展開が可能な最優先セグメント。
        クライアントワーク（自社EC・卸以外）の中では、このセグメントが最も高い粗利率と展開余地を持つ。
      </div>

      {/* セグメント別バーチャート */}
      <div className="card mb-6 animate-fade-in-delay-2">
        <div className="card-header">
          <h3 className="card-title">セグメント別 売上・粗利（クライアントワーク）</h3>
        </div>
        <div className="card-body">
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={barData}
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
                  tick={{ fontSize: 11, fill: "#504d45" }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip content={<CustomTooltip />} cursor={{ fill: "rgba(0,0,0,0.02)" }} />
                <Bar dataKey="売上" radius={[0, 4, 4, 0]} barSize={12} opacity={0.35}>
                  {barData.map((d, i) => (
                    <Cell key={i} fill={d.color} />
                  ))}
                </Bar>
                <Bar dataKey="粗利" radius={[0, 4, 4, 0]} barSize={12}>
                  {barData.map((d, i) => (
                    <Cell key={i} fill={d.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* セグメント詳細テーブル */}
      <div className="card mb-6">
        <div className="card-header">
          <h3 className="card-title">セグメント別 詳細</h3>
        </div>
        <div className="card-body overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-sumi-100">
                <th className="table-header text-left pb-3">セグメント</th>
                <th className="table-header text-right pb-3">売上</th>
                <th className="table-header text-right pb-3">粗利</th>
                <th className="table-header text-right pb-3">粗利率</th>
                <th className="table-header text-right pb-3">顧客数</th>
                <th className="table-header text-right pb-3">平均単価</th>
                <th className="table-header text-center pb-3">継続性</th>
              </tr>
            </thead>
            <tbody>
              {segments.map((s) => {
                const insight = segmentInsights[s.segment];
                const avgPrice = s.itemCount > 0 ? s.revenue / s.itemCount : 0;
                return (
                  <tr key={s.segment} className="border-b border-sumi-50">
                    <td className="table-cell py-3">
                      <div className="flex items-center gap-2">
                        <div
                          className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                          style={{
                            backgroundColor:
                              SEGMENT_COLORS[s.segment] || "#8fa176",
                          }}
                        />
                        <span className="font-medium text-xs">{s.segment}</span>
                      </div>
                    </td>
                    <td className="table-cell py-3 text-right text-xs">
                      {formatCurrency(s.revenue)}
                    </td>
                    <td className="table-cell py-3 text-right text-xs">
                      {formatCurrency(s.grossProfit)}
                    </td>
                    <td className="table-cell py-3 text-right text-xs">
                      <span
                        className={
                          s.marginRate > 70
                            ? "text-kusaki-700 font-medium"
                            : ""
                        }
                      >
                        {formatPercent(s.marginRate)}
                      </span>
                    </td>
                    <td className="table-cell py-3 text-right text-xs">
                      {s.clientCount}
                    </td>
                    <td className="table-cell py-3 text-right text-xs">
                      {formatCurrency(avgPrice)}
                    </td>
                    <td className="table-cell py-3 text-center text-[10px] text-sumi-500">
                      {insight?.continuity || "—"}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* クロスセル・営業示唆カード */}
      <div className="mb-4">
        <h2 className="section-title mb-4">セグメント別 クロスセル・営業示唆</h2>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {segments
          .filter((s) => s.segment !== "自社EC" && s.segment !== "業務用卸先")
          .map((s) => {
            const insight = segmentInsights[s.segment];
            if (!insight) return null;
            return (
              <div key={s.segment} className="card px-5 py-4">
                <div className="flex items-center gap-2 mb-3">
                  <div
                    className="w-3 h-3 rounded-full"
                    style={{
                      backgroundColor:
                        SEGMENT_COLORS[s.segment] || "#8fa176",
                    }}
                  />
                  <span className="text-sm font-medium text-sumi-800">
                    {s.segment}
                  </span>
                  <span className="text-[10px] text-sumi-400 ml-auto">
                    {formatCurrency(s.revenue)}
                  </span>
                </div>
                <div className="space-y-2">
                  <div>
                    <div className="text-[10px] font-medium text-kusaki-700 mb-0.5">
                      クロスセル機会
                    </div>
                    <div className="text-xs text-sumi-600 leading-relaxed">
                      {insight.crossSell}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] font-medium text-sumi-500 mb-0.5">
                      営業投資判断
                    </div>
                    <div className="text-xs text-sumi-500 leading-relaxed">
                      {insight.salesInvestment}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
      </div>
    </div>
  );
}
