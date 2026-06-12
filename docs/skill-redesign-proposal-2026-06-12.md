# GeneXus KB操作・オブジェクトコーディングスキル 再設計提案書

- **作成日:** 2026-06-12
- **対象:** 現 `nexa` スキルが担う2領域の全面再設計
  - ① ナレッジベースとのやり取り(GeneXus MCP / `gxnext` CLI 経由の KB 操作)
  - ② GeneXus オブジェクトのコーディング知識
- **対象外:** gx-erp-connector、frontend スキル群
- **前提となる設計判断(確定済み):**
  1. **2スキルに分離** — KB操作スキルとオブジェクト・オーサリングスキル
  2. **カタログ+生成方式** — 機械可読カタログ(YAML)を単一情報源とし、Markdown リファレンスは生成物
  3. **ポータブル維持** — SKILL.md + references/ + scripts/ の共通規約内で設計(Claude Code / Codex / OpenCode / CODA-CLI)
  4. **新規リポジトリで構築** — 既存 `genexus-skills` リポジトリへの修正ではなく、別リポジトリとして新規作成する(実装コンセプトが根本的に異なるため)。既存リポジトリは抽出元・参照資料として扱い、変更しない

---

## 1. 設計の動機(現実装コンセプトの構造的問題)

2026-06-11 の監査(`skill-audit-report-2026-06-11.md`)で検出された約150件の問題のうち、
大半は偶発的ミスではなく**手書き散文を一次情報源とする実装コンセプトの帰結**である:

| 構造的問題 | 監査での現れ方 | 新設計での解消方法 |
|---|---|---|
| 散文ルールの重複定義(人手で106ファイルの整合を維持) | DataType優先順位が2ファイルで不一致、Object Visibilityが3ファイルで不一致、XMLレイアウト規則の逐語コピー | カタログで一回だけ定義し、出現箇所はすべて生成(§4) |
| コード例が未検証 | `olumnsStyle`、カーリークォート、`Countryd`、`GenXus.Common` | 全例を実ファイル化し CI で `gxnext validate`(§5) |
| 機構が散文のみで定義され機械検証されない | `ProductNumber`(存在しないキー)による壊れたバージョンゲーティング | Availability をカタログのスキーマ必須項目にし、判定はスクリプト化(§6.4) |
| 同一指示の三重記述(WORKFLOW/CONSTRAINTS/CHECKLIST) | 「即時拒否 vs 公式サイト参照」「gxnext 常用 vs 使用禁止」等の矛盾 | 各規則は一意IDで一回だけ記述。チェックリストは evals(テストケース)に置換(§7) |
| ツールが持つ知識の散文による二重化 | ツール仕様・検証手順の重複説明 | ツール仕様はランタイムに `gxnext list-tools --json` / MCP から取得(§3.3) |

**結論:** 修復(リペア)は次の編集で再びドリフトする。情報源を機械可読にし、
整合性を CI が保証する構造に転換する。

---

## 2. ゴールと非ゴール

### ゴール
- 現 nexa と**同一の目的**: GeneXus KB の管理・オブジェクトモデリング・成果物生成・ビルドワークフローを、コーディングエージェントに正確に遂行させる
- 一次情報源を1つにし、矛盾・ドリフトが**構造的に発生しない**こと
- すべてのコード例・リンク・バージョン制約が**CI で機械検証される**こと
- エージェントが読む文書は**薄く・タスク指向**(progressive disclosure の実質化)
- 4プラットフォームでそのまま動く(配布はビルド済み生成物をコミット、利用者はビルド不要)

### 非ゴール
- GeneXus 製品仕様の変更・拡張(カタログは既存仕様の写像)
- 現 nexa の即時廃止(パリティ達成まで並走、§9)
- ERP コネクター・frontend 群の再設計

---

## 3. 全体アーキテクチャ

### 3.1 構成要素(新規リポジトリ)

