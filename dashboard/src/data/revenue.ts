// =============================================================================
// 売上データ — 売上.csv をもとに構造化
// 期間: 2025/07 〜 2026/06
// =============================================================================

export type VisionFit = "excellent" | "great" | "so_so" | "not_good" | "na";

export type RevenueCategory =
  | "コンサルワーク"
  | "OEM製造"
  | "自社製品販売"
  | "原料卸";

export type SubCategory =
  | "コンサル"
  | "講演会"
  | "OEM製造"
  | "自社商品EC"
  | "自社商品卸"
  | "原料卸(産直便)"
  | "原料卸(一社一草木)";

export type CustomerSegment =
  | "ホテル・リゾート"
  | "レストラン・バー"
  | "食品・飲料メーカー"
  | "小売・ギフト"
  | "展示・文化施設"
  | "行政・地域"
  | "自社EC"
  | "業務用卸先";

export interface RevenueItem {
  id: string;
  client: string;
  content: string;
  category: RevenueCategory;
  subCategory: SubCategory;
  segment: CustomerSegment;
  revenue: number;
  cost: number;
  grossProfit: number;
  marginRate: number;
  visionFit: VisionFit;
  visionScore: number; // 1-5
  paymentPeriod: string;
  notes: string;
  // 推定フラグ
  isEstimated: { [key: string]: boolean };
}

/**
 * ビジョン合致度スコアリングロジック
 *
 * 元データの定性評価を数値化:
 * - excellent (5): 草木研の思想と完全に合致。森・在来植物・地域資源活用の実装
 * - great (4): 方向性は一致。日本の自然資本を活かした商品/体験づくり
 * - so_so (3): 直接的な思想合致はないが、事業としての価値はある
 * - not_good (2): 思想との乖離があるが、売上・ネットワーク構築に寄与
 * - na (3): 自社事業のため中立（デフォルト3）
 */
function visionToScore(v: VisionFit): number {
  switch (v) {
    case "excellent":
      return 5;
    case "great":
      return 4;
    case "so_so":
      return 3;
    case "not_good":
      return 2;
    case "na":
      return 3;
  }
}

function segmentFor(client: string): CustomerSegment {
  const map: Record<string, CustomerSegment> = {
    JT: "食品・飲料メーカー",
    丹青社: "展示・文化施設",
    ダイナック: "レストラン・バー",
    さとゆめ: "行政・地域",
    "温故知新(半分)": "ホテル・リゾート",
    hakuhodo: "展示・文化施設",
    "北こぶし(フェーズ1の半分)": "ホテル・リゾート",
    "matcha frontier": "食品・飲料メーカー",
    中川政七商店: "小売・ギフト",
    "成田空港(香り＋入浴剤)": "展示・文化施設",
    "casa tree": "ホテル・リゾート",
    "AMAN KYOTO": "ホテル・リゾート",
    "星のや軽井沢　カツーラ": "ホテル・リゾート",
    "JAPAN CRAFT SAKE COMPANY": "食品・飲料メーカー",
    JR東海: "行政・地域",
    名古屋商工会: "行政・地域",
    MOCTION: "行政・地域",
    アカエゾマツサミット: "行政・地域",
    通販自社商品: "自社EC",
    業務用卸自社商品: "業務用卸先",
    お散歩産直便: "レストラン・バー",
    一社一草木原料: "食品・飲料メーカー",
  };
  return map[client] || "行政・地域";
}

function buildItem(
  id: string,
  client: string,
  content: string,
  category: RevenueCategory,
  subCategory: SubCategory,
  revenue: number,
  cost: number,
  visionFit: VisionFit,
  paymentPeriod: string,
  notes: string,
  estimated: { [key: string]: boolean } = {}
): RevenueItem {
  const grossProfit = revenue - cost;
  const marginRate = revenue > 0 ? (grossProfit / revenue) * 100 : 0;
  return {
    id,
    client,
    content,
    category,
    subCategory,
    segment: segmentFor(client),
    revenue,
    cost,
    grossProfit,
    marginRate,
    visionFit,
    visionScore: visionToScore(visionFit),
    paymentPeriod,
    notes,
    isEstimated: estimated,
  };
}

