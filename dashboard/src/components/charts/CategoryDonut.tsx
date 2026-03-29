"use client";

import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
import { summarizeByCategory } from "@/data/revenue";
import { formatCurrency, CATEGORY_COLORS_CHART } from "@/lib/utils";

interface Props {
  dataKey: "revenue" | "grossProfit";
  title: string;
}

export default function CategoryDonut({ dataKey, title }: Props) {
  const data = summarizeByCategory().map((c) => ({
    name: c.category,
    value: c[dataKey],
    color: CATEGORY_COLORS_CHART[c.category],
  }));

  const total = data.reduce((s, d) => s + d.value, 0);

  const CustomTooltip = ({ active, payload }: any) => {
    if (!active || !payload?.[0]) return null;
    const d = payload[0].payload;
    return (
      <div className="bg-white border border-sumi-100 rounded-xl px-4 py-3 shadow-lg">
        <div className="text-xs font-medium text-sumi-500">{d.name}</div>
        <div className="text-base font-bold text-sumi-800 mt-0.5">
          {formatCurrency(d.value)}
        </div>
        <div className="text-xs text-sumi-400">
          {((d.value / total) * 100).toFixed(1)}%
        </div>
      </div>
    );
  };

  return (
    <div className="card">
      <div className="card-header">
        <h3 className="card-title">{title}</h3>
      </div>
      <div className="card-body">
        <div className="flex items-center gap-6">
          <div className="w-[180px] h-[180px] flex-shrink-0">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data}
                  cx="50%"
                  cy="50%"
                  innerRadius={52}
                  outerRadius={82}
                  paddingAngle={2}
                  dataKey="value"
                  stroke="none"
                >
                  {data.map((d, i) => (
                    <Cell key={i} fill={d.color} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex-1 space-y-2.5">
            {data.map((d) => (
              <div key={d.name} className="flex items-center gap-3">
                <div
                  className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                  style={{ backgroundColor: d.color }}
                />
                <div className="flex-1 min-w-0">
                  <div className="text-xs text-sumi-500">{d.name}</div>
                </div>
                <div className="text-xs font-medium text-sumi-700 text-right">
                  {formatCurrency(d.value)}
                </div>
                <div className="text-[10px] text-sumi-400 w-10 text-right">
                  {((d.value / total) * 100).toFixed(0)}%
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