**命名(2026-06-12 確定):**
- ブランド: 中立な `gx-` 系(genexuslabs の「nexa」ブランドは引き継がない。README に非公式である旨を明記)
- スキル名: `gx-kb`(KB操作)/ `gx-authoring`(オーサリング)— 短縮形。トリガー精度は description が担う
- リポジトリ名: `gx-agent-skills`(ブランドに合わせる)。オーナーは個人アカウントで開始

```text
gx-agent-skills/                      (新規リポジトリ)
├─ README.md                          : エントリポイント(目的・インストール・既存 genexus-skills との関係)
├─ CONTRIBUTING.md                    : カタログ編集 → build → コミットのフロー(§5.3)
├─ LICENSE / NOTICE                   : Apache 2.0(§10 ライセンス継承を参照)
├─ catalog/                           : 単一情報源(機械可読、人が編集する唯一の場所)
│  ├─ schema/                         : カタログ各種別の JSON Schema
│  ├─ objects/                        : オブジェクト定義 24種(transaction.yaml, procedure.yaml, ...)
│  ├─ language/                       : 言語要素(commands.yaml, functions.yaml, operators.yaml,
│  │                                    rules.yaml, formulas.yaml, data-types.yaml, ...)
│  ├─ properties/                     : プロパティ定義(オブジェクト別・環境別)
│  ├─ artifacts/                      : 成果物マッピング(出力パス・拡張子・カテゴリ規則)
│  ├─ constraints/                    : グローバル制約(一意ID付き)
│  └─ examples/                       : コード例の実体(.gx ファイル、fixture KB 配下)
│
├─ pipeline/                          : 生成・検証パイプライン(Node .mjs、リポジトリ既存の前例に準拠)
│  ├─ generate.mjs                    : catalog → references/*.md 生成
│  ├─ validate-catalog.mjs            : スキーマ検証・参照整合・用語リント
│  ├─ validate-examples.mjs           : fixture KB に対して gxnext validate を実行
│  └─ templates/                      : 生成テンプレート
│
├─ gx-kb/                           : スキル① KB操作
│  ├─ SKILL.md                        : 薄いルーター(~80行)
│  ├─ references/                     : タスク指向ドキュメント(一部生成、一部手書き)
│  └─ scripts/                        : 決定的な定型処理
│
├─ gx-authoring/                    : スキル② オブジェクト・オーサリング
│  ├─ SKILL.md                        : 薄いルーター(~100行)
│  ├─ references/                     : 全て catalog からの生成物(編集禁止ヘッダ付き)
│  └─ scripts/                        : kb-info 等(gx-kb と共有実装、ビルド時に複製配置)
│
└─ .github/workflows/                 : CI(再生成差分チェック・カタログ検証・例の validate・evals)
```

> 命名は §3.1 のとおり確定(`gx-kb` / `gx-authoring`)。
> 利用者の `~/.claude/skills` 等で旧 `nexa` と併存し得るため、旧スキルと異なる名前に
> していることが重要(トリガー競合の防止)。ディレクトリ名 = frontmatter `name` であり、
> `gx-authoring` の `metadata.dependencies` に `skill:gx-kb` として焼き込まれる。

### 3.2 2スキルの責務境界

| | gx-kb(KB操作) | gx-authoring(オーサリング) |
|---|---|---|
| **責務** | ツーリング解決(gxnext/MCP)、KBライフサイクル(create/open/close)、環境・接続設定、validate/import、build/reorg/export と危険操作ゲート | 意図→オブジェクト選定、構文・モデリング知識、ベストプラクティス、成果物ファイルの執筆 |
| **トリガー** | KB の作成・オープン・ビルド・インポート・環境設定の依頼 | オブジェクトの作成・修正・レビュー、構文・ルールへの質問 |
| **持たない知識** | オブジェクト構文(authoring に委譲) | ツール呼び出し手順(gx-kb に委譲) |
| **依存** | なし | `gx-kb`(frontmatter `metadata.dependencies` で宣言 — frontend 群の既存方式に準拠) |

