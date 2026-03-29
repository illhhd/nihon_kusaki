"use client";

import {
  l0Foundation,
  l1Assets,
  l2Solutions,
  l3Needs,
  l4Challenges,
  keyNodes,
} from "@/data/structure";
import { summarizeByCategory } from "@/data/revenue";
import { formatCurrency } from "@/lib/utils";

const layerColors = {
  L0: { bg: "bg-sumi-50", border: "border-sumi-200", text: "text-sumi-600", accent: "#3b3934" },
  L1: { bg: "bg-kusaki-50", border: "border-kusaki-200", text: "text-kusaki-800", accent: "#435336" },
  L2: { bg: "bg-kusaki-100", border: "border-kusaki-300", text: "text-kusaki-900", accent: "#435336" },
  L3: { bg: "bg-kinari-100", border: "border-kinari-300", text: "text-sumi-700", accent: "#8f8b80" },
  L4: { bg: "bg-kinari-200", border: "border-kinari-400", text: "text-sumi-800", accent: "#504d45" },
};

const layerLabels = {
  L0: { title: "L0 — Foundation", subtitle: "日本の自然資本" },
  L1: { title: "L1 — Assets", subtitle: "草木研の保有アセット" },
  L2: { title: "L2 — Solutions", subtitle: "ソリューション体系" },
  L3: { title: "L3 — Manifest Needs", subtitle: "顧客の顕在ニーズ" },
  L4: { title: "L4 — Essential Challenges", subtitle: "本質的な課題" },
};

const revenueMapping = {
  L2: {
    l2_supply: { category: "原料卸", label: "原料卸" },
    l2_codev: { category: "OEM製造", label: "OEM製造" },
    l2_exp: { category: "コンサルワーク", label: "コンサルワーク" },
    l2_story: { category: "コンサルワーク", label: "コンサルワーク" },
    l2_retainer: { category: "自社製品販売", label: "自社製品販売" },
  },
};

