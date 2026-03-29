# 障害者自立支援給付支払 請求システム 設計書

> 作成日: 2026年3月20日
> 対象: Kimochi（障害者就労支援サービス管理プラットフォーム）
> 参照仕様書: インタフェース仕様書 サービス事業所編（令和6年4月）

---

## 0. 本書について

### 0.1 目的

本書は2つの目的を持つ設計書である。

#### パート1: グリーンフィールド設計（セクション1〜6）

「請求機能が未実装である」という前提に立ち、**完全新規に障害者自立支援給付支払を実装するとしたらどう設計するか**を示す。既存コードに縛られず、制度・仕様書に忠実な理想の設計を記述することで、プロダクトオーナー・エンジニアが共通の設計イメージを持てることを目的とする。

- 請求業務のビジネスロジックを**誰が・何を・いつ**行うかの観点で整理し、関係者間の共通理解を形成する
- 国のインタフェース仕様書に準拠した請求CSV出力の仕様・DB設計・シーケンス図を定義する

#### パート2: ギャップ分析・実装ロードマップ（セクション7〜8）

実際の既存Kimochiコードベース（Rails 7.2 / PostgreSQL）を解析した上で、**パート1の理想設計と現状実装の差分（ギャップ）**を特定し、何をどの順番で改修すべきかを示す。

- 既存実装で対応済みの部分と未実装の部分を整理する
- 優先度付きの改修ロードマップを策定し、段階的な実装計画を提示する

> **注意**: 本書が対象とする「既存Kimochiシステム」は、請求機能を部分的に実装中の状態（`app/services/billings/` 以下に護床機能や一部CSVロジックが存在するが、国保連合会への提出用フォーマットには未対応）である。

### 0.2 対象読者

| 読者 | 本書の活用方法 |
|------|-------------|
| プロダクトオーナー / 事業責任者 | 業務フロー・機能一覧から開発スコープと優先度を判断 |
| 開発エンジニア | ビジネスロジック詳細・DB設計・シーケンス図から実装方針を把握 |
| QAエンジニア | 機能一覧・バリデーション仕様からテスト計画を策定 |
| 事業所管理者（ユーザー） | 業務フロー図から運用手順を理解 |

### 0.3 前提条件

- **対象サービス種類**: 就労移行支援（コード: 43）、就労定着支援（コード: 47）。他の障害福祉サービス（居宅介護、生活介護等）は本書のスコープ外とする。
- **準拠仕様**: 「インタフェース仕様書 サービス事業所編（令和6年4月版）」。サービスコードの具体的なコード値は別冊「共通編 コード一覧」を参照。
- **既存システム**: Kimochi（Rails 7.2 / PostgreSQL / Vue 3）。マルチテナント構成（Company単位）。認証はDevise、認可はCanCanCan。
- **請求先**: 国民健康保険団体連合会（国保連合会）。電子請求（CSV提出）を前提とし、紙請求は対象外。
- **提出期限**: サービス提供月の翌月10日まで。

### 0.4 用語定義

| 用語 | 説明 |
|------|------|
| 事業所（Company） | 就労支援サービスを提供する指定事業所。Kimochiのテナント単位 |
| 利用者（Member） | 障害福祉サービスを利用する障害者。受給者証を保持 |
| 事業所管理者（KimochiAdmin） | 事業所の職員。サービス管理責任者・職業指導員・生活支援員等 |
| 国保連合会 | 国民健康保険団体連合会。請求の受付・審査・支払を行う |
| 市町村 | 支給決定を行う自治体。二次審査・過誤処理を担当 |
| 受給者証番号 | 市町村が利用者に交付する10桁の番号 |
| サービスコード | 報酬算定の単位となる6桁のコード（基本/加算/特殊の3種） |
| 単位数 | サービスの量を表す数値。地域区分単価を乗じて金額に変換 |
| 地域区分単価 | 地域ごとに定められた1単位あたりの単価（例: 11.22円） |
| 上限月額 | 利用者の所得区分に応じた月額自己負担の上限額 |
| 返戻 | 国保連合会の一次審査で差し戻されること |
| 過誤 | 支払済み請求データの誤りを訂正する手続き |

---

## 1. ビジネスロジック概要

### 1.1 制度背景

障害者総合支援法に基づき、就労移行支援（サービス種類コード: 43）・就労定着支援（同: 47）を提供する事業所は、毎月のサービス提供実績に基づいて国民健康保険団体連合会（国保連合会）に請求を行い、介護給付費・訓練等給付費の支払いを受ける。

利用者は原則1割（10%）を自己負担するが、所得区分に応じた月額上限額（0円 / 9,300円 / 18,600円 / 37,200円）が設定され、複数事業所利用時には上限額管理事業所が調整を行う。

### 1.2 請求業務の全体像（誰が・何を・いつ）

| フェーズ | 誰が | 何を | いつ | 備考 |
|---------|------|------|------|------|
| **事前準備** | Kimochi管理者（システム管理） | サービスコードマスタの登録・年度改定対応 | 年度初・法改正時 | 厚労省告示に基づく |
| | Kimochi管理者（システム管理） | 地域区分単価マスタの登録・更新 | 年度初 | 都道府県ごとの単価 |
| | 事業所管理者 | 事業所請求概況の設定（定員・定着率・加算体制・減算状態） | 初回設定・変更時 | 指定申請内容と一致必須 |
| | 事業所管理者 | 利用者別請求情報の設定（受給者証番号・上限月額・契約支給量等） | 利用開始時・更新時 | 受給者証の記載内容を転記 |
| **日次** | 事業所職員（支援員） | サービス提供記録の入力（出退勤・加算フラグ・時間） | サービス提供当日 | SupportLogとして保存 |
| **月次（翌月1〜10日）** | 事業所管理者 | 請求データの確認・プレビュー | 翌月1日〜 | 日次記録の集計結果を確認 |
| | Kimochiシステム（自動） | サービスコード決定・単位数計算・金額算出 | 請求実行時 | バッチ的に一括計算 |
| | 事業所管理者 | 上限額管理：他事業所と利用者負担額一覧表（J511）をやり取り | 翌月初旬 | 複数事業所利用者のみ |
| | 事業所管理者 | 上限額管理結果の登録・確認 | J511受領後 | 管理結果(1/2/3)の判定 |
| | 事業所管理者 | 請求CSV/PDF出力 → 国保連合会へ電子提出 | 翌月10日まで | J111/J121/J611/J411 |
| **提出後** | 国保連合会 | 一次審査（受給者情報との突合） | 提出月中旬 | 自動突合 |
| | 市町村 | 二次審査 | 提出月下旬 | 内容確認 |
| | 国保連合会 | 審査結果通知（増減表J711・返戻一覧J721）送付 | 審査完了後 | 事業所が受信 |
| | 国保連合会 | 給付費支払 | 翌々月末頃 | 事業所口座へ入金 |
| **返戻対応** | 事業所管理者 | 返戻一覧（J721）の確認、返戻事由の分析 | 通知受信後 | 返戻事由コードで特定 |
| | 事業所管理者 | 対象データの修正 → 再請求CSV出力 | 翌月請求時 | 次月の通常請求と合わせて提出 |
| **過誤対応** | 事業所管理者 | 市町村へ過誤申立書を提出 | 誤り発見時 | 紙ベース（システム外） |
| | 市町村 | 国保連合会へ過誤取消依頼 | 申立受理後 | |
| | 事業所管理者 | 取消完了後、正しいデータで再請求 | 取消通知後 | |