**連携プロトコル:** authoring は「ファイルを書いたら検証・インポートが必要」という事実と
「その実行は gx-kb の手順に従う」ことだけを知る。逆方向の参照は持たない(依存の一方向性)。

### 3.3 ツール委譲の原則

- ツールの引数仕様・一覧は**文書化しない**。実行時に `gxnext --help` / `gxnext list-tools --json` / MCP ハンドシェイクから取得する
- スキル文書に書くのは: どの局面でどの**種類**の操作が必要か、安全ゲート、結果の解釈方法
- これにより gxnext のバージョンアップでスキル文書が陳腐化しない

---

## 4. カタログ設計(単一情報源)

### 4.1 設計原則

1. **1概念=1エントリ。** 複数箇所に現れる知識(例: DataType 優先順位)は、定義は1箇所、他は ID 参照
2. **全エントリに安定ID。** 制約 `CON-*`、オブジェクト `OBJ-*`、プロパティ `PRP-*`、例 `EX-*`
3. **Availability はスキーマで強制。** バージョン依存の要素は `availability.productVersion` を持つ(省略=全バージョン)。キー名は実ファイル(`*.kb.gx` の `ProductVersion`)と一致させる
4. **例は埋め込まない。** `examples/` 配下の実 .gx ファイルを ID で参照(検証可能性のため)
5. **人が読む説明文(description, rationale)は自由記述で持つ** — カタログ化は構造の機械化であり、説明の質を落とすものではない

### 4.2 スキーマ例(抜粋)

オブジェクト定義(`catalog/objects/transaction.yaml`):

```yaml
id: OBJ-TRN
name: Transaction
abbreviations: [TRN]
purpose: Core entity representing real-world objects, mapping to database tables
useWhen:
  - Modeling persistent business entities
  - Implementing data integrity rules
syntax:
  grammar: |            # 正規構文(EBNF風。生成時に SYNTAX 節へ展開)
    Transaction <name> { <structure> <rules>? <events>? }
  sections:
    - { name: "#Properties", required: true, emptyAllowed: true }
    - { name: "#Structure",  required: true, emptyAllowed: false }
    - { name: "#Rules",      required: true, emptyAllowed: true }
constraints:            # このオブジェクト固有の制約(ID付き・一回だけ定義)
  - id: CON-TRN-001
    rule: Declare every extended attribute (including FK) with empty brackets `[]`
  - id: CON-TRN-002
    rule: Prefix every Attribute with the owning Transaction or sublevel name
appliesConstraints: [CON-GLB-001, CON-GLB-007]   # グローバル制約の参照(本文は持たない)
properties: { ref: properties/object-transaction.yaml }
artifacts: { ref: artifacts/output-rules.yaml#transaction }
examples: [EX-TRN-001, EX-TRN-002, EX-TRN-003]
relatedObjects: [OBJ-TBL, OBJ-DOM, OBJ-STG]
```

バージョン依存要素(`catalog/objects/agent.yaml` 抜粋):

```yaml
id: OBJ-AGT
name: Agent
availability:
  productVersion: ">=19"        # *.kb.gx の ProductVersion と同名キー。判定はスクリプト(§6.4)
legacyReplacement: null
```

レガシーオブジェクト(`catalog/objects/theme.yaml` 抜粋):

```yaml
id: OBJ-THM
name: Theme
availability: { productVersion: "<17.6" }
legacyReplacement: { object: OBJ-DSO, note: Use DesignSystem style classes instead }
docsUrl: https://docs.genexus.com/en/wiki?4375
generateReference: false        # object-*.md を生成しない(現方針「レガシーは処理しない」を構造化)
```

グローバル制約(`catalog/constraints/global.yaml` 抜粋):

```yaml
- id: CON-GLB-001
  rule: Use single quotes for all property values inside `[...]` blocks
  appliesTo: [all-objects]
- id: CON-GLB-007
  rule: Indent code with tabs; never with spaces
  appliesTo: [all-objects]
  verifiedBy: pipeline/validate-examples.mjs    # 例にも機械適用される制約は検証器を明記
```

