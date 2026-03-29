// =============================================================================
// コンサルワーク メニュー分類
// clientwork_menu.csv + 案件参考ファイルをもとに構造化
// =============================================================================

export type ConsultingMenuType =
  | "商品開発・OEM支援"
  | "業態・体験設計"
  | "森づくり・地域資源活用"
  | "原料探索・R&D支援"
  | "コンセプト設計・ブランドストーリー"
  | "講演・PR・展示企画";

export interface ConsultingMenu {
  id: string;
  menuType: ConsultingMenuType;
  label: string;
  description: string;
  exampleClients: string[];
  estimatedRevenue: number;
  estimatedMarginRate: number;
  avgUnitPrice: number;
  /** 1-5: 1=単発、5=長期継続 */
  continuityScore: number;
  /** 他カテゴリ（OEM・原料卸・自社製品）への展開可能性 1-5 */
  expansionScore: number;
  /** パッケージ化しやすさ 1-5 */
  packageScore: number;
  /** 推定の根拠 */
  estimationBasis: string;
}

export const consultingMenus: ConsultingMenu[] = [
  {
    id: "cm01",
    menuType: "商品開発・OEM支援",
    label: "商品開発＋OEM製造支援",
    description:
      "クライアントのオリジナル商品を在来植物を使って企画・設計・製造。香り・入浴剤・ドリンク・シロップ・ポプリなど多岐にわたる。",
    exampleClients: [
      "成田空港（香り＋入浴剤）",
      "中川政七商店（飲む奈良の森）",
      "AMAN KYOTO（ウェルカムドリンク）",
      "星のや軽井沢（お菓子）",
      "石坂産業（ルームフレグランス）",
    ],
    estimatedRevenue: 11723811,
    estimatedMarginRate: 51.7,
    avgUnitPrice: 2345000,
    continuityScore: 3,
    expansionScore: 5,
    packageScore: 4,
    estimationBasis:
      "売上.csvのOEM製造カテゴリ合計。コンサルフィーを含まず製造納品売上のみ。",
  },
  {
    id: "cm02",
    menuType: "業態・体験設計",
    label: "業態開発・体験プロデュース",
    description:
      "ホテルやレストランの業態そのものを構想・設計。ヘッドシェフのアサイン、食べられる庭の設計、バーのメニュー開発まで含む。",
    exampleClients: [
      "温故知新（Foragingホテル全体構想）",
      "ダイナック（在来植物バー恵比寿）",
      "星のや軽井沢（おかしな森のツアー）",
    ],
    estimatedRevenue: 9780750,
    estimatedMarginRate: 98.9,
    avgUnitPrice: 3260000,
    continuityScore: 4,
    expansionScore: 5,
    packageScore: 3,
    estimationBasis:
      "温故知新(3,245,000) + ダイナック(2,290,750) + hakuhodo(4,730,000)の合算推定。業態設計は高単価で粗利率が高い。",
  },
  {
    id: "cm03",
    menuType: "森づくり・地域資源活用",
    label: "森づくりコンサルティング",
    description:
      "リゾートホテルの森のマスタープラン策定、植生設計、林業組合との協業、数カ年の森管理計画を立案。",
    exampleClients: ["北こぶし知床リゾート"],
    estimatedRevenue: 1875000,
    estimatedMarginRate: 100,
    avgUnitPrice: 9600000,
    continuityScore: 5,
    expansionScore: 4,
    packageScore: 3,
    estimationBasis:
      "北こぶし案件フェーズ1の半額(1,875,000)のみ計上。全体は約960万(フェーズ1: 450万, フェーズ2: 425-475万, フェーズ3: 85万)。長期継続性が非常に高い。",
  },
  {
    id: "cm04",
    menuType: "原料探索・R&D支援",
    label: "原料コンサル・供給",
    description:
      "「面白い原料を提案してほしい」「日本の植物を使った〇〇を開発したいので原料を」系の相談。人気クラフトブランドから大手まで多数。",
    exampleClients: [
      "CHEESE STAND",
      "稲とアガベ",
      "osaji",
      "ハウス食品",
      "オイシックス",
      "JT",
    ],
    estimatedRevenue: 4510000,
    estimatedMarginRate: 100,
    avgUnitPrice: 2255000,
    continuityScore: 3,
    expansionScore: 5,
    packageScore: 5,
    estimationBasis:
      "JT(3,300,000) + さとゆめ(1,210,000)。clientwork_menuの「原料コンサル」は多数と記載あり、把握できている範囲のみ。実際はもっと多い可能性が高い。",
  },
  {
    id: "cm05",
    menuType: "コンセプト設計・ブランドストーリー",
    label: "空間・展示・ブランド開発",
    description:
      "成田空港の標本室制作、ファッションブランドの展示会ドリンク提供（ジルサンダー・エルメス・BAUM）など、空間と植物の編集。",
    exampleClients: [
      "丹青社（成田空港5F標本室）",
      "ジルサンダー",
      "エルメス",
      "BAUM(資生堂)",
    ],
    estimatedRevenue: 3575000,
    estimatedMarginRate: 87.4,
    avgUnitPrice: 3575000,
    continuityScore: 2,
    expansionScore: 3,
    packageScore: 2,
    estimationBasis:
      "丹青社(3,575,000)を計上。展示会ドリンクは金額不明のため未計上。",
  },
  {
    id: "cm06",
    menuType: "講演・PR・展示企画",
    label: "講演会・イベント登壇",
    description:
      "自然資本・リジェネラティブをテーマにした講演。布教活動かつ営業チャネル。",
    exampleClients: [
      "JAPAN CRAFT SAKE COMPANY",
      "JR東海",
      "名古屋商工会",
      "MOCTION",
      "アカエゾマツサミット",
    ],
    estimatedRevenue: 613000,
    estimatedMarginRate: 88.1,
    avgUnitPrice: 122600,
    continuityScore: 2,
    expansionScore: 2,
    packageScore: 1,
    estimationBasis:
      "売上.csvの講演会カテゴリ5件の合計。単価は低いが営業・ブランディング効果がある。",
  },
];