### 1.3 業務フロー図

以下は請求業務の全体を、アクター（誰が）ごとのスイムレーンで整理したフロー図である。

```mermaid
flowchart TB
    subgraph 事前準備["🔧 事前準備（年度初・利用開始時）"]
        direction LR
        M1["Kimochi管理者:<br/>サービスコードマスタ登録<br/>地域区分単価設定"]
        M2["事業所管理者:<br/>事業所概況設定<br/>(定員・定着率・加算体制)"]
        M3["事業所管理者:<br/>利用者請求情報設定<br/>(受給者証番号・上限月額)"]
        M1 --> M2 --> M3
    end

    subgraph 日次["📝 日次業務"]
        D1["事業所職員（支援員）:<br/>サービス提供記録入力<br/>(出退勤・加算フラグ・時間)"]
    end

    subgraph 月次["📊 月次業務（翌月1日〜10日）"]
        direction TB
        C1["事業所管理者:<br/>請求データ確認・プレビュー"]
        C2["Kimochiシステム（自動）:<br/>サービスコード決定<br/>単位数・金額計算"]
        C3{"複数事業所<br/>利用者あり？"}
        C4["事業所管理者:<br/>他事業所とJ511交換<br/>上限額管理結果登録"]
        C5["事業所管理者:<br/>請求CSV/PDF出力"]
        C6["事業所管理者:<br/>国保連合会へ電子提出"]

        C1 --> C2 --> C3
        C3 -->|Yes| C4 --> C5
        C3 -->|No| C5
        C5 --> C6
    end

    subgraph 審査["🔍 審査・支払（提出後）"]
        direction TB
        A1["国保連合会:<br/>一次審査（受給者情報突合）"]
        A2["市町村:<br/>二次審査"]
        A3{"審査結果"}
        A4["国保連合会:<br/>給付費支払（翌々月末）"]
        A5["国保連合会:<br/>返戻通知（J721）送付"]

        A1 --> A2 --> A3
        A3 -->|OK| A4
        A3 -->|NG| A5
    end

    subgraph 返戻["🔄 返戻・過誤対応"]
        direction TB
        R1["事業所管理者:<br/>返戻事由確認・データ修正"]
        R2["事業所管理者:<br/>再請求CSV出力・翌月提出"]
        R3["事業所管理者:<br/>過誤申立書を市町村へ提出"]
        R4["市町村:<br/>国保連へ取消依頼"]
        R5["事業所管理者:<br/>取消後、正データで再請求"]

        R1 --> R2
        R3 --> R4 --> R5
    end

    事前準備 --> 日次
    日次 --> 月次
    月次 --> 審査
    A5 --> 返戻
    R2 --> C6
    R5 --> C6
```

### 1.4 制度の仕組み

障害者総合支援法に基づき、就労移行支援（サービス種類コード: 43）・就労定着支援（同: 47）を提供する事業所は、毎月のサービス提供実績に基づいて国民健康保険団体連合会（国保連合会）に請求を行い、介護給付費・訓練等給付費の支払いを受ける。

利用者は原則1割（10%）を自己負担するが、所得区分に応じた月額上限額（0円 / 9,300円 / 18,600円 / 37,200円）が設定され、複数事業所利用時には上限額管理事業所が調整を行う。

**関係者と役割:**

```mermaid
flowchart LR
    Member["利用者<br/>(障害者)"]
    Company["事業所<br/>(就労支援)"]
    Muni["市町村<br/>(支給決定)"]
    NHIF["国保連合会<br/>(審査・支払)"]

    Member -->|"①支給申請"| Muni
    Muni -->|"②支給決定<br/>(受給者証交付)"| Member
    Member -->|"③利用契約"| Company
    Company -->|"④サービス提供<br/>(日次記録)"| Member
    Company -->|"⑤請求書CSV提出<br/>(翌月10日まで)"| NHIF
    NHIF -->|"⑥一次審査結果"| Muni
    Muni -->|"⑦二次審査結果"| NHIF
    NHIF -->|"⑧給付費支払"| Company
    Member -->|"⑨自己負担分支払<br/>(上限月額あり)"| Company
```

---

## 2. ビジネスロジック詳細

### 2.1 サービスコード決定ロジック

請求の核心は「どのサービスコードが何回適用されるか」の決定である。

#### 2.1.1 基本サービスコード（BaseServiceCode）

利用者が1日通所するごとに算定される基本報酬。事業所の状態によって単位数が異なる。

**決定要素（就労移行支援の場合）:**

| 要素 | 値 | 影響 |
|------|-----|------|
| 定員区分 | 20人以下/21-40/41-60/61-80/81以上 | 単位数が変動 |
| 6ヶ月以上定着率 | 0%/0-10%/10-20%/.../50%以上 | 単位数が変動 |
| 指定就労移行支援事業所 | true/false | 96.5%減算 |
| 標準利用期間超過 | true/false | 95%減算 |
| 支援計画未作成 | なし/2ヶ月以内/2ヶ月超 | 70%/50%減算 |
| 職員配置不足 | なし/職業指導員/生活支援員/就労支援員 | 減算 |
| サービス管理責任者不足 | なし/配置なし/欠如 | 減算 |

