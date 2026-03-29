"use client";

import { generateReport } from "@/lib/report";
import { totalRevenue, totalGrossProfit, totalMarginRate, summarizeByCategory } from "@/data/revenue";
import { formatCurrency, formatPercent } from "@/lib/utils";
import { useState } from "react";

export default function ReportPage() {
  const report = generateReport();
  const [copied, setCopied] = useState(false);

  const fullText = `
日本草木研究所 2025年度 エグゼクティブサマリー
${"=".repeat(50)}

【サマリー】
${report.summary}

【現在地】
${report.currentState.map((s, i) => `${i + 1}. ${s}`).join("\n")}

【課題】
${report.challenges.map((s, i) => `${i + 1}. ${s}`).join("\n")}

【伸びしろ】
${report.opportunities.map((s, i) => `${i + 1}. ${s}`).join("\n")}

【次の打ち手】
${report.nextActions.map((s, i) => `${i + 1}. ${s}`).join("\n")}
  `.trim();

  const handleCopy = () => {
    navigator.clipboard.writeText(fullText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const cats = summarizeByCategory();

  return (
    <div className="page-container">
      <div className="mb-8 animate-fade-in">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="page-title">エグゼクティブレポート</h1>
            <p className="page-subtitle">
              経営会議・投資家説明にそのまま使えるサマリー
            </p>
          </div>
          <button
            onClick={handleCopy}
            className="px-4 py-2 text-xs font-medium text-kusaki-700 bg-kusaki-50 border border-kusaki-200 rounded-xl hover:bg-kusaki-100 transition-colors"
          >
            {copied ? "コピー完了" : "テキストをコピー"}
          </button>
        </div>
      </div>

      {/* サマリー */}
      <div className="card mb-8 animate-fade-in-delay-1">
        <div className="px-8 py-8">
          <div className="text-[10px] tracking-widest text-sumi-400 uppercase mb-4">
            Executive Summary
          </div>
          <div
            className="text-base text-sumi-700 leading-[1.9] tracking-wide"
            style={{ fontFamily: '"Noto Serif JP", serif' }}
          >
            {report.summary}
          </div>
        </div>
      </div>

      {/* KPI帯 */}
      <div className="grid grid-cols-4 gap-4 mb-8 animate-fade-in-delay-2">
        <div className="text-center">
          <div className="text-[10px] text-sumi-400 tracking-widest uppercase">総売上</div>
          <div className="text-xl font-bold text-sumi-900 mt-0.5" style={{ fontFamily: '"Noto Serif JP", serif' }}>{formatCurrency(totalRevenue)}</div>
        </div>
        <div className="text-center">
          <div className="text-[10px] text-sumi-400 tracking-widest uppercase">総粗利</div>
          <div className="text-xl font-bold text-sumi-900 mt-0.5" style={{ fontFamily: '"Noto Serif JP", serif' }}>{formatCurrency(totalGrossProfit)}</div>
        </div>
        <div className="text-center">
          <div className="text-[10px] text-sumi-400 tracking-widest uppercase">粗利率</div>
          <div className="text-xl font-bold text-sumi-900 mt-0.5" style={{ fontFamily: '"Noto Serif JP", serif' }}>{formatPercent(totalMarginRate)}</div>
        </div>
        <div className="text-center">
          <div className="text-[10px] text-sumi-400 tracking-widest uppercase">事業カテゴリ</div>
          <div className="text-xl font-bold text-sumi-900 mt-0.5" style={{ fontFamily: '"Noto Serif JP", serif' }}>4</div>
        </div>
      </div>

      {/* 4セクション */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* 現在地 */}
        <ReportSection
          number="01"
          title="現在地"
          subtitle="Where We Are"
          items={report.currentState}
          accentColor="border-l-kusaki-600"
        />

        {/* 課題 */}
        <ReportSection
          number="02"
          title="課題"
          subtitle="Challenges"
          items={report.challenges}
          accentColor="border-l-sumi-400"
        />

        {/* 伸びしろ */}
        <ReportSection
          number="03"
          title="伸びしろ"
          subtitle="Opportunities"
          items={report.opportunities}
          accentColor="border-l-kusaki-400"
        />

        {/* 次の打ち手 */}
        <ReportSection
          number="04"
          title="次の打ち手"
          subtitle="Next Actions"
          items={report.nextActions}
          accentColor="border-l-kinari-400"
        />
      </div>

      {/* カテゴリ別ワンライン */}
      <div className="card mb-8">
        <div className="px-8 py-6">
          <div className="text-[10px] tracking-widest text-sumi-400 uppercase mb-4">
            Category Snapshot
          </div>
          <div className="space-y-4">
            {cats.map((c) => {
              let insight = "";
              switch (c.category) {
                case "コンサルワーク":
                  insight =
                    "最高粗利率。代表稼働依存の解消とメニュー型化が成長の鍵。";
                  break;
                case "OEM製造":
                  insight =
                    "成田空港型の大型案件再現がテーマ。コンサル→OEMの導線強化。";
                  break;
                case "自社製品販売":
                  insight =
                    "売上規模は最大だが卸の粗利率改善が急務。EC比率の向上も選択肢。";
                  break;
                case "原料卸":
                  insight =
                    "需要超過だが供給制約。産地開発が成長のボトルネック。";
                  break;
              }
              return (
                <div key={c.category} className="flex items-start gap-4">
                  <div className="w-[120px] flex-shrink-0">
                    <div className="text-xs font-medium text-sumi-700">{c.category}</div>
                    <div className="text-[10px] text-sumi-400">
                      {formatCurrency(c.revenue)} / 粗利{formatPercent(c.marginRate)}
                    </div>
                  </div>
                  <div className="text-xs text-sumi-600 leading-relaxed">{insight}</div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* 追加データの提案 */}
      <div className="card">
        <div className="px-8 py-6">
          <div className="text-[10px] tracking-widest text-sumi-400 uppercase mb-4">
            精度向上のために必要な追加データ
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <DataNeedCard
              title="月次売上データ"
              description="現在は年間集計のみ。月次推移があれば季節性の分析とキャッシュフロー予測が可能。"
            />
            <DataNeedCard
              title="商品別売上明細"
              description="自社製品の商品単位の売上・粗利。SKU別の採算性分析と商品戦略策定に必須。"
            />
            <DataNeedCard
              title="顧客別の取引履歴"
              description="いつ・何を・いくらで取引したかの時系列データ。LTVとリピート率の算出に必要。"
            />
            <DataNeedCard
              title="営業パイプライン"
              description="商談中の案件リスト。売上予測と営業リソース配分の最適化に活用。"
            />
            <DataNeedCard
              title="原料の供給キャパシティ"
              description="産地別・原料別の最大供給量。供給制約の定量的な把握と投資判断に必要。"
            />
            <DataNeedCard
              title="代表の稼働配分"
              description="コンサル案件ごとの稼働時間。時間単価の算出とスケーラビリティ分析に活用。"
            />
          </div>
        </div>
      </div>
    </div>
  );
}

function ReportSection({
  number,
  title,
  subtitle,
  items,
  accentColor,
}: {
  number: string;
  title: string;
  subtitle: string;
  items: string[];
  accentColor: string;
}) {
  return (
    <div className={`card border-l-4 ${accentColor}`}>
      <div className="px-6 py-5">
        <div className="flex items-baseline gap-3 mb-4">
          <span className="text-2xl font-light text-sumi-200" style={{ fontFamily: '"Noto Serif JP", serif' }}>
            {number}
          </span>
          <div>
            <div className="text-sm font-semibold text-sumi-800" style={{ fontFamily: '"Noto Serif JP", serif' }}>
              {title}
            </div>
            <div className="text-[10px] text-sumi-400 tracking-wider uppercase">{subtitle}</div>
          </div>
        </div>
        <div className="space-y-3">
          {items.map((item, i) => (
            <div key={i} className="text-xs text-sumi-600 leading-[1.8] pl-0">
              {item}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function DataNeedCard({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="border border-sumi-100 rounded-xl px-4 py-3">
      <div className="text-xs font-medium text-sumi-700 mb-1">{title}</div>
      <div className="text-[10px] text-sumi-500 leading-relaxed">{description}</div>
    </div>
  );
}