/**
 * コンサルメニューの推定ロジック説明
 *
 * continuityScore (継続性):
 *   5 = 数年単位の伴走（森づくり等）
 *   4 = 1年以上の継続関係（業態開発等）
 *   3 = 案件単位だが再発注可能性あり
 *   2 = 単発性が高い（講演・展示等）
 *   1 = ワンショット
 *
 * expansionScore (他カテゴリ展開可能性):
 *   5 = コンサル→OEM→原料卸→自社商品すべてに展開可能
 *   4 = OEMまたは原料卸に高確率で展開
 *   3 = 部分的に展開可能
 *   2 = 展開余地は限定的
 *   1 = 展開不可
 *
 * packageScore (パッケージ化しやすさ):
 *   5 = メニュー化・価格表化が容易
 *   4 = ある程度の型化が可能
 *   3 = カスタマイズ要素が大きいが骨格は共有できる
 *   2 = 毎回フルカスタム
 *   1 = 再現困難
 */
export const scoringLogic = {
  continuity: {
    5: "数年単位の伴走（森づくり等）",
    4: "1年以上の継続関係（業態開発等）",
    3: "案件単位だが再発注可能性あり",
    2: "単発性が高い（講演・展示等）",
    1: "ワンショット",
  },
  expansion: {
    5: "コンサル→OEM→原料卸→自社商品すべてに展開可能",
    4: "OEMまたは原料卸に高確率で展開",
    3: "部分的に展開可能",
    2: "展開余地は限定的",
    1: "展開不可",
  },
  package: {
    5: "メニュー化・価格表化が容易",
    4: "ある程度の型化が可能",
    3: "カスタマイズ要素が大きいが骨格は共有できる",
    2: "毎回フルカスタム",
    1: "再現困難",
  },
};