**決定ロジック:**
```
1. TransitionSupportEmploymentOverview から事業所の設定値を取得
2. 上記の全要素をキーとして base_service_codes テーブルを検索
3. effective_date <= 対象月 かつ up_to_date = true のレコードを取得
4. 該当レコードの unit（単位数）を基本単位数とする
```

#### 2.1.2 加算サービスコード（ActionServiceCode）

日次の支援記録（SupportLog）のフラグに基づいて月次集計される加算・減算。

**主要な加算項目と算定基準:**

| 加算項目 | 算定基準 | 単位 |
|---------|---------|------|
| 初期加算 | サービス開始日から30日以内 | 日額 |
| 送迎加算(I/II) | 送迎実施の有無・種類 | 片道 |
| 食事提供体制加算 | 低所得者への食事提供 | 日額 |
| 訪問支援特別加算 | 連続5日以上欠席者への訪問 | 回数(時間区分) |
| 欠席時対応加算 | 利用予定日に欠席、連絡・相談援助実施 | 回数(月4回上限) |
| 医療連携体制加算(I-VI) | 看護職員の配置・派遣 | 日額/回数 |
| 通勤訓練加算 | 通勤訓練の実施 | 日額 |
| 移行準備支援体制加算 | 施設外での就労支援 | 日額 |
| 社会生活支援特別加算 | 対象者への支援 | 日額 |
| 緊急時受入加算 | 緊急時の受入対応 | 日額 |
| 集中的支援加算 | 集中的支援の実施 | 日額 |
| 地域連携会議実施加算(I/II) | 地域連携会議の開催 | 回数(月1回上限) |

**算定ロジック:**
```
1. 対象月の全SupportLogから加算フラグを集計（MemberAdditionSummary）
2. 各加算項目について:
   a. addition_subtraction_basis（算定基準）を確認
      - per_day: 日額 → フラグが立った日数をカウント
      - per_month: 月額 → 該当月に1回のみ
      - per_way: 片道 → 往路・復路それぞれカウント
      - per_once: 回数 → 実施回数をカウント
   b. action_service_codes テーブルから該当コードを検索
   c. 加算単位数 = service_code.unit × 回数
```

#### 2.1.3 特殊サービスコード（EdgeServiceCode）

事業所全体に適用される係数ベースの加算・減算。処遇改善加算や各種未実施減算。

**主要項目:**

| 項目 | 係数例 | 適用 |
|------|-------|------|
| 福祉・介護職員等処遇改善加算 | +5.0%〜+24.5% | 基本+加算の合計に乗算 |
| 身体拘束廃止未実施減算 | -10% | 基本単位数に乗算 |
| 虐待防止措置未実施減算 | -1% | 基本単位数に乗算 |
| 業務継続計画未策定減算 | -1% | 基本単位数に乗算 |
| 情報公表未報告減算 | -5% | 基本単位数に乗算 |

**計算順序:**
```
1. 減算コード（Z-prefix）: -(基本単位数合計 × 係数).round
2. 処遇改善加算: (基本単位数 + 加算単位数 + 減算単位数) × 係数
3. 合計単位数 = 基本 + 加算 + 減算 + 処遇改善
```

### 2.2 金額計算ロジック

```
① 合計単位数の算出
   合計単位数 = Σ(基本サービスコード単位数 × 日数)
              + Σ(加算サービスコード単位数 × 回数)
              + Σ(減算サービスコード: -(基本単位数合計 × 係数).round)
              + Σ(処遇改善: (基本+加算+減算) × 係数)

② 総費用額の算出
   総費用額 = (合計単位数 × 地域区分単価).floor
   ※ 地域区分単価は area_divisions テーブルから取得（例: 11.22円/単位）

③ 利用者負担額の算出
   1割相当額 = (総費用額 × 0.1).floor
   利用者負担額② = min(1割相当額, 法定額)
   上限月額調整 = min(利用者負担額②, 上限月額)

④ 上限額管理後の負担額
   管理結果=1（管理事業所で吸収）: 管理結果後利用者負担額 = 0
   管理結果=2（上限未満）        : 管理結果後利用者負担額 = 上限月額調整
   管理結果=3（上限超過調整）    : 管理結果後利用者負担額 = 個別調整額

⑤ 決定利用者負担額
   決定利用者負担額 = 管理結果後利用者負担額

⑥ 給付費請求額
   給付費請求額 = 総費用額 - 決定利用者負担額

⑦ 自治体助成額（該当する場合）
   助成額 = 決定利用者負担額 × 助成率 or 固定助成額
```

### 2.3 定員超過減算ロジック

```
【3ヶ月平均チェック】
  過去3ヶ月の利用者延べ人数 ÷ (定員 × 営業日数)
  → 125%超（定員12未満の場合: 定員+3人超）で全日に減算適用

【日次チェック】
  当日の利用者数 ÷ 定員
  → 150%超（定員50以上: 定員×1.25+25超）で該当日に減算適用
```

### 2.4 返戻・過誤・再請求フロー

```
【返戻フロー】
  国保連一次審査 → 返戻通知（J721）受信
  → 返戻事由確認（コード4桁で特定）
  → 該当データ修正
  → 翌月以降に再請求（processing_month をずらして出力）

【過誤フロー】
  支払済みデータに誤り発見
  → 市町村へ過誤申立（システム外: 紙ベース）
  → 市町村が国保連に取消依頼
  → 取消処理完了後、正しいデータで再請求

【再請求】
  J411（上限管理結果票）の場合:
    作成区分コード = 2（修正）or 3（取消）を指定して送信
  J111/J121/J611 の場合:
    修正後データを通常通り生成して翌月提出
```

---

## 3. シーケンス図

### 3.1 月次請求業務 全体フロー