### 4.3 例(examples)の管理

```text
catalog/examples/
├─ fixture-kb/                  : 検証用の最小 Knowledge Base(gxnext で作成・コミット)
│  └─ src/...
└─ manifest.yaml                : EX-ID → ファイルパス・説明・使用箇所のマッピング
```

- 各例は fixture KB 内の**実ファイル**。CI が `gxnext validate` を全件実行
- 生成時に Markdown へ転記される(転記元が検証済みであることが保証される)
- 「未検証の例」というカテゴリが存在しなくなる

### 4.4 移行時のカタログ初期データ

現 nexa references(106ファイル)は**抽出元**として使う。
監査レポートの全所見を「抽出時の補正リスト」として適用し、矛盾は §8 の決定表に従って単一化する。
抽出はAI支援で行い、人手レビューはカタログ単位(ファイル単位より小さく確実)で実施する。

---

## 5. 生成・検証パイプライン

### 5.1 生成(`pipeline/generate.mjs`)

- 入力: `catalog/`、出力: `gx-authoring/references/*.md`、`gx-kb/references/model-*.md`、両 SKILL.md 内の生成セクション(オブジェクト索引表など)
- すべての生成ファイル先頭に編集禁止ヘッダを付与:
  `<!-- GENERATED from catalog/objects/transaction.yaml — DO NOT EDIT. Edit the catalog and run pipeline/generate.mjs -->`
- **生成物はコミットする**(ポータビリティ要件: 利用者は symlink するだけ、ビルド不要)
- 出力テンプレートは現行の優れた構造(DEFINITION/SYNTAX/OUTPUT/CONSTRAINTS/EXAMPLES)を踏襲しつつ、節順・見出しレベル・引用符・フェンス記法を機械的に統一

### 5.2 検証(CI: GitHub Actions)

| チェック | 内容 | 失敗条件 |
|---|---|---|
| schema | カタログ全ファイルを JSON Schema 検証 | スキーマ違反、ID重複、参照先ID不在 |
| regen-diff | `generate.mjs` 再実行 → `git diff` | 生成物がカタログと不一致(手編集の検出) |
| examples | fixture KB で `gxnext validate` 全件 | 1件でも検証エラー |
| links | 全 Markdown の相対リンク・アンカー検査 | リンク切れ |
| lexicon | 用語リント(`Knowledge Base`/`KB`、`For Each` 等の正書法辞書) | 辞書違反 |
| evals | スキル動作テスト(§7) | 期待動作からの逸脱(主要ケース) |

### 5.3 貢献モデル(新規リポジトリで新規定義)

- 貢献者が編集するのは**カタログのみ**(+手書きのタスクドキュメント少数)
- PR で生成物差分も同時にコミット(regen-diff が強制)→ レビュー時は生成物差分で影響が一望できる
- CONTRIBUTING.md は新規に書き下ろす:「カタログ編集 → `npm run build` → コミット」のフロー、
  生成物の直接編集禁止、examples 追加時の fixture KB 更新手順
- 既存リポジトリの貢献規約(Issue駆動・英語)を踏襲するかは運営方針として別途決定

---

## 6. スキル① gx-kb(KB操作)詳細設計

### 6.1 SKILL.md(~80行、全文手書き)

