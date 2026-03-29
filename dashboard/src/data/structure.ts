// =============================================================================
// 事業構造データ — kusaki_structure.md をもとに構造化
// =============================================================================

export interface StructureNode {
  id: string;
  label: string;
  description?: string;
  layer: "L0" | "L1" | "L2" | "L3" | "L4" | "core";
  children?: string[];
}

export interface StructureLink {
  from: string;
  to: string;
  label?: string;
}

// L0: FOUNDATION
export const l0Foundation: StructureNode[] = [
  {
    id: "l0_biodiversity",
    label: "生物多様性",
    description: "亜寒帯〜亜熱帯が生む多様な気候帯",
    layer: "L0",
  },
  {
    id: "l0_terroir",
    label: "四季とテロワール",
    description: "四季と風土が生む独自の味・香り",
    layer: "L0",
  },
  {
    id: "l0_native",
    label: "在来植物の希少性",
    description: "日本固有の植物資源",
    layer: "L0",
  },
  {
    id: "l0_forest",
    label: "森林文化",
    description: "山と海をつなぐ水系・森林文化",
    layer: "L0",
  },
];

// L1: アセット
export const l1Assets: StructureNode[] = [
  {
    id: "l1_network",
    label: "全国林業ネットワーク",
    description: "相棒山×採取オペレーション",
    layer: "L1",
  },
  {
    id: "l1_rnd",
    label: "在来植物R&D",
    description: "食材化・発酵・抽出・香り設計",
    layer: "L1",
  },
  {
    id: "l1_db",
    label: "植物データベース",
    description: "探索・記録・標本・使途知見",
    layer: "L1",
  },
  {
    id: "l1_track",
    label: "プロ採用実績",
    description: "ミシュラン級300店舗での信頼",
    layer: "L1",
  },
  {
    id: "l1_products",
    label: "自社プロダクト群",
    description: "完成形の見本＝開発が速くなる",
    layer: "L1",
  },
  {
    id: "l1_fair",
    label: "山三方よし・還元設計",
    description: "フェアな値付けの仕組み",
    layer: "L1",
  },
  {
    id: "l1_editorial",
    label: "編集力",
    description: "森×食×ラグジュアリーの文脈化",
    layer: "L1",
  },
];

// L2: ソリューション
export const l2Solutions: StructureNode[] = [
  {
    id: "l2_supply",
    label: "Native Supply",
    description: "在来素材の探索〜安定継続供給",
    layer: "L2",
  },
  {
    id: "l2_codev",
    label: "Co-Development",
    description: "シグネチャー商品の共同開発",
    layer: "L2",
  },
  {
    id: "l2_exp",
    label: "Experience Design",
    description: "森×食を体験・業態に翻訳",
    layer: "L2",
  },
  {
    id: "l2_story",
    label: "Proof & Story Kit",
    description: "PR・発信用の根拠パッケージ化",
    layer: "L2",
  },
  {
    id: "l2_retainer",
    label: "Retainer / Portfolio",
    description: "季節提案＋供給＋PRの定期便化",
    layer: "L2",
  },
];

// L3: 顕在ニーズ
export const l3Needs: StructureNode[] = [
  {
    id: "l3_ingredients",
    label: "新しい香り・食材",
    description: "レストラン/料理人セグメント",
    layer: "L3",
  },
  {
    id: "l3_signature",
    label: "シグネチャー差別化",
    description: "ホテルF&B・バーセグメント",
    layer: "L3",
  },
  {
    id: "l3_experience",
    label: "土地性のある体験",
    description: "ホテル/観光業セグメント",
    layer: "L3",
  },
  {
    id: "l3_newproduct",
    label: "新商品ネタ・開発効率",
    description: "食品・飲料メーカーセグメント",
    layer: "L3",
  },
  {
    id: "l3_purpose",
    label: "宿泊理由を作りたい",
    description: "ホテル/リゾートセグメント",
    layer: "L3",
  },
  {
    id: "l3_seasonal",
    label: "季節の次の一手",
    description: "小売・セレクト・ギフトセグメント",
    layer: "L3",
  },
];