```mermaid
sequenceDiagram
    autonumber
    actor Admin as 事業所管理者
    participant UI as Kimochi管理画面
    participant BillingEngine as 請求エンジン
    participant DB as データベース
    participant FileGen as ファイル生成
    participant NHIF as 国保連合会
    participant Muni as 市町村

    Note over Admin, Muni: 【日次業務】
    Admin->>UI: サービス提供記録入力
    UI->>DB: SupportLog保存（出退勤・加算フラグ）

    Note over Admin, Muni: 【月次業務（翌月1日〜10日）】
    Admin->>UI: 請求データ作成開始
    UI->>BillingEngine: 請求集計リクエスト（対象年月・対象利用者）

    BillingEngine->>DB: SupportLog取得（対象月・対象事業所）
    BillingEngine->>DB: ServiceUsageDetail取得（利用者別請求情報）
    BillingEngine->>DB: TransitionSupportEmploymentOverview取得（事業所概況）
    BillingEngine->>DB: BaseServiceCode検索（定員×定着率×減算条件）
    BillingEngine->>DB: ActionServiceCode検索（加算項目別）
    BillingEngine->>DB: EdgeServiceCode検索（係数ベース加算減算）
    BillingEngine->>DB: AreaDivision取得（地域区分単価）

    Note over BillingEngine: 計算処理
    BillingEngine->>BillingEngine: 日次加算フラグ→月次集計
    BillingEngine->>BillingEngine: 基本単位数 × 日数
    BillingEngine->>BillingEngine: 加算単位数 × 回数
    BillingEngine->>BillingEngine: 減算（係数計算）
    BillingEngine->>BillingEngine: 処遇改善加算（合計×係数）
    BillingEngine->>BillingEngine: 定員超過チェック
    BillingEngine->>BillingEngine: 総費用額 = 合計単位数 × 地域区分単価
    BillingEngine->>BillingEngine: 利用者負担額計算（上限管理含む）

    BillingEngine->>FileGen: CSV/PDFデータ渡し
    FileGen->>FileGen: J111 請求書CSV生成
    FileGen->>FileGen: J121 明細書CSV生成
    FileGen->>FileGen: J611 実績記録票CSV生成
    FileGen->>FileGen: J411 上限管理結果票CSV生成
    FileGen->>DB: BillingOutputHistory保存（スナップショット）
    FileGen-->>UI: ファイルダウンロード

    Admin->>NHIF: CSV提出（電子請求）

    Note over Admin, Muni: 【審査〜支払】
    NHIF->>NHIF: 一次審査
    NHIF->>Muni: 審査結果送付
    Muni->>NHIF: 二次審査結果
    NHIF-->>Admin: 支払決定増減表（J711）
    NHIF-->>Admin: 返戻等一覧表（J721）
    NHIF-->>Admin: 支払通知（J8xx）
    NHIF->>Admin: 給付費支払
```

### 3.2 サービスコード決定・単位数計算フロー

```mermaid
sequenceDiagram
    autonumber
    participant NRS as NursingSheetService
    participant MAS as MemberAdditionSummary
    participant BSC as BaseServiceCodeList
    participant ASC as ActionServiceCodeList
    participant ESC as EdgeServiceCodeList
    participant IDR as InvoiceDetailRecord
    participant ISR as InvoiceSummaryRecord
    participant SH as ServiceHelper

    NRS->>MAS: 月次加算集計（SupportLogs）
    MAS-->>NRS: 加算項目別回数（送迎n回、食事n回...）

    NRS->>BSC: 基本コード検索（定員・定着率・減算条件）
    BSC-->>NRS: BaseServiceCode（unit: 基本単位数）

    NRS->>ASC: 加算コード検索（各加算項目）
    ASC-->>NRS: ActionServiceCode[]（各加算の unit）

    NRS->>ESC: 特殊コード検索（処遇改善・各種減算）
    ESC-->>NRS: EdgeServiceCode[]（各係数）

    NRS->>IDR: 明細レコード生成
    Note over IDR: 計算処理
    IDR->>IDR: 基本: unit × 日数
    IDR->>IDR: 加算: unit × 回数
    IDR->>IDR: 減算: -(基本合計 × 係数).round
    IDR->>IDR: 処遇改善: (基本+加算+減算) × 係数
    IDR-->>NRS: 明細レコード + 合計単位数

    NRS->>ISR: 集計レコード生成
    ISR->>SH: 地域区分単価取得
    SH-->>ISR: AreaDivision.unit_price

    Note over ISR: 金額計算
    ISR->>ISR: 総費用額 = (合計単位数 × 単価).floor
    ISR->>ISR: 1割相当額 = (総費用額 × 0.1).floor
    ISR->>ISR: 上限月額調整
    ISR->>ISR: 決定利用者負担額
    ISR->>ISR: 給付費 = 総費用額 - 負担額
    ISR-->>NRS: 集計レコード
```

### 3.3 利用者負担上限額管理フロー

```mermaid
sequenceDiagram
    autonumber
    actor AdminA as 上限管理事業所
    actor AdminB as 他事業所B
    actor AdminC as 他事業所C
    participant Sys as Kimochiシステム
    participant NHIF as 国保連合会

    Note over AdminA, NHIF: 利用者が複数事業所を利用する場合

    AdminB->>AdminA: 利用者負担額一覧表（J511）送付
    AdminC->>AdminA: 利用者負担額一覧表（J511）送付

    AdminA->>Sys: 各事業所の総費用額・利用者負担額を入力

    Sys->>Sys: 全事業所の利用者負担額合計を算出
    Sys->>Sys: 上限月額と比較

    alt 合計 ≤ 上限月額
        Sys->>Sys: 管理結果 = 2（調整不要）
        Note over Sys: 各事業所の負担額はそのまま
    else 合計 > 上限月額
        Sys->>Sys: 管理結果 = 3（上限超過・調整）
        Sys->>Sys: 各事業所の管理結果後負担額を按分計算
    end

    AdminA->>Sys: 管理結果票（J411）CSV出力
    Sys-->>AdminA: J411ファイル
    AdminA->>NHIF: J411提出

    AdminA->>AdminB: 管理結果通知
    AdminA->>AdminC: 管理結果通知
```

### 3.4 返戻・再請求フロー

