export function formatCurrency(value: number): string {
  if (value >= 100000000) {
    return `¥${(value / 100000000).toFixed(1)}億`;
  }
  if (value >= 10000) {
    return `¥${Math.round(value / 10000).toLocaleString()}万`;
  }
  return `¥${value.toLocaleString()}`;
}

export function formatCurrencyFull(value: number): string {
  return `¥${value.toLocaleString()}`;
}

export function formatPercent(value: number): string {
  return `${value.toFixed(1)}%`;
}

export function cn(...classes: (string | boolean | undefined | null)[]): string {
  return classes.filter(Boolean).join(" ");
}

export const CATEGORY_COLORS: Record<string, string> = {
  コンサルワーク: "#435336",
  OEM製造: "#6d8354",
  自社製品販売: "#8fa176",
  原料卸: "#b4c0a0",
};

export const CATEGORY_COLORS_CHART: Record<string, string> = {
  コンサルワーク: "#435336",
  OEM製造: "#6d8354",
  自社製品販売: "#a8b892",
  原料卸: "#c8d4b8",
};

export const SEGMENT_COLORS: Record<string, string> = {
  "ホテル・リゾート": "#435336",
  "レストラン・バー": "#546841",
  "食品・飲料メーカー": "#6d8354",
  "小売・ギフト": "#8fa176",
  "展示・文化施設": "#a8b892",
  "行政・地域": "#b4c0a0",
  自社EC: "#c8d4b8",
  業務用卸先: "#d5dbc9",
};

export const VISION_LABELS: Record<string, string> = {
  excellent: "非常に高い",
  great: "高い",
  so_so: "中程度",
  not_good: "低い",
  na: "対象外",
};