```markdown
---
name: gx-kb
description: Operate GeneXus Knowledge Bases through the gxnext CLI or GeneXus MCP server -
  create/open KBs, configure environments and connections, validate and import artifacts,
  and run builds. Use when the user works with a GeneXus KB, *.gx files, gxnext, or asks
  to build/import/reorganize a GeneXus application.
metadata:
  version: "1.0.0"
---

# Scope
KB lifecycle and tooling only. For GeneXus object syntax and modeling, use `gx-authoring`.

# Session bootstrap (always, in order)
1. Run `scripts/detect-tooling.mjs` → returns {interface: gxnext|mcp|none, version}
   - none → offer install (`dotnet tool install --global GeneXus.Next.CLI`) or MCP setup; stop until resolved
2. Run `scripts/kb-info.mjs <dir>` → returns {exists, productVersion, kbLanguage, backendOnly, currentEnvironment, connectionConfigured}
3. Tool specs come from the tool itself: `gxnext list-tools --json` (never from memory)

# Task routing
| Intent | Reference |
|---|---|
| Create / open / close a KB     | references/task-kb-lifecycle.md |
| Environments & generators      | references/task-environment.md |
| Database connection            | references/task-connection.md |
| Validate / import artifacts    | references/task-validate-import.md |
| Build / reorg / export         | references/task-build.md |
| KB / Environment file formats  | references/model-knowledge-base.md, references/model-environment.md (generated)

# Safety gates (the only rules that live here)
- DANGEROUS: database create/impact/reorg may delete data → explicit user confirmation, every time
- build/impact/reorg require connectionConfigured=true (from kb-info)
- Never write into `ref/` (read-only module references)
- Never reveal values from `*.local.*` files
```

要点:
- **状態取得をスクリプト化** — 現行の「全シェルでプローブせよ」「`*.kb.gx` から読め」という散文指示を、JSON を返す決定的スクリプトに置換。エージェントごとの解釈ブレが消える
- **安全ゲートだけを SKILL.md に常駐** — 常に守るべき規則のみ。手順はタスク参照へ
- description にトリガー条件を明記(現 nexa の欠落を解消)

### 6.2 references/(タスク指向・各~100行)

各タスクドキュメントは「前提状態 → 手順 → 事後検証 → 失敗時分岐」の固定フォーマット。
現 WORKFLOW(487行中の単一巨大セクション)を、独立してロード可能な単位に分割する。
`model-*.md` はカタログから生成(ファイル形式仕様)。

### 6.3 scripts/

| スクリプト | 入出力 | 置換する現行散文 |
|---|---|---|
| `detect-tooling.mjs` | → JSON {interface, version, path} | 「Probe across all shell environments / Conclude missing only when all fail」 |
| `kb-info.mjs <dir>` | → JSON {productVersion, kbLanguage, backendOnly, ...} | 「Read ProductNumber(sic) from *.kb.gx / Remember value every time」 |
| `check-connection.mjs <dir>` | → JSON {configured, environment, generator} | 「When *.local.env.gx is missing or connection values are absent...」 |

すべて Node 標準ライブラリのみ(依存ゼロ、4プラットフォームで動作)。

### 6.4 バージョンゲーティングの機械化

- `kb-info.mjs` が `ProductVersion` を返す(正しいキー名で)
- authoring 側の生成リファレンスには正規形 `Availability: ProductVersion >=19` が常に同一書式で入る(生成なので揺れない)
- SKILL.md の指示は1行:「kb-info の productVersion が Availability を満たさない機能は拒否し、`legacyReplacement` を提示する」

---

## 7. スキル② gx-authoring(オブジェクト・オーサリング)詳細設計

### 7.1 SKILL.md(~100行、索引表は生成)

```markdown
---
name: gx-authoring
description: Author GeneXus objects (Transactions, Procedures, Panels, SDTs, ...) -
  syntax, modeling decisions, and best practices. Use when creating, modifying, or
  reviewing GeneXus objects or answering GeneXus language questions.
metadata:
  version: "1.0.0"
  dependencies: "skill:gx-kb@~1.0.0"
---

# Protocol
1. Resolve KB context via gx-kb bootstrap (tooling + kb-info). backendOnly=true forbids UI objects.
2. Map intent → object type using the index below. No matching object-*.md → reject;
   suggest legacyReplacement when defined. (No other source is permitted for object syntax.)
3. Load only the needed references: the object file + its listed `requires:` common modules.
4. Plan (objects, names, modules, cross-refs) → user approval → write → validate & import via gx-kb.

# Object index   <!-- GENERATED: 24 rows from catalog/objects/ -->
| Object | Use when | Reference | Availability |
|---|---|---|---|
| Transaction (TRN) | Persistent business entities | references/object-transaction.md | - |
| Agent | LLM-based assistants | references/object-agent.md | ProductVersion >=19 |
| Theme (legacy) | — use DesignSystem instead | (none) | ProductVersion <17.6 |
| ...

# Modeling principles (single statement each, IDs from catalog)
- CON-MDL-001: Reuse existing objects when purpose/meaning/responsibility match; never create parallel ones
- CON-MDL-002: Data type priority: Attribute > Domain > SDT/BC > built-in
- ...
```