```mermaid
sequenceDiagram
    autonumber
    actor Admin as 事業所管理者
    participant Sys as Kimochiシステム
    participant DB as データベース
    participant NHIF as 国保連合会

    NHIF-->>Admin: 返戻等一覧表（J721）送付

    Admin->>Sys: 返戻ファイルアップロード
    Sys->>DB: NhifReceivedFile保存
    Sys->>Sys: J721パース（返戻事由コード・対象利用者特定）
    Sys->>DB: BillingReturnRecord保存
    Sys->>DB: BillingClaim.status = 返戻 に更新
    Sys-->>Admin: 返戻一覧画面表示

    Admin->>Sys: 返戻事由確認
    Admin->>Sys: 対象データ修正（SupportLog/ServiceUsageDetail等）
    Admin->>DB: 修正データ保存

    Admin->>Sys: 再請求CSV作成（processing_month = 翌月）
    Sys->>DB: 新規BillingClaim作成（claim_type=再請求, original_claim_id参照）
    Sys->>Sys: 請求エンジン実行（修正後データで計算）
    Sys-->>Admin: 再請求CSVダウンロード

    Admin->>NHIF: 再請求CSV提出
    Sys->>DB: BillingClaim.status = 提出済
```

### 3.5 過誤申立フロー

```mermaid
sequenceDiagram
    autonumber
    actor Admin as 事業所管理者
    participant Sys as Kimochiシステム
    participant Muni as 市町村
    participant NHIF as 国保連合会

    Admin->>Admin: 支払済データの誤り発見

    Admin->>Sys: 過誤申立記録作成
    Sys->>Sys: BillingClaim.status = 過誤申立中

    Admin->>Muni: 過誤申立書提出（紙ベース）
    Muni->>NHIF: 過誤取消依頼
    NHIF->>NHIF: 取消処理実行
    NHIF-->>Admin: 過誤決定通知書（J8D1）

    Admin->>Sys: 過誤取消完了を記録
    Admin->>Sys: 正しいデータで再請求CSV作成
    Sys-->>Admin: 再請求CSVダウンロード
    Admin->>NHIF: 再請求CSV提出
```

---

## 4. 機能一覧

### 4.1 マスタ管理機能

| # | 機能名 | 概要 | 優先度 |
|---|--------|------|--------|
| M-01 | サービスコードマスタ管理 | 基本/加算/特殊サービスコードの登録・改定対応・有効期間管理 | 必須 |
| M-02 | 地域区分マスタ管理 | 地域区分等級と単位数単価の登録・年度更新 | 必須 |
| M-03 | 市町村コードマスタ管理 | 市町村コード・都道府県の登録 | 必須 |
| M-04 | 事業所請求概況設定 | 定員・定着率・加算体制・減算状態等の事業所レベル設定 | 必須 |
| M-05 | 利用者請求情報設定 | 受給者証番号・上限月額・所得区分・契約支給量等の利用者レベル設定 | 必須 |

### 4.2 日次記録機能

| # | 機能名 | 概要 | 優先度 |
|---|--------|------|--------|
| D-01 | サービス提供記録入力 | 日次の出退勤・加算フラグの記録（SupportLog） | 必須 |
| D-02 | 出退勤管理 | 出席/欠席/体験利用/訪問/施設外支援の区分記録 | 必須 |
| D-03 | 加算フラグ記録 | 送迎・食事・医療連携・訪問支援等の日次加算フラグ | 必須 |
| D-04 | 施設外支援記録 | 移行準備支援体制加算の当月日数・累計日数の管理 | 必須 |
| D-05 | 定着支援記録 | 支援実施日（算定日数）・支援レポート共有日の記録 | 必須 |

### 4.3 請求計算機能

| # | 機能名 | 概要 | 優先度 |
|---|--------|------|--------|
| C-01 | 月次加算集計 | SupportLogの日次フラグから月次の加算回数を自動集計 | 必須 |
| C-02 | 基本サービスコード決定 | 事業所概況から適切な基本サービスコードを自動選定 | 必須 |
| C-03 | 加算サービスコード適用 | 加算項目と回数からActionServiceCodeを自動マッピング | 必須 |
| C-04 | 特殊サービスコード適用 | EdgeServiceCode（係数ベース）の自動計算 | 必須 |
| C-05 | 定員超過減算チェック | 3ヶ月平均・日次の定員超過判定と自動減算 | 必須 |
| C-06 | 単位数→金額変換 | 合計単位数×地域区分単価→総費用額の算出（端数切捨て） | 必須 |
| C-07 | 利用者負担額計算 | 1割相当額→上限月額調整→管理結果反映→決定利用者負担額 | 必須 |
| C-08 | 自治体助成額計算 | 市町村独自助成（固定額or率）の計算 | 任意 |
| C-09 | 初期加算判定 | サービス開始日から30日以内の自動判定 | 必須 |
| C-10 | 請求プレビュー | CSV出力前の請求内容確認画面 | 推奨 |

### 4.4 CSV出力機能（国保連提出）

| # | 機能名 | 概要 | 出力ID | 優先度 |
|---|--------|------|--------|--------|
| O-01 | 介護給付費等請求書CSV | 市町村別の請求総括（基本情報+明細情報レコード） | J111 | 必須 |
| O-02 | 介護給付費等明細書CSV | 利用者別の請求明細（基本+日数+明細+集計+契約レコード） | J121 | 必須 |
| O-03 | サービス提供実績記録票CSV | 利用者別の日次実績（基本情報+明細情報レコード） | J611 | 必須 |
| O-04 | 上限額管理結果票CSV | 上限管理結果（基本情報+明細情報レコード） | J411 | 必須 |
| O-05 | 利用者負担額一覧表CSV | 他事業所との負担額調整用 | J511 | 推奨 |
| O-06 | 制御レコード/終端レコード | CSVファイルのヘッダ・フッタ | - | 必須 |

**CSV共通仕様:**
- エンコーディング: Shift_JIS
- 改行コード: CRLF
- 区切り文字: カンマ
- ファイル単位: 事業所ごとに1ファイル
- ファイル内構造: 市町村ごとにグルーピング

### 4.5 PDF出力機能

| # | 機能名 | 概要 | 優先度 |
|---|--------|------|--------|
| P-01 | 介護給付費等請求書PDF | 請求書の帳票出力 | 必須 |
| P-02 | 介護給付費等明細書PDF | 明細書の帳票出力 | 必須 |
| P-03 | サービス提供実績記録票PDF | 実績記録票の帳票出力（就労移行: 様式16, 就労定着: 様式22） | 必須 |
| P-04 | 利用者負担上限額管理結果票PDF | 上限管理結果票の帳票出力 | 必須 |