// L4: 本質的な課題
export const l4Challenges: StructureNode[] = [
  {
    id: "l4_diff",
    label: "差別化・独自性",
    description: "ここでしか買えない/体験できないを作る",
    layer: "L4",
  },
  {
    id: "l4_margin",
    label: "粗利率・客単価向上",
    description: "自然資本で価格の根拠をつくる",
    layer: "L4",
  },
  {
    id: "l4_dev",
    label: "開発不確実性の低減",
    description: "ネタ探し〜調達の時間とコスト圧縮",
    layer: "L4",
  },
  {
    id: "l4_proof",
    label: "根拠の可視化・信頼",
    description: "なぜ草木研かを語れる実装",
    layer: "L4",
  },
  {
    id: "l4_pr",
    label: "PR・話題獲得",
    description: "ストーリー強度でメディアが動く",
    layer: "L4",
  },
  {
    id: "l4_esg",
    label: "ESGの実体化",
    description: "TNFD・自然資本レポート対応",
    layer: "L4",
  },
  {
    id: "l4_brand",
    label: "ブランド階層の上昇",
    description: "山主→収穫→植林→商品化の物語",
    layer: "L4",
  },
];

// リンク（主要な接続関係）
export const structureLinks: StructureLink[] = [
  // L1 → L2
  { from: "l1_db", to: "l2_supply", label: "探索→供給" },
  { from: "l1_db", to: "l2_retainer", label: "季節DB" },
  { from: "l1_rnd", to: "l2_codev", label: "食材化技術" },
  { from: "l1_rnd", to: "l2_supply", label: "抽出技術" },
  { from: "l1_editorial", to: "l2_exp", label: "文脈化" },
  { from: "l1_editorial", to: "l2_story", label: "編集" },
  { from: "l1_fair", to: "l2_story", label: "思想→根拠" },
  { from: "l1_network", to: "l2_supply", label: "調達網" },
  { from: "l1_products", to: "l2_codev", label: "見本" },
  { from: "l1_track", to: "l2_story", label: "実績" },
  // L2 → L3
  { from: "l2_supply", to: "l3_ingredients" },
  { from: "l2_supply", to: "l3_seasonal" },
  { from: "l2_codev", to: "l3_signature" },
  { from: "l2_codev", to: "l3_newproduct" },
  { from: "l2_exp", to: "l3_experience" },
  { from: "l2_exp", to: "l3_purpose" },
  { from: "l2_story", to: "l3_ingredients" },
  { from: "l2_story", to: "l3_signature" },
  { from: "l2_story", to: "l3_experience" },
  { from: "l2_retainer", to: "l3_seasonal" },
  // L3 → L4
  { from: "l3_ingredients", to: "l4_diff" },
  { from: "l3_signature", to: "l4_diff" },
  { from: "l3_signature", to: "l4_margin" },
  { from: "l3_experience", to: "l4_brand" },
  { from: "l3_experience", to: "l4_pr" },
  { from: "l3_newproduct", to: "l4_dev" },
  { from: "l3_newproduct", to: "l4_margin" },
  { from: "l3_purpose", to: "l4_brand" },
  { from: "l3_seasonal", to: "l4_dev" },
];

// 構造上の要所（接続数が多いノード）
export const keyNodes = [
  {
    id: "l1_db",
    label: "植物データベース",
    insight: "差別化・粗利・PR・新商品開発の全てに寄与する基盤",
  },
  {
    id: "l1_editorial",
    label: "編集力",
    insight: "体験・ブランド・PRの文脈化エンジン",
  },
  {
    id: "l2_story",
    label: "Story Kit",
    insight: "根拠・PR・ESGをカバーする橋渡し役",
  },
  {
    id: "l2_codev",
    label: "Co-Development",
    insight: "差別化と粗利向上の直接実装",
  },
];