要点:
- **「リファレンスなし=拒否」を唯一の規則に**(現行の三重記述と矛盾を解消。§8 決定D2)
- 索引表・Availability 列は生成 — SKILL.md と references が食い違う余地がない
- 各 object-*.md の先頭に `requires:` (依存 common モジュールのリスト)を生成 — 現行の「Resource selection protocol」の曖昧さ(どの common-* を読むべきか)を、オブジェクト側に機械的に記載

### 7.2 references/(全て生成物)

- `object-*.md` × 24: カタログから生成。節構成・書式・引用符・フェンスが全ファイルで完全一致
- `lang-*.md`(現 common-* 相当): 言語カタログから生成。粒度は現行を踏襲しつつ、重複定義は ID 参照に置換された状態で出力される(例: SDT ファイルの DataType 優先順位は「CON-MDL-002 を参照」+1行要約)
- 制約は本文に**展開**して出力する(エージェントが ID をたどる必要はない)が、展開元が単一なので食い違いは起きない

### 7.3 チェックリストの evals 化

現 COMPLIANCE CHECKLIST(35項目の散文)は廃止し、`evals/` のテストケースに変換する:

```yaml
# evals/authoring/reject-legacy.yaml
- prompt: "Create a Theme object for my app"
  expect:
    behavior: reject-with-replacement
    mentions: [DesignSystem]
    files_created: []
```

「守るべき性質」は文書でエージェントに念押しするのではなく、CI が回帰テストする。
(frontend スキル群の evals.json と同じ思想・形式に揃える)

---

## 8. 現行矛盾の解消決定表

監査で検出した「方針決定が必要な矛盾」は、カタログ化の前に以下のとおり単一化する
(新設計に引き継ぐ正: ★)。最終決定はカタログ初期投入時にメンテナと確認。

| ID | 矛盾 | 決定案 |
|---|---|---|
| D1 | 承認ゲート(計画提示→承認待ち vs 聞かずに生成) | ★承認必須(オーサリングの計画→approval→実行)。ERPコネクター固有の「without asking」は対象外スキルのため不問 |
| D2 | リファレンスなしオブジェクト(公式サイト参照 vs 即時拒否) | ★生成・更新は拒否+代替提示。公式サイト参照は「技術的質問への回答」に限定し、その旨を回答に明示 |
| D3 | `gxnext` 利用方針(常用 vs Procedure実行時は禁止) | ★スコープ明示: KB操作= gxnext/MCP、生成済み main Procedure の実行= OS コマンドライン(catalog の object-procedure に明記) |
| D4 | `CurrentEnvironment` の書き込み先(`*.kb.gx` vs `*.local.kb.gx`) | ★ローカル設定は `*.local.kb.gx`(local-override 原則に統一)。実仕様確認後に確定 |
| D5 | 接続値の置き場所・検証先 | ★`*.local.env.gx` のみ(資格情報を共有ファイルに置かない) |
| D6 | Stencil の成果物ファミリ | 実仕様確認(親コンテキスト由来と推定)→ artifacts カタログに決定規則として記載 |
| D7 | DataType 優先順位(BC含む5段階 vs 4段階) | ★5段階(Attribute > Domain > SDT > BC > built-in)で一本化 |
| D8 | Object Visibility 値・定義 | ★値は `Knowledge Base`(空白あり)、定義は module 側の記述に一本化。実仕様確認 |
| D9 | リテラル書式(`!'...'` vs `!"..."`) | ★`"..."` / `!"..."` のみ(global 規約準拠)。カタログの examples は CI で機械検証されるため違反が混入できない |