### 4.6 上限額管理機能

| # | 機能名 | 概要 | 優先度 |
|---|--------|------|--------|
| U-01 | 上限管理対象者判定 | 複数事業所利用かつ上限管理が必要な利用者の自動判定 | 必須 |
| U-02 | 他事業所情報登録 | 他事業所の総費用額・利用者負担額の入力 | 必須 |
| U-03 | 管理結果自動判定 | 全事業所合計 vs 上限月額 → 管理結果(1/2/3)の自動判定 | 必須 |
| U-04 | 管理結果後負担額計算 | 上限超過時の按分計算 | 必須 |
| U-05 | J411 作成区分管理 | 新規(1)/修正(2)/取消(3)の選択・制御 | 必須 |

### 4.7 請求管理機能

| # | 機能名 | 概要 | 優先度 |
|---|--------|------|--------|
| W-01 | 請求ステータス管理 | 作成中→提出済→支払済 / 返戻 / 過誤申立中の状態遷移 | 推奨 |
| W-02 | 請求出力履歴 | 過去の請求出力のスナップショット保存・差分確認 | 推奨 |
| W-03 | スナップショット編集・再出力 | 保存済みスナップショットの修正と再CSV生成 | 推奨 |

### 4.8 返戻・過誤対応機能

| # | 機能名 | 概要 | 優先度 |
|---|--------|------|--------|
| R-01 | 返戻ファイル取り込み | J721（返戻等一覧表CSV）のアップロード・パース | 推奨 |
| R-02 | 返戻事由確認画面 | 返戻事由コード・対象利用者の一覧表示 | 推奨 |
| R-03 | 増減表ファイル取り込み | J711（支払決定増減表CSV）のアップロード・パース | 推奨 |
| R-04 | 再請求CSV生成 | 修正後データでの再請求ファイル生成 | 推奨 |
| R-05 | 過誤申立管理 | 過誤申立のステータス追跡 | 任意 |

### 4.9 バリデーション機能

| # | 機能名 | 概要 | 優先度 |
|---|--------|------|--------|
| V-01 | 出力前必須項目チェック | 仕様書の◎/○ルールに基づく必須フィールド検証 | 必須 |
| V-02 | コード値検証 | サービス種類コード・市町村コード等の妥当性チェック | 必須 |
| V-03 | 整合性チェック | 日数と加算回数の整合、契約支給量超過の警告 | 推奨 |
| V-04 | 金額整合チェック | 明細合計と請求書合計の一致確認 | 必須 |

---

## 5. データベース設計

### 5.1 マスタ系テーブル

```
┌─────────────────────────────────┐
│ base_service_codes              │  基本サービスコードマスタ
├─────────────────────────────────┤
│ id                              │
│ service_code_type    (integer)  │  サービスコード種類
│ service_code_item    (string)   │  サービスコード項目（6桁）
│ name                 (string)   │  サービス内容略称
│ unit                 (integer)  │  単位数
│ effective_date       (date)     │  施行日
│ up_to_date           (boolean)  │  適用中フラグ
│ capacity             (string)   │  定員区分
│ retention_rate       (string)   │  定着率区分
│ designated_employment_transition_support (boolean) │ 指定事業所
│ exceeded_standard_usage_period  (boolean) │ 標準利用期間超過
│ not_created_support_plan (string) │ 計画未作成区分
│ insufficient_counselors  (string) │ 職員不足区分
│ insufficient_service_managers (string) │ 管理責任者不足
│ deleted_at           (datetime) │
└─────────────────────────────────┘

┌─────────────────────────────────┐
│ action_service_codes            │  加算サービスコードマスタ
├─────────────────────────────────┤
│ id                              │
│ service_code_type    (integer)  │  サービスコード種類
│ service_code_item    (string)   │  サービスコード項目（6桁）
│ name                 (string)   │  サービス内容略称
│ unit                 (integer)  │  単位数
│ effective_date       (date)     │  施行日
│ up_to_date           (boolean)  │  適用中フラグ
│ addition_subtraction_basis (string) │ 算定基準(per_day/month/way/once)
│ [30+ boolean/string フラグ]     │  各加算項目の条件フラグ
│ deleted_at           (datetime) │
└─────────────────────────────────┘

┌─────────────────────────────────┐
│ edge_service_codes              │  特殊サービスコードマスタ
├─────────────────────────────────┤
│ id                              │
│ service_code_type    (integer)  │  サービスコード種類
│ service_code_item    (string)   │  サービスコード項目（6桁）
│ name                 (string)   │  サービス内容略称
│ coefficient          (float)    │  加算減算係数
│ effective_date       (date)     │  施行日
│ up_to_date           (boolean)  │  適用中フラグ
│ [各種減算フラグ]                │
│ deleted_at           (datetime) │
└─────────────────────────────────┘

┌─────────────────────────────────┐
│ area_divisions                  │  地域区分単価マスタ
├─────────────────────────────────┤
│ id                              │
│ grade                (string)   │  区分等級（01〜07, 20）
│ unit_price           (float)    │  単価（例: 11.22）
│ service_type         (string)   │  サービス種類
│ year                 (integer)  │  年度
│ up_to_date           (boolean)  │  適用中フラグ
│ deleted_at           (datetime) │
└─────────────────────────────────┘

┌─────────────────────────────────┐
│ municipality_codes              │  市町村コードマスタ
├─────────────────────────────────┤
│ id                              │
│ code                 (string)   │  市町村番号（6桁, チェックディジット含む）
│ prefecture_name      (string)   │  都道府県名
│ name                 (string)   │  市町村名
└─────────────────────────────────┘
```

### 5.2 事業所設定テーブル

```
┌──────────────────────────────────────────┐
│ transition_support_employment_overviews   │  就労移行支援 事業所請求概況
├──────────────────────────────────────────┤
│ id                                       │
│ company_id             (bigint)          │  事業所ID
│ office_number          (string)          │  事業所番号（10桁）
│ area_division          (string)          │  地域区分等級
│ max_capacity           (integer)         │  利用定員
│ retention_rate_over_half_year (string)   │  6ヶ月以上定着率
│ [各種加算・減算の開始日/終了日フラグ]    │  60+カラム
│ deleted_at             (datetime)        │
└──────────────────────────────────────────┘
※ retention_support_employment_overviews は就労定着支援用の同等テーブル
```

