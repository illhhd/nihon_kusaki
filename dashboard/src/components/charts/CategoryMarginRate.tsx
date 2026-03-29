"use client";

import { summarizeByCategory } from "@/data/revenue";
import { formatPercent, CATEGORY_COLORS } from "@/lib/utils";

export default function CategoryMarginRate() {
  const data = summarizeByCategory();

  return (
    <div className="card">
      <div className="card-header">
        <h3 className="card-title">カテゴリ別 粗利率</h3>
      </div>
      <div className="card-body">
        <div className="space-y-4">
          {data.map((c) => (
            <div key={c.category}>
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-xs font-medium text-sumi-600">{c.category}</span>
                <span className="text-sm font-bold text-sumi-800">{formatPercent(c.marginRate)}</span>
              </div>
              <div className="h-2.5 bg-sumi-50 rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-700"
                  style={{
                    width: `${c.marginRate}%`,
                    backgroundColor: CATEGORY_COLORS[c.category],
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
