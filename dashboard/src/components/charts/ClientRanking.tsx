"use client";

import { revenueData } from "@/data/revenue";
import { formatCurrency, formatPercent, CATEGORY_COLORS } from "@/lib/utils";

export default function ClientRanking() {
  const clientData = revenueData
    .filter(
      (d) =>
        d.client !== "通販自社商品" && d.client !== "業務用卸自社商品"
    )
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 10);

  const maxRevenue = clientData[0]?.revenue || 1;

  return (
    <div className="card">
      <div className="card-header">
        <h3 className="card-title">主要顧客ランキング（クライアントワーク＋OEM＋原料卸）</h3>
      </div>
      <div className="card-body">
        <div className="space-y-2">
          {clientData.map((d, i) => (
            <div key={d.id} className="flex items-center gap-3">
              <div className="w-5 text-right text-xs text-sumi-300 font-medium flex-shrink-0">
                {i + 1}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs font-medium text-sumi-700 truncate">
                    {d.client}
                  </span>
                  <span
                    className="text-[9px] px-1.5 py-0.5 rounded-full flex-shrink-0"
                    style={{
                      backgroundColor: CATEGORY_COLORS[d.category] + "18",
                      color: CATEGORY_COLORS[d.category],
                    }}
                  >
                    {d.category}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="flex-1 h-1.5 bg-sumi-50 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${(d.revenue / maxRevenue) * 100}%`,
                        backgroundColor: CATEGORY_COLORS[d.category],
                      }}
                    />
                  </div>
                  <div className="text-xs font-medium text-sumi-600 w-16 text-right flex-shrink-0">
                    {formatCurrency(d.revenue)}
                  </div>
                  <div className="text-[10px] text-sumi-400 w-12 text-right flex-shrink-0">
                    粗利{formatPercent(d.marginRate)}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