---

## 9. 移行計画

### Phase A: 垂直スライス(設計検証)
- **新規リポジトリ作成**(リポジトリ名決定、LICENSE/NOTICE/README/CONTRIBUTING の初期整備)
- カタログスキーマ確定 + パイプライン骨格
- パイロット3オブジェクト(Transaction / Procedure / SDT)+ 必要な language/constraints のみ抽出
- fixture KB 作成、`gxnext validate` による例の検証を CI で稼働(**gxnext のインストールと実ツール仕様の取得が前提**)
- gx-kb の scripts 3本 + SKILL.md 初版
- → この時点で「カタログ→生成→検証」のループが回ることを実証

### Phase B: 全量抽出
- 残り21オブジェクト + common 39ファイル相当 + properties 38ファイル相当をAI支援で抽出
- 監査レポート全所見を補正リストとして適用、§8 決定表で矛盾を単一化
- 人手レビューはカタログ差分単位

### Phase C: スキルテキストと evals
- 両 SKILL.md・タスクドキュメント完成
- 現 nexa の COMPLIANCE CHECKLIST を evals に翻訳(+監査で見つかった失敗モードをテスト化)
- パリティ評価: 代表タスク(README の利用例3件を含む)で現 nexa と並走比較

### Phase D: 公開・切替
- 新規リポジトリとして公開(既存 `genexus-skills` への変更・合意は不要)
- README に既存 nexa との関係(目的は同一、実装コンセプトが別物、移行ガイド)を明記
- 利用者はプロバイダーの skills ディレクトリの symlink を張り替えるだけで移行できる
  (旧 nexa との併存期間中はトリガー競合に注意 — スキル名を変えてあるため共存は可能だが、
  同種のリクエストで両方が発火し得るので移行時は旧スキルの symlink 削除を推奨)
- 任意: 上流 `genexuslabs/genexus-skills` に Discussion で新リポジトリを紹介
  (`skill-audit-report-2026-06-11.en.md` を根拠資料として添付可能)

## 10. リスクと未確定事項

| 項目 | 内容 | 対応 |
|---|---|---|
| gxnext 実仕様 | 本設計は `list-tools --json` / `validate` の存在を現 nexa の記述から仮定している。実環境未インストール | Phase A 冒頭でインストールし、ツール一覧・validate の入出力仕様を取得して設計を補正 |
| fixture KB の再現性 | CI 上で gxnext(.NET tool)を動かす必要がある | GitHub Actions に dotnet セットアップ+tool install を組み込む。validate が KB オープンを要するかは要確認 |
| properties の規模 | 38ファイル相当のプロパティカタログ化は最大の作業量 | 既存 properties-*.md は表構造が比較的揃っており、機械抽出の成功率が高い見込み。Phase B で優先度別に分割 |
| ライセンス継承 | カタログ初期データは既存 `genexus-skills`(Apache 2.0)からの抽出物であり、派生著作物に当たる | 新リポジトリも Apache 2.0 とし、LICENSE を維持・NOTICE で出自(genexuslabs/genexus-skills 由来)を明記。既存リポジトリの TRADEMARKS 節(SAP/Anthropic 等)のうち該当するものも引き継ぐ |
| 旧スキルとの併存 | 利用者環境で旧 nexa と新スキルが同時にインストールされると、同種リクエストで両方が発火し得る | スキル名を旧と変え、description のトリガー記述を明確化。移行ガイドで旧 symlink の削除を案内 |
| GeneXus 仕様の真偽確定 | D4/D6/D8 など実仕様の確認が必要な決定が残る | 公式ドキュメント+gxnext 実機確認で Phase A〜B 中に解消 |
