// =============================================================================
// エグゼクティブレポート自動生成
// =============================================================================

import {
  revenueData,
  summarizeByCategory,
  totalRevenue,
  totalGrossProfit,
  totalMarginRate,
} from "@/data/revenue";
import { consultingMenus } from "@/data/consulting";

export interface ExecutiveReport {
  currentState: string[];
  challenges: string[];
  opportunities: string[];
  nextActions: string[];
  summary: string;
}

export function generateReport(): ExecutiveReport {
  const cats = summarizeByCategory();
  const consulting = cats.find((c) => c.category === "コンサルワーク")!;
  const oem = cats.find((c) => c.category === "OEM製造")!;
  const ownProducts = cats.find((c) => c.category === "自社製品販売")!;
  const materials = cats.find((c) => c.category === "原料卸")!;

  const topClient = [...revenueData]
    .filter((d) => d.category !== "自社製品販売")
    .sort((a, b) => b.revenue - a.revenue)[0];

  const highMarginItems = revenueData
    .filter((d) => d.marginRate > 80 && d.revenue > 1000000)
    .sort((a, b) => b.grossProfit - a.grossProfit);

  const excellentVision = revenueData.filter(
    (d) => d.visionFit === "excellent"
  );
  const excellentRevenue = excellentVision.reduce(
    (s, i) => s + i.revenue,
    0
  );

  const currentState: string[] = [
    `2025年度の売上は${Math.round(totalRevenue / 10000).toLocaleString()}万円、粗利は${Math.round(totalGrossProfit / 10000).toLocaleString()}万円（粗利率${totalMarginRate.toFixed(1)}%）。`,
    `売上構成は自社製品販売が${((ownProducts.revenue / totalRevenue) * 100).toFixed(0)}%と最大で、コンサルワーク${((consulting.revenue / totalRevenue) * 100).toFixed(0)}%、OEM製造${((oem.revenue / totalRevenue) * 100).toFixed(0)}%、原料卸${((materials.revenue / totalRevenue) * 100).toFixed(0)}%が続く。`,
    `粗利貢献では、コンサルワークが粗利率${consulting.marginRate.toFixed(0)}%と突出して高く、粗利額でも${Math.round(consulting.grossProfit / 10000).toLocaleString()}万円を創出。自社製品販売は売上規模は大きいが粗利率は${ownProducts.marginRate.toFixed(0)}%にとどまる。`,
    `ビジョン合致度「excellent」の案件は売上全体の${((excellentRevenue / totalRevenue) * 100).toFixed(0)}%を占め、思想と経済性の両立が一定程度できている。`,
  ];

  const challenges: string[] = [
    `自社製品販売の卸チャネル（粗利率${Math.round(revenueData.find((d) => d.id === "s02")!.marginRate)}%）は売上規模に対して利益貢献が限定的。EC（粗利率${Math.round(revenueData.find((d) => d.id === "s01")!.marginRate)}%）との粗利率差が大きく、チャネルミックスの最適化が必要。`,
    `コンサルワークは粗利率が極めて高いが、代表の稼働に依存する構造。スケーラビリティに課題がある。`,
    `原料卸は供給面がボトルネックであり、需要はあるが成長が供給制約で頭打ちになるリスクがある。`,
    `ビジョン合致度が「not_good」の案件（hakuhodo、matcha frontier等）が売上の一定割合を占めており、ブランド価値との整合が課題。`,
  ];

  const highExpansion = consultingMenus
    .filter((m) => m.expansionScore >= 4)
    .map((m) => m.label);

  const opportunities: string[] = [
    `コンサルワークからOEM製造への展開が最大の伸びしろ。「${highExpansion.join("」「")}」は他カテゴリへの展開可能性が高い。`,
    `森づくりコンサルティング（北こぶし型）は継続性スコアが最高で、数年単位の伴走型契約に発展可能。ホテル・リゾート業界への横展開余地が大きい。`,
    `OEM製造は粗利率${oem.marginRate.toFixed(0)}%と比較的高く、成田空港案件のような大型案件を再現できれば事業の柱になる。`,
    `在来植物データベースと編集力が草木研の最大のアセットであり、これらをパッケージ化したサービスメニュー（Story Kit、Retainer型）は再現性が高い。`,
  ];

  const nextActions: string[] = [
    `コンサルメニューの型化・価格表化を進め、原料コンサルと商品開発支援をパッケージ商品として整備する。`,
    `ホテル・リゾート業界への集中営業。森づくり×業態開発×OEM製造のバンドル提案を北こぶし型で横展開する。`,
    `自社製品の卸チャネルにおける粗利率改善策を検討。価格改定または高付加価値ラインへのシフト。`,
    `原料卸の供給キャパシティ拡大のための産地開発・パートナー林業組合の拡充。`,
    `ビジョン合致度の低い案件への対応方針を明確化し、受注基準を言語化する。`,
  ];

  const summary = `草木研は「日本の自然資本をソリューション化する」事業体として、年間約${Math.round(totalRevenue / 10000 / 100) * 100}万円の売上を創出している。最大の強みはコンサルワークの圧倒的な粗利率（${consulting.marginRate.toFixed(0)}%）と、森・在来植物という他社が模倣困難なアセットである。現在の課題は、高粗利のコンサルワークが代表稼働に依存していること、自社製品卸の粗利率の低さ、原料卸の供給制約の3点。伸びしろは、コンサル→OEM→原料卸への価値連鎖を再現可能な形でパッケージ化すること、特にホテル・リゾート業界での森づくり×業態開発モデルの横展開にある。`;

  return {
    currentState,
    challenges,
    opportunities,
    nextActions,
    summary,
  };
}