export const revenueData: RevenueItem[] = [
  // --- コンサルワーク ---
  buildItem(
    "c01",
    "JT",
    "コンサル",
    "コンサルワーク",
    "コンサル",
    3300000,
    0,
    "so_so",
    "2025.07",
    ""
  ),
  buildItem(
    "c02",
    "丹青社",
    "コンサル",
    "コンサルワーク",
    "コンサル",
    3575000,
    450000,
    "excellent",
    "2025.11",
    "成田空港5Fフロア 標本室制作"
  ),
  buildItem(
    "c03",
    "ダイナック",
    "コンサル",
    "コンサルワーク",
    "コンサル",
    2290750,
    100000,
    "excellent",
    "2025.10",
    "サントリー系 在来植物バープロデュース"
  ),
  buildItem(
    "c04",
    "さとゆめ",
    "コンサル",
    "コンサルワーク",
    "コンサル",
    1210000,
    0,
    "so_so",
    "2025.05",
    ""
  ),
  buildItem(
    "c05",
    "温故知新(半分)",
    "コンサル",
    "コンサルワーク",
    "コンサル",
    3245000,
    0,
    "excellent",
    "2026.03",
    "Foragingホテル構想・ヘッドシェフ・食べられる庭設計"
  ),
  buildItem(
    "c06",
    "hakuhodo",
    "コンサル",
    "コンサルワーク",
    "コンサル",
    4730000,
    0,
    "not_good",
    "2026.01",
    ""
  ),
  buildItem(
    "c07",
    "北こぶし(フェーズ1の半分)",
    "コンサル",
    "コンサルワーク",
    "コンサル",
    1875000,
    0,
    "excellent",
    "2026.04",
    "森づくりマスタープラン（全体約960万の一部）"
  ),
  buildItem(
    "c08",
    "matcha frontier",
    "コンサル",
    "コンサルワーク",
    "コンサル",
    1375000,
    0,
    "not_good",
    "2026.01",
    ""
  ),
  // --- 講演会（コンサルワークに含む） ---
  buildItem(
    "l01",
    "JAPAN CRAFT SAKE COMPANY",
    "講演会",
    "コンサルワーク",
    "講演会",
    165000,
    0,
    "not_good",
    "2025.09",
    ""
  ),
  buildItem(
    "l02",
    "JR東海",
    "講演会",
    "コンサルワーク",
    "講演会",
    104000,
    0,
    "great",
    "2025.10",
    ""
  ),
  buildItem(
    "l03",
    "名古屋商工会",
    "講演会",
    "コンサルワーク",
    "講演会",
    198000,
    0,
    "great",
    "2025.08",
    ""
  ),
  buildItem(
    "l04",
    "MOCTION",
    "講演会",
    "コンサルワーク",
    "講演会",
    66000,
    0,
    "excellent",
    "2025.07",
    ""
  ),
  buildItem(
    "l05",
    "アカエゾマツサミット",
    "講演会",
    "コンサルワーク",
    "講演会",
    80000,
    72900,
    "excellent",
    "2025.09",
    ""
  ),
  // --- OEM製造 ---
  buildItem(
    "o01",
    "中川政七商店",
    "OEM製造（飲む奈良の森シロップ）",
    "OEM製造",
    "OEM製造",
    2657448,
    1645200,
    "great",
    "2026.03",
    "PB商品 企画製造"
  ),
  buildItem(
    "o02",
    "成田空港(香り＋入浴剤)",
    "OEM製造（香り設計＋入浴剤）",
    "OEM製造",
    "OEM製造",
    7329688,
    3000000,
    "great",
    "2025.04",
    "5Fフロア全体の香り設計及び香料納品 + 足湯入浴剤"
  ),
  buildItem(
    "o03",
    "casa tree",
    "OEM製造",
    "OEM製造",
    "OEM製造",
    1029815,
    642500,
    "so_so",
    "2025.10",
    ""
  ),
  buildItem(
    "o04",
    "AMAN KYOTO",
    "OEM製造（ウェルカムドリンク）",
    "OEM製造",
    "OEM製造",
    539660,
    300384,
    "great",
    "2025.12",
    "ウェルカムドリンク製造"
  ),
  buildItem(
    "o05",
    "星のや軽井沢　カツーラ",
    "OEM製造（お菓子）",
    "OEM製造",
    "OEM製造",
    167200,
    79200,
    "great",
    "2025.12",
    "森のお菓子ツアー用"
  ),
  // --- 自社製品販売 ---
  buildItem(
    "s01",
    "通販自社商品",
    "自社商品EC",
    "自社製品販売",
    "自社商品EC",
    26722972,
    13094256,
    "na",
    "",
    "主要商品の原価率計算あり"
  ),
  buildItem(
    "s02",
    "業務用卸自社商品",
    "自社商品卸",
    "自社製品販売",
    "自社商品卸",
    23228320,
    18350373,
    "na",
    "",
    "ジン売上55-60%、ノンアル40-35%。調味料系はほぼ卸していない"
  ),
  // --- 原料卸 ---
  buildItem(
    "r01",
    "お散歩産直便",
    "原料卸（その他）",
    "原料卸",
    "原料卸(産直便)",
    2590000,
    1813000,
    "na",
    "",
    "売上ボトルネックが需要ではなく供給面",
    { supplyCap: true }
  ),
  buildItem(
    "r02",
    "一社一草木原料",
    "原料卸（as 一社一草木）",
    "原料卸",
    "原料卸(一社一草木)",
    3439452,
    2235644,
    "na",
    "",
    ""
  ),
];