### 5.3 利用者請求情報テーブル

```
┌─────────────────────────────────┐
│ service_usage_details           │  利用者別請求明細（就労移行）
├─────────────────────────────────┤
│ id                              │
│ company_id           (bigint)   │
│ member_id            (bigint)   │
│ service_start_date   (date)     │  サービス開始日
│ service_end_date     (date)     │  サービス終了日
│ maximum_fee_amount   (integer)  │  上限月額（0/9300/18600/37200）
│ income_category      (string)   │  所得区分
│ contract_amount      (decimal)  │  契約支給量
│ days_number          (integer)  │  契約日数
│ management_office    (string)   │  管理事業所（own/other）
│ management_result    (string)   │  管理結果
│ [各種加算・助成関連カラム]      │  50+カラム
│ deleted_at           (datetime) │
└─────────────────────────────────┘
※ retention_service_usage_details は就労定着支援用の同等テーブル
```

### 5.4 日次記録テーブル

```
┌─────────────────────────────────┐
│ support_logs                    │  サービス提供記録（日次）
├─────────────────────────────────┤
│ id                              │
│ company_id           (bigint)   │
│ member_id            (bigint)   │
│ kimochi_admin_id     (bigint)   │  記録者
│ report_date          (date)     │  提供日
│ attend_type          (string)   │  出席区分
│ pick_up              (string)   │  送迎区分
│ supply_food          (boolean)  │  食事提供
│ medical_cooperation_system (string) │ 医療連携区分
│ commuting_training   (boolean)  │  通勤訓練
│ emergency_acceptance_addition (boolean) │ 緊急時受入
│ intensive_support_addition (string) │ 集中的支援
│ regional_collaboration_meeting_addition (string) │ 地域連携会議
│ [その他加算フラグ]              │
│ UNIQUE(member_id, report_date)  │
│ deleted_at           (datetime) │
└─────────────────────────────────┘
```

### 5.5 請求管理テーブル（新規）

```
┌─────────────────────────────────┐
│ billing_claims                  │  請求管理 ★NEW
├─────────────────────────────────┤
│ id                              │
│ company_id           (bigint)   │  事業所ID
│ target_month         (string)   │  対象年月（YYYYMM）
│ claim_type           (integer)  │  1:新規 2:再請求
│ status               (integer)  │  0:作成中 1:提出済 2:返戻
│                                 │  3:支払済 4:過誤申立中
│ original_claim_id    (bigint)   │  再請求時の元請求ID
│ submitted_at         (datetime) │  提出日時
│ returned_at          (datetime) │  返戻日時
│ created_at           (datetime) │
│ updated_at           (datetime) │
└─────────────────────────────────┘

┌─────────────────────────────────┐
│ billing_return_records          │  返戻明細 ★NEW
├─────────────────────────────────┤
│ id                              │
│ billing_claim_id     (bigint)   │
│ member_id            (bigint)   │
│ service_type_code    (string)   │  サービス種類コード
│ service_month        (string)   │  サービス提供年月
│ return_reason_code   (string)   │  返戻事由コード（4桁）
│ return_reason_detail (text)     │  返戻事由内容
│ municipality_code    (string)   │  市町村番号
│ recipient_number     (string)   │  受給者証番号
│ created_at           (datetime) │
│ updated_at           (datetime) │
└─────────────────────────────────┘

┌─────────────────────────────────┐
│ nhif_received_files             │  国保連受信ファイル ★NEW
├─────────────────────────────────┤
│ id                              │
│ company_id           (bigint)   │
│ file_type            (string)   │  J711/J721/J7A1等
│ received_month       (string)   │  受付年月（YYYYMM）
│ file_name            (string)   │  ファイル名
│ imported_at          (datetime) │  取り込み日時
│ created_at           (datetime) │
│ updated_at           (datetime) │
└─────────────────────────────────┘

┌─────────────────────────────────┐
│ billing_output_histories        │  請求出力履歴（既存+拡張）
├─────────────────────────────────┤
│ id                              │
│ company_id           (bigint)   │
│ target_month         (string)   │
│ output_format        (string)   │  csv/pdf
│ output_type          (string)   │  nursing/service/upper_limit
│ creation_category    (integer)  │  作成区分 1:新規 2:修正 3:取消 ★NEW
│ billing_claim_id     (bigint)   │  請求管理への参照 ★NEW
│ snapshots            (json)     │  暗号化スナップショット
│ created_at           (datetime) │
│ updated_at           (datetime) │
└─────────────────────────────────┘
```

### 5.6 ER図（請求ドメイン）