export default function StructurePage() {
  const cats = summarizeByCategory();
  const catMap = Object.fromEntries(cats.map((c) => [c.category, c]));

  return (
    <div className="page-container">
      <div className="mb-8 animate-fade-in">
        <h1 className="page-title">事業構造図</h1>
        <p className="page-subtitle">
          「草木研は何をしている会社か」を5分で理解するための構造マップ
        </p>
      </div>

      {/* バリューチェーン概念図 */}
      <div className="card mb-8 animate-fade-in-delay-1">
        <div className="card-header">
          <h3 className="card-title">バリューチェーン概要</h3>
        </div>
        <div className="card-body">
          <div className="flex items-center justify-center gap-2 flex-wrap text-center py-4">
            <ValueChainStep
              label="日本の自然資本"
              sub="森・在来植物・四季"
              color="bg-sumi-100"
            />
            <Arrow />
            <ValueChainStep
              label="アセット化"
              sub="探索・DB・R&D・実績"
              color="bg-kusaki-100"
            />
            <Arrow />
            <ValueChainStep
              label="ソリューション"
              sub="Supply / Co-Dev / Experience"
              color="bg-kusaki-200"
            />
            <Arrow />
            <ValueChainStep
              label="顧客価値"
              sub="差別化・粗利向上・PR"
              color="bg-kinari-200"
            />
            <Arrow />
            <ValueChainStep
              label="収益"
              sub={formatCurrency(cats.reduce((s, c) => s + c.revenue, 0))}
              color="bg-kusaki-50"
              accent
            />
          </div>
        </div>
      </div>

      {/* 5層構造 */}
      <div className="space-y-6 animate-fade-in-delay-2">
        {/* L0 */}
        <LayerSection
          layer="L0"
          nodes={l0Foundation}
        />

        {/* 矢印 */}
        <div className="flex justify-center">
          <div className="flex flex-col items-center text-sumi-300">
            <svg width="24" height="32" viewBox="0 0 24 32" fill="none">
              <path d="M12 0v28M4 22l8 8 8-8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <span className="text-[10px] text-sumi-400 mt-1">蓄積・体系化</span>
          </div>
        </div>

        {/* L1 */}
        <LayerSection layer="L1" nodes={l1Assets} />

        <div className="flex justify-center">
          <div className="flex flex-col items-center text-kusaki-400">
            <svg width="24" height="32" viewBox="0 0 24 32" fill="none">
              <path d="M12 0v28M4 22l8 8 8-8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <span className="text-[10px] text-kusaki-500 mt-1">ソリューション化</span>
          </div>
        </div>

        {/* L2 with revenue */}
        <div className={`rounded-2xl border ${layerColors.L2.border} ${layerColors.L2.bg} p-6`}>
          <div className="flex items-baseline gap-3 mb-4">
            <h3 className="text-sm font-semibold" style={{ color: layerColors.L2.accent, fontFamily: '"Noto Serif JP", serif' }}>
              {layerLabels.L2.title}
            </h3>
            <span className="text-[10px] text-sumi-400">{layerLabels.L2.subtitle}</span>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
            {l2Solutions.map((node) => {
              const mapping = (revenueMapping.L2 as any)[node.id];
              const cat = mapping ? catMap[mapping.category] : null;
              return (
                <div key={node.id} className="bg-white rounded-xl border border-kusaki-200 px-4 py-3 shadow-sm">
                  <div className="text-xs font-semibold text-kusaki-800 mb-0.5">{node.label}</div>
                  <div className="text-[10px] text-sumi-400 mb-2 leading-relaxed">{node.description}</div>
                  {cat && (
                    <div className="text-[10px] text-kusaki-600 border-t border-kusaki-100 pt-1.5 mt-1.5">
                      → {mapping.label}: {formatCurrency(cat.revenue)}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <div className="flex justify-center">
          <div className="flex flex-col items-center text-kinari-400">
            <svg width="24" height="32" viewBox="0 0 24 32" fill="none">
              <path d="M12 0v28M4 22l8 8 8-8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <span className="text-[10px] text-sumi-400 mt-1">価値変換</span>
          </div>
        </div>

        {/* L3 */}
        <LayerSection layer="L3" nodes={l3Needs} />

        <div className="flex justify-center">
          <div className="flex flex-col items-center text-sumi-300">
            <svg width="24" height="32" viewBox="0 0 24 32" fill="none">
              <path d="M12 0v28M4 22l8 8 8-8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <span className="text-[10px] text-sumi-400 mt-1">本質的課題の解決</span>
          </div>
        </div>

        {/* L4 */}
        <LayerSection layer="L4" nodes={l4Challenges} />
      </div>

      {/* 構造上の要所 */}
      <div className="mt-10">
        <h2 className="section-title mb-4">構造上の要所（ハブノード）</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {keyNodes.map((kn) => (
            <div key={kn.id} className="card px-5 py-4 border-l-4 border-l-kusaki-500">
              <div className="text-sm font-medium text-kusaki-800 mb-1">{kn.label}</div>
              <div className="text-xs text-sumi-600 leading-relaxed">{kn.insight}</div>
            </div>
          ))}
        </div>
      </div>

      {/* 収益カテゴリとの接続 */}
      <div className="mt-10">
        <h2 className="section-title mb-4">ソリューション → 収益カテゴリ接続</h2>
        <div className="card">
          <div className="card-body overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-sumi-100">
                  <th className="table-header text-left pb-3">ソリューション</th>
                  <th className="table-header text-left pb-3">接続する収益カテゴリ</th>
                  <th className="table-header text-right pb-3">売上</th>
                  <th className="table-header text-right pb-3">粗利率</th>
                  <th className="table-header text-left pb-3">概要</th>
                </tr>
              </thead>
              <tbody>
                {l2Solutions.map((sol) => {
                  const mapping = (revenueMapping.L2 as any)[sol.id];
                  const cat = mapping ? catMap[mapping.category] : null;
                  return (
                    <tr key={sol.id} className="border-b border-sumi-50">
                      <td className="table-cell py-3 font-medium text-xs">{sol.label}</td>
                      <td className="table-cell py-3 text-xs text-sumi-500">{mapping?.label || "—"}</td>
                      <td className="table-cell py-3 text-right text-xs">{cat ? formatCurrency(cat.revenue) : "—"}</td>
                      <td className="table-cell py-3 text-right text-xs">{cat ? `${cat.marginRate.toFixed(1)}%` : "—"}</td>
                      <td className="table-cell py-3 text-[10px] text-sumi-400">{sol.description}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

function LayerSection({
  layer,
  nodes,
}: {
  layer: "L0" | "L1" | "L2" | "L3" | "L4";
  nodes: { id: string; label: string; description?: string }[];
}) {
  const colors = layerColors[layer];
  const labels = layerLabels[layer];

  return (
    <div className={`rounded-2xl border ${colors.border} ${colors.bg} p-6`}>
      <div className="flex items-baseline gap-3 mb-4">
        <h3
          className="text-sm font-semibold"
          style={{ color: colors.accent, fontFamily: '"Noto Serif JP", serif' }}
        >
          {labels.title}
        </h3>
        <span className="text-[10px] text-sumi-400">{labels.subtitle}</span>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
        {nodes.map((node) => (
          <div
            key={node.id}
            className="bg-white rounded-xl border border-sumi-100/60 px-4 py-3 shadow-sm"
          >
            <div className={`text-xs font-semibold ${colors.text} mb-0.5`}>{node.label}</div>
            {node.description && (
              <div className="text-[10px] text-sumi-400 leading-relaxed">{node.description}</div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

function ValueChainStep({
  label,
  sub,
  color,
  accent,
}: {
  label: string;
  sub: string;
  color: string;
  accent?: boolean;
}) {
  return (
    <div
      className={`${color} rounded-xl px-5 py-3 min-w-[140px] ${
        accent ? "ring-2 ring-kusaki-300" : ""
      }`}
    >
      <div className="text-xs font-semibold text-sumi-800">{label}</div>
      <div className="text-[10px] text-sumi-500 mt-0.5">{sub}</div>
    </div>
  );
}

function Arrow() {
  return (
    <svg width="28" height="16" viewBox="0 0 28 16" fill="none" className="flex-shrink-0 text-sumi-300 hidden sm:block">
      <path d="M0 8h24M18 2l6 6-6 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