// =============================================================================
// 集計ヘルパー
// =============================================================================

export interface CategorySummary {
  category: RevenueCategory;
  revenue: number;
  cost: number;
  grossProfit: number;
  marginRate: number;
  itemCount: number;
  avgVisionScore: number;
}

export function summarizeByCategory(): CategorySummary[] {
  const categories: RevenueCategory[] = [
    "コンサルワーク",
    "OEM製造",
    "自社製品販売",
    "原料卸",
  ];
  return categories.map((cat) => {
    const items = revenueData.filter((d) => d.category === cat);
    const revenue = items.reduce((s, i) => s + i.revenue, 0);
    const cost = items.reduce((s, i) => s + i.cost, 0);
    const grossProfit = revenue - cost;
    const visionItems = items.filter((i) => i.visionFit !== "na");
    const avgVisionScore =
      visionItems.length > 0
        ? visionItems.reduce((s, i) => s + i.visionScore, 0) /
          visionItems.length
        : 3;
    return {
      category: cat,
      revenue,
      cost,
      grossProfit,
      marginRate: revenue > 0 ? (grossProfit / revenue) * 100 : 0,
      itemCount: items.length,
      avgVisionScore,
    };
  });
}

export function summarizeBySegment() {
  const segments = Array.from(new Set(revenueData.map((d) => d.segment)));
  return segments.map((seg) => {
    const items = revenueData.filter((d) => d.segment === seg);
    const revenue = items.reduce((s, i) => s + i.revenue, 0);
    const cost = items.reduce((s, i) => s + i.cost, 0);
    const grossProfit = revenue - cost;
    const clientCount = new Set(items.map((i) => i.client)).size;
    return {
      segment: seg,
      revenue,
      cost,
      grossProfit,
      marginRate: revenue > 0 ? (grossProfit / revenue) * 100 : 0,
      clientCount,
      itemCount: items.length,
    };
  });
}

export const totalRevenue = revenueData.reduce((s, i) => s + i.revenue, 0);
export const totalCost = revenueData.reduce((s, i) => s + i.cost, 0);
export const totalGrossProfit = totalRevenue - totalCost;
export const totalMarginRate = (totalGrossProfit / totalRevenue) * 100;