```mermaid
erDiagram
    companies ||--o{ transition_support_employment_overviews : "事業所概況"
    companies ||--o{ retention_support_employment_overviews : "事業所概況"
    companies ||--o{ members : "所属"
    companies ||--o{ support_logs : "提供記録"
    companies ||--o{ billing_claims : "請求"
    companies ||--o{ billing_output_histories : "出力履歴"
    companies ||--o{ nhif_received_files : "受信ファイル"

    members ||--o{ support_logs : "日次記録"
    members ||--o| service_usage_details : "請求情報"
    members ||--o| retention_service_usage_details : "請求情報(定着)"
    members ||--o| profile_transition_supports : "プロフィール"
    members ||--o| profile_retention_supports : "プロフィール(定着)"

    billing_claims ||--o{ billing_return_records : "返戻明細"
    billing_claims ||--o{ billing_output_histories : "出力"
    billing_claims ||--o| billing_claims : "再請求→元請求"

    base_service_codes }o--|| area_divisions : "単価参照"
    action_service_codes }o--o{ support_logs : "加算フラグ"
    edge_service_codes }o--|| transition_support_employment_overviews : "事業所設定"

    service_usage_details }o--o{ other_offices : "他事業所情報"

    companies {
        bigint id PK
        string name
        boolean billings_enabled
    }

    members {
        bigint id PK
        string encrypted_email
        string encrypted_name
    }

    support_logs {
        bigint id PK
        bigint company_id FK
        bigint member_id FK
        date report_date
        string attend_type
        string pick_up
        boolean supply_food
        string medical_cooperation_system
    }

    service_usage_details {
        bigint id PK
        bigint company_id FK
        bigint member_id FK
        integer maximum_fee_amount
        string management_office
        string management_result
    }

    base_service_codes {
        bigint id PK
        string service_code_item
        integer unit
        string capacity
        string retention_rate
        boolean up_to_date
    }

    action_service_codes {
        bigint id PK
        string service_code_item
        integer unit
        string addition_subtraction_basis
        boolean up_to_date
    }

    edge_service_codes {
        bigint id PK
        string service_code_item
        float coefficient
        boolean up_to_date
    }

    area_divisions {
        bigint id PK
        string grade
        float unit_price
        string service_type
        boolean up_to_date
    }

    billing_claims {
        bigint id PK
        bigint company_id FK
        string target_month
        integer claim_type
        integer status
        bigint original_claim_id FK
    }

    billing_return_records {
        bigint id PK
        bigint billing_claim_id FK
        bigint member_id FK
        string return_reason_code
    }

    billing_output_histories {
        bigint id PK
        bigint company_id FK
        string target_month
        string output_type
        integer creation_category
        json snapshots
    }

    nhif_received_files {
        bigint id PK
        bigint company_id FK
        string file_type
        string received_month
    }

    transition_support_employment_overviews {
        bigint id PK
        bigint company_id FK
        string office_number
        string area_division
        integer max_capacity
    }

    other_offices {
        bigint id PK
        bigint service_usage_detail_id FK
        integer total_amount
        integer burden_amount
    }

    profile_transition_supports {
        bigint id PK
        bigint member_id FK
        string city_number
        string beneficiary_number
    }
```

---

## 6. CSVレコードレイアウト（主要インタフェース）

### 6.1 J111 介護給付費等請求書

| レコード種別 | フィールド | 型 | バイト数 | 説明 |
|---|---|---|---|---|
| 01 基本情報 | 交換情報識別番号 | 英数 | 4 | "J111" |
| | サービス提供年月 | コード | 6 | YYYYMM |
| | 市町村番号 | コード | 6 | チェックディジット含む |
| | 事業所番号 | 英数 | 10 | |
| | 請求金額 | 数値 | 10 | |
| | 小計（件数/単位数/費用合計/給付費/利用者負担額） | 数値 | 各6-10 | |
| | 合計（同上） | 数値 | 各6-10 | |
| 02 明細情報 | サービス種類コード | 英数 | 2 | 43:就労移行 47:就労定着 |
| | 件数/単位数/費用合計/給付費請求額/利用者負担額 | 数値 | 各6-10 | |

### 6.2 J121 介護給付費等明細書

| レコード種別 | 主要フィールド | 説明 |
|---|---|---|
| 01 基本情報 | 受給者証番号、地域区分、障害支援区分、上限月額、管理結果、給付単位数、総費用額、決定利用者負担額、給付費 | 利用者1名分の総括 |
| 02 日数情報 | サービス種類コード、開始/終了年月日、利用日数 | |
| 03 明細情報 | サービスコード（6桁）、単位数、回数、サービス単位数 | コード別明細 |
| 04 集計情報 | サービス利用日数、給付単位数、単位数単価、総費用額、負担額、給付費 | サービス種類別集計 |
| 05 契約情報 | 決定サービスコード、契約支給量、契約開始/終了年月日 | |

### 6.3 J611 サービス提供実績記録票

| レコード種別 | 主要フィールド | 説明 |
|---|---|---|
| 01 基本情報 | 様式種別番号(1501:就労移行/2201:就労定着)、送迎回数、食事提供回数、算定日数、施設外支援日数、各種加算回数 | 月次集計 |
| 02 明細情報 | 日付、サービス提供の状況、送迎加算(往/復)、食事提供、施設外支援、医療連携、算定日数フラグ | 日次明細 |

### 6.4 J411 利用者負担上限額管理結果票

| レコード種別 | 主要フィールド | 説明 |
|---|---|---|
| 01 基本情報 | 作成区分(1:新規/2:修正/3:取消)、上限月額、管理結果(1/2/3)、総費用額合計、利用者負担額合計 | |
| 02 明細情報 | 項番、事業所番号、総費用額、利用者負担額、管理結果後負担額 | 事業所別明細 |

---

## 7. 既存システムとのギャップ一覧

| # | ギャップ | 重大度 | 現状 | 対応方針 |
|---|---------|--------|------|----------|
| GAP-1 | Shift_JISエンコーディング未対応 | 高 | UTF-8出力 | CSV生成時にエンコーディング変換追加 |
| GAP-2 | J411作成区分コードのハードコード | 高 | 1:新規のみ | 修正(2)/取消(3)の選択UI+ロジック追加 |
| GAP-3 | J511 利用者負担額一覧表 未実装 | 中 | 未実装 | 新規テーブル+CSV出力機能追加 |
| GAP-4 | 返戻・過誤・再請求ワークフロー未実装 | 中 | スナップショット再出力のみ | billing_claims+返戻取込+再請求フロー追加 |
| GAP-5 | 上限管理結果票PDF未実装 | 中 | 501返却 | Prawn/wicked_pdfでPDF生成実装 |
| GAP-6 | 国保連受信データ取り込み未実装 | 低 | 未実装 | J711/J721パーサー+管理画面追加 |
| GAP-7 | R6.4新加算のCSVマッピング未確認 | 中 | DB対応済、CSV未確認 | CSV出力コードの確認・修正 |

---

## 8. 改修ロードマップ

### Phase 1: 基盤修正（1-2スプリント）
1. CSV出力のShift_JIS対応
2. J411 作成区分コード対応（修正/取消）
3. 上限額管理結果票PDF実装

### Phase 2: ワークフロー拡充（2-3スプリント）
4. 請求管理テーブル（billing_claims）追加
5. 返戻ファイル取り込み（J721パーサー）
6. 再請求CSV生成フロー
7. 利用者負担額一覧表（J511）実装
8. 増減表取り込み（J711パーサー）

### Phase 3: 品質・仕様準拠（1-2スプリント）
9. R6.4新加算フィールドのCSVマッピング確認・修正
10. 出力前バリデーション実装
11. テスト拡充（国保連取り込みツール受入テスト含む）
