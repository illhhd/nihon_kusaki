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
import { summarizeByCategory } from "@/data/revenue";
import { formatCurrency, CATEGORY_COLORS_CHART } from "@/lib/utils";

export default function MarginBar() {
  const data = summarizeByCategory().map((c) => ({
    name: c.category,
    売上: c.revenue,
    粗利: c.grossProfit,
    原価: c.cost,
    marginRate: c.marginRate,
    color: CATEGORY_COLORS_CHART[c.category],
  }));

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (!active || !payload?.length) return null;
    const d = data.find((x) => x.name === label);
    return (
      <div className="bg-white border border-sumi-100 rounded-xl px-4 py-3 shadow-lg">
        <div className="text-xs font-medium text-sumi-500 mb-1">{label}</div>
        <div className="space-y-0.5">
          <div className="flex justify-between gap-6 text-xs">
            <span className="text-sumi-400">売上</span>
            <span className="font-medium text-sumi-700">{formatCurrency(d?.売上 || 0)}</span>
          </div>
          <div className="flex justify-between gap-6 text-xs">
            <span className="text-sumi-400">粗利</span>
            <span className="font-medium text-kusaki-700">{formatCurrency(d?.粗利 || 0)}</span>
          </div>
          <div className="flex justify-between gap-6 text-xs">
            <span className="text-sumi-400">粗利率</span>
            <span className="font-medium text-sumi-700">{d?.marginRate.toFixed(1)}%</span>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="card">
      <div className="card-header">
        <h3 className="card-title">カテゴリ別 売上 / 粗利比較</h3>
      </div>
      <div className="card-body">
        <div className="h-[260px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={data}
              layout="vertical"
              margin={{ top: 0, right: 20, left: 0, bottom: 0 }}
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
                width={100}
                tick={{ fontSize: 11, fill: "#504d45" }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip content={<CustomTooltip />} cursor={{ fill: "rgba(0,0,0,0.02)" }} />
              <Bar dataKey="売上" radius={[0, 4, 4, 0]} barSize={14}>
                {data.map((d, i) => (
                  <Cell key={i} fill={d.color} opacity={0.35} />
                ))}
              </Bar>
              <Bar dataKey="粗利" radius={[0, 4, 4, 0]} barSize={14}>
                {data.map((d, i) => (
                  <Cell key={i} fill={d.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="flex items-center gap-4 mt-3 ml-[100px]">
          <div className="flex items-center gap-1.5">
            <div className="w-3 h-2 rounded-sm bg-kusaki-700 opacity-35" />
            <span className="text-[10px] text-sumi-400">売上</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-3 h-2 rounded-sm bg-kusaki-700" />
            <span className="text-[10px] text-sumi-400">粗利</span>
          </div>
        </div>
      </div>
    </div>
  );
}
