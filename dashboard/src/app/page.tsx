"use client";

import KPICard from "@/components/KPICard";
import CategoryDonut from "@/components/charts/CategoryDonut";
import MarginBar from "@/components/charts/MarginBar";
import ClientRanking from "@/components/charts/ClientRanking";
import CategoryMarginRate from "@/components/charts/CategoryMarginRate";
import {
  totalRevenue,
  totalGrossProfit,
  totalMarginRate,
  summarizeByCategory,
  revenueData,
} from "@/data/revenue";
import { formatCurrency, formatPercent } from "@/lib/utils";

export default function HomePage() {
  const cats = summarizeByCategory();
  const consulting = cats.find((c) => c.category === "コンサルワーク")!;
  const excellentItems = revenueData.filter((d) => d.visionFit === "excellent");
  const excellentRevenue = excellentItems.reduce((s, i) => s + i.revenue, 0);

  return (
    <div className="page-container">
      {/* Header */}
      <div className="mb-8 animate-fade-in">
        <h1 className="page-title">経営ダッシュボード</h1>
        <p className="page-subtitle">
          2025年度 事業全体の現在地を俯瞰する
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8 animate-fade-in-delay-1">
        <KPICard
          label="総売上"
          value={formatCurrency(totalRevenue)}
          sub="2025年度 通期"
          accent
        />
        <KPICard
          label="総粗利"
          value={formatCurrency(totalGrossProfit)}
          sub="原価控除後"
        />
        <KPICard
          label="粗利率"
          value={formatPercent(totalMarginRate)}
          sub="全事業平均"
        />
        <KPICard
          label="ビジョン合致売上"
          value={formatPercent((excellentRevenue / totalRevenue) * 100)}
          sub={`excellent案件 ${formatCurrency(excellentRevenue)}`}
        />
      </div>

      {/* Main insight */}
      <div className="insight-box mb-8 animate-fade-in-delay-2">
        <span className="font-medium text-kusaki-800">要点：</span>
        売上の{((cats.find((c) => c.category === "自社製品販売")!.revenue / totalRevenue) * 100).toFixed(0)}
        %を自社製品が占めるが、粗利貢献ではコンサルワーク（粗利率{formatPercent(consulting.marginRate)}）が突出。
        高粗利かつビジョン合致度の高い領域の拡大が成長の鍵。
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8 animate-fade-in-delay-3">
        <CategoryDonut dataKey="revenue" title="売上構成" />
        <CategoryDonut dataKey="grossProfit" title="粗利構成" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <MarginBar />
        <CategoryMarginRate />
      </div>

      {/* Client Ranking */}
      <div className="mb-8">
        <ClientRanking />
      </div>

      {/* Category Detail Table */}
      <div className="card">
        <div className="card-header">
          <h3 className="card-title">カテゴリ別サマリー</h3>
        </div>
        <div className="card-body overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-sumi-100">
                <th className="table-header text-left pb-3">カテゴリ</th>
                <th className="table-header text-right pb-3">売上</th>
                <th className="table-header text-right pb-3">原価</th>
                <th className="table-header text-right pb-3">粗利</th>
                <th className="table-header text-right pb-3">粗利率</th>
                <th className="table-header text-right pb-3">構成比</th>
                <th className="table-header text-right pb-3">ビジョン平均</th>
              </tr>
            </thead>
            <tbody>
              {cats.map((c) => (
                <tr key={c.category} className="border-b border-sumi-50">
                  <td className="table-cell py-3 font-medium">{c.category}</td>
                  <td className="table-cell py-3 text-right">{formatCurrency(c.revenue)}</td>
                  <td className="table-cell py-3 text-right text-sumi-400">{formatCurrency(c.cost)}</td>
                  <td className="table-cell py-3 text-right font-medium">{formatCurrency(c.grossProfit)}</td>
                  <td className="table-cell py-3 text-right">
                    <span className={c.marginRate > 70 ? "text-kusaki-700 font-medium" : ""}>
                      {formatPercent(c.marginRate)}
                    </span>
                  </td>
                  <td className="table-cell py-3 text-right text-sumi-400">
                    {((c.revenue / totalRevenue) * 100).toFixed(1)}%
                  </td>
                  <td className="table-cell py-3 text-right">
                    <span className="text-xs">
                      {c.avgVisionScore.toFixed(1)} / 5.0
                    </span>
                  </td>
                </tr>
              ))}
              <tr className="font-medium">
                <td className="table-cell py-3">合計</td>
                <td className="table-cell py-3 text-right">{formatCurrency(totalRevenue)}</td>
                <td className="table-cell py-3 text-right text-sumi-400">{formatCurrency(totalRevenue - totalGrossProfit)}</td>
                <td className="table-cell py-3 text-right">{formatCurrency(totalGrossProfit)}</td>
                <td className="table-cell py-3 text-right">{formatPercent(totalMarginRate)}</td>
                <td className="table-cell py-3 text-right">100%</td>
                <td className="table-cell py-3 text-right">—</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
