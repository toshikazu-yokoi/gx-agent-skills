# GeneXus Skills リポジトリ 内容監査レポート

- **実施日:** 2026-06-11
- **対象:** `genexus-skills` リポジトリ全体(nexa / gx-erp-connector / frontend 4スキル)
- **手法:** 4並列の深掘り監査(nexa SKILL.md 整合性、nexa references 全106ファイル、gx-erp-connector 全ファイル、frontend 4スキル)+ リポジトリ全体の相対リンク機械チェック

---

## 総括

| 重大度 | 件数(概数) | 性質 |
|---|---|---|
| 高 | 13 | エージェント挙動を不定にする指示の矛盾、構文エラー級のコード例誤り、機能しない仕様(`ProductNumber`、`INT4→Numeric(4.0)` 等) |
| 中 | 約50 | 規約と例の不一致、重複定義の食い違い、命名規約の分裂、TODO残存 |
| 低 | 約85 | タイポ、形式不統一、行末空白、言語混在 |

リポジトリの骨格は堅牢:
- 必須セクション(DEFINITION/SYNTAX/OUTPUT/CONSTRAINTS/EXAMPLES + global-* 取り込み)は全 object-*/model-* ファイルで遵守(欠落ゼロ)
- placeholder(TODO/TBD/FIXME)は nexa では**ゼロ**(frontend の Mercury のみ12ファイルに残存)
- nexa→references、gx-erp-connector→nexa のクロスリンクはほぼ全件健全

---

# 第1部: nexa/SKILL.md 監査結果

## 検証サマリ
- SKILL.md から `references/` への全リンク(model 2件、object 24件、global-output、properties)は**すべて実在**。リンク切れなし。
- references/ は106ファイル。object-* 24 + common-* 39 + global-* 2 + model-* 2 + properties-* 38 + `properties.md` 1 = 106。object-*.md は24件すべて OBJECTS KNOWLEDGE に記載済み(漏れなし)。
- Resource selection protocol が言及する `SYNTAX`/`CONSTRAINTS` 見出しは object-transaction.md (L19/L249)、object-procedure.md (L16/L73)、object-panel.md (L17/L70)、object-data-provider.md (L15/L131)、object-agent.md (L20/L81) で実在を確認。Procedure の `COMMAND LINE EXECUTION` 節 (object-procedure.md:130) も実在。
- frontmatter (L1–4) は `name: nexa`、`description` ともに有効。

## 1-1. リンク切れ・参照不整合

| 重大度 | 場所 | 問題 | 修正案 |
|---|---|---|---|
| **高** | SKILL.md:158, 162 | 「Read `ProductNumber` value from `*.kb.gx` file」とあるが、`*.kb.gx` の実際のプロパティ名は `ProductVersion`(references/model-knowledge-base.md:54 `ProductVersion = "<version>"`、同:127 に実例)。`ProductNumber` は references/ 全106ファイル中**どこにも存在しない**。バージョン互換性判定機構全体が機能しない | L158, 162 を `ProductVersion` に修正 |
| **高** | SKILL.md:141 | `src/#preferences/*.env.local.gx` というファイル名は誤り。正しくは `*.local.env.gx`(references/model-environment.md:95、SKILL.md 自身も L146/154/436 では `*.local.env.gx`) | `*.local.env.gx` に修正 |
| 中 | SKILL.md:161 | 「`reference/**/*.md`」— ディレクトリ名が誤り(正: `references/`)。references/ はフラット構造なので `**` も不要 | `references/*.md` に修正 |
| 中 | SKILL.md 全体 | `global-constraints.md` は SKILL.md から一度も明示参照されない(明示リンクは global-output.md のみ、L170)。決定的なロード手順にならない | WORKFLOW か Structure 節で `[global-constraints](references/global-constraints.md)` を明示リンク |
| 中 | references/properties.md:41 | `[Report](./properties-object-report.md)` がリンク切れ(ファイル不存在)。PROPERTIES KNOWLEDGE (L385) のエントリポイント内の問題 | ファイル作成、またはリンク削除(Report は Procedure に統合されている旨を注記) |
| 低 | references/properties.md | `properties-object-image-entry.md` が properties.md の索引に未掲載(object-image.md:49 からのみリンク) | Object Properties に「Image Entry」を追加 |
| 低 | SKILL.md:45–51 (Structure) | Structure 節は `properties-*.md` パターンのみ記述し、エントリポイントの `properties.md` はパターンに合致しない唯一のファイル | Structure 節に「`properties.md`: 索引・エントリポイント」を追記 |

## 1-2. 誤記(タイポ・文法)

| 重大度 | 場所 | 問題 | 修正案 |
|---|---|---|---|
| 中 | SKILL.md:456 | 見出し「## Implementtion」 | 「Implementation」 |
| 中 | SKILL.md:156 | 「until conection values are defined」 | 「connection」 |
| 低 | SKILL.md:446 | 「if target objects lacks `object-*.md` reference」— 主語・動詞不一致 | 「if target object lacks」 |
| 低 | SKILL.md:452 | 「Adheres data type priority」 | 「Adheres **to** data type priority」 |
| 低 | SKILL.md:73 | 「when referring GeneXus design objects」 | 「when referring **to** GeneXus design objects」 |
| 低 | SKILL.md:105 | 「When installation failed offer:」 | 「When installation fails, offer:」 |
| 低 | SKILL.md:445 | 「Decline UI-related objects changes」 | 「UI-related object changes」 |
| 低 | SKILL.md:72 | 「**Remark** GeneXus objects and keywords with backticks」 | 「Mark」または「Highlight」 |
| 低 | SKILL.md:214, 231 | 「sub directory」(2箇所) | 「subdirectory」 |
| 低 | references/model-knowledge-base.md:127 | 「Created **wtih** GeneXus Next」 | 「with」 |

## 1-3. 矛盾

| 重大度 | 場所 | 問題 | 修正案 |
|---|---|---|---|
| **高** | SKILL.md:180 vs L477 vs L446 | WORKFLOW「Review `object-*.md` files for target objects if any; **otherwise search official websites**」(L180) は、CONSTRAINTS「**Never** create, update, or describe objects without `object-*.md` reference file」(L477) および COMPLIANCE「**Reject immediately** if target objects lacks `object-*.md` reference」(L446) と真っ向から矛盾 | L180 を「reference がなければ拒否(CONSTRAINTS 準拠)。公式サイト参照は技術的質問への回答コンテキストに限る」と明確化 |
| **高** | SKILL.md:192 vs L146/154/436 | 「Require valid connection values in `*.env.gx`」(L192) だが、接続値は `*.local.env.gx` に書く設計。誤ったファイルを検証させ、資格情報を共有ファイルに置く誘導になり得る | L192 を `*.local.env.gx` に修正 |
| 中 | SKILL.md:334 vs L473 | Procedure の Execution「do NOT use `gxnext` operation」と CONSTRAINTS「**Always** use `gxnext` CLI when available」が文言上衝突 | L473 を「Always use `gxnext` CLI **for Knowledge Base operations** when available」とし、相互にスコープを明示 |
| 中 | SKILL.md:138 vs L142 | `CurrentEnvironment` の書き込み先が、新規環境作成時は「`*.local.kb.gx`」(L138)、カレント環境設定時は「`src/#preferences/*.kb.gx`」(L142) と分岐ごとに異なる | 書き込み先を一方(おそらく `*.local.kb.gx`)に統一 |
| 低 | SKILL.md:121 vs L124 | 保存先ディレクトリを二度尋ねる手順に読める(`Output Directory` と `directory` 引数の関係が未定義) | `directory` 引数には `Output Directory` の値を使う旨を明記 |
| 低 | SKILL.md:139 vs L143 | 「Import `Environment` changes」と「Import `Version` changes」の対応関係が不整合 | 各分岐の変更対象モデルと import 対象を一致させる |

## 1-4. 形式の不統一

| 重大度 | 場所 | 問題 | 修正案 |
|---|---|---|---|
| 中 | SKILL.md:238 vs L255/L362/L380、references 横断 | Availability の表記揺れ: コロン後スペースの有無(`ProductVersion:`>=19`` vs `ProductVersion: `< 17.6``)、演算子スペース(`>=19` vs `< 17.6`) | 「ProductVersion: `>=19`」形式に全箇所統一 |
| 中 | references 横断 | Availability の構造自体が不統一(object-agent.md は `# AVAILABILITY` 見出し、properties-knowledge-base.md はリスト、common-data-types.md は裸の行)。決定的に実行できる共通フォーマットがない | 正規形を Structure 節か global-constraints.md に定義 |
| 低 | SKILL.md:110 | 兄弟項目が `-` なのに L110 のみ `*` | `-` に修正 |
| 低 | SKILL.md:434–467 | COMPLIANCE CHECKLIST の動詞形が混在(Resolve/Resolves/Confirms/Decline/Reject...) | 動詞形を統一 |
| 低 | SKILL.md:10–59 vs L63以降 | 見出し階層の逆転(冒頭は H2 のみで親 H1 がなく、後半に H1 が続く) | 冒頭に `# OVERVIEW` 等の H1 を置く |
| 低 | SKILL.md:122, 130, 231 | パス表記の揺れ(`/src`、`/ref` vs global-output.md の `src/`、`ref/`) | `src/`、`ref/` 形式に統一 |
| 低 | SKILL.md:322 vs L375 | 略号 `WP` が Panel「(SDP, WP)」と WorkPanel「(WP)」の両方に割当てられ衝突 | WorkPanel 側を変更するか、Panel 側の WP の意味(WebPanel)を明記 |

## 1-5. 曖昧・実行不能な指示

| 重大度 | 場所 | 問題 | 修正案 |
|---|---|---|---|
| 中 | SKILL.md:127 | `backendOnly` の「`true` (ignore)」が曖昧(UIオブジェクトを無視か、制限を無視か) | 「`true` (UI オブジェクトの作成・変更を禁止), `false` (許可)」と明記 |
| 低 | SKILL.md:160 | 「Remember value every time you consult this skill」— 再取得条件が不明 | 「セッション中は保持し、KB を切り替えたら再読」等を明示 |
| 低 | SKILL.md:122 | 「Use the `Output Directory` as base path of `/src` for `Root Module` module」— 意味が取りにくい | 「Treat `<Output Directory>/src` as the `Root Module` root directory」等に書き換え |
| 低 | SKILL.md:31 | 「output folder」— 以降の用語は `Output Directory`。用語揺れ | 「Output Directory」に統一 |
| 低 | SKILL.md:2–3 | description にトリガー条件(「Use when ...」)が含まれず、スキル自動起動の発火精度に改善余地 | 「Use when working with GeneXus Knowledge Bases, *.gx files, or GeneXus object modeling」等を追記 |
| 低 | SKILL.md:201 | 「max 500 chars」が要求項目すべてと両立しない場面の優先順位が未定義 | 優先規則を追加 |

## 1-6. ProductVersion 機構の検証結果(補足)
- references/ で「Availability」を含むのは **2ファイルのみ**(common-data-types.md:271、properties-knowledge-base.md:143)。「ProductVersion」スコープは計4箇所。「ProductNumber」は **0件**。
- SKILL.md の「ProductNumber」(L158/162) は完全な孤立用語。`ProductVersion` への修正が唯一の整合的な解決策。

---

# 第2部: nexa/references 監査結果(全106ファイル)

主要ファイル12件を精読、object-* 全件・model-* 2件・global-* 2件・common-*/properties-* を精査、全ファイル横断 grep 検査を実施。

## 2-1. リンク切れ

| 重大度 | 場所 | 問題 | 修正案 |
|---|---|---|---|
| 高 | `properties.md:41` | `[Report](./properties-object-report.md)` — 参照先不存在(全106ファイル中唯一のリンク切れ) | リンク削除が妥当(report レイアウトは `object-procedure.md` 内で定義済み) |
| 中 | `model-environment.md:11` | `[Version](./model-knowledge-base.md#version)` — 参照先に `# VERSION` 見出しが存在しない | `#syntax` へのリンクに変更、または VERSION 見出しを追加 |
| 低 | `common-extended-types.md:12-86` | 19件のリンクのみ `./` 接頭辞なし(他は全て `./` 付き) | `./` を付けて統一 |

## 2-2. 矛盾・重複

| 重大度 | 場所 | 問題 | 修正案 |
|---|---|---|---|
| **高** | `common-data-types.md:150` vs `:129` | ルール「Use `[a\|p]` only with 12-hour format; **never** with 24-hour format」に対し、直後の例が `&Now = #2024-02-12 15:30:00p#`(24時間表記 + `p`) | 例を `#2024-02-12 15:30:00#` に修正 |
| **高** | `object-panel.md:52` vs `:13` および全例 | `<type>` の許容値に **`Panel` が含まれない**のに、DEFINITION と Example 1/2 は `Panel CustomerList` を使用 | 許容値リストに `Panel` を追加 |
| 中 | `object-panel.md:108` vs `object-design-system.md:199` | セマンティック契約のクラス名不一致: Panel 側 `btn-readonly` / DSO 側 `.btn-ghost` | 契約を1ソース化し、片方から参照 |
| 中 | `common-data.md:40-46` vs `object-structured-data-type.md:63-67, 87` | DataType 優先順位の重複定義かつ不一致(5段階 vs 4段階で BC 抜け)。common-data 側は番号が「1,2,3,**3**,5」で 4 欠番 | SDT ファイルは参照に置換、番号を修正 |
| 中 | `global-output.md:146-147` | `Stencil` が `.web.xml` 系と `.panel.xml` 系の**両方**に出現し、成果物拡張子が決定不能 | Stencil の所属ファミリ決定規則を明記 |
| 中 | `common-business-component.md:17-21, 195-198` | `Properties [ 'Business Component': 'True' ]` 記法が global-constraints.md:37 および object-transaction.md の例と矛盾。Example 1 では `{}` 外配置で構文不正 | `#Properties BusinessComponent = true #End` 形式に修正 |
| 中 | `object-table.md` Example 3 vs `object-transaction.md:259,261` | FK/拡張属性を `ProfileId [ DataType = 'Attribute:ProfileId' ]` と宣言。「空ブラケット `[]` で宣言」制約に違反 | `ProfileId []` に修正 |
| 中 | `object-table.md` vs `object-transaction.md:126-127` vs `common-data.md:59` | Index プロパティの引用符が単引用/二重引用で不統一(規約は単引用) | `[…]` ブロック内は単引用符に統一 |
| 中 | `common-rules.md:104-118` vs `global-constraints.md:30-35` vs `object-transaction.md:286` | メッセージリテラルの書式が3様(`'...'`/`!'...'`/`!"..."`)。`!'...'` は規約に存在しない | `"..."` / `!"..."` 形式に統一 |
| 中 | `common-standard-variables.md:13-15` vs 各例 | 「Required for all objects: `Pgmname`/`Pgmdesc`」だが、Procedure 全16例・Panel 全2例等の `#Variables` に未記載 | 例に追加するか「必須」を「推奨」に緩和 |
| 中 | `global-constraints.md:15` vs 各例 | 「Yield all sections, even if empty」に対し、複数の例でセクション欠落(procedure Example 16、transaction Example 3-5) | 例を統一するか省略可否の規則を明文化 |
| 中 | `global-constraints.md:18` vs 各例 | 「Indent with tabs; never whitespaces」に対し、`object-query.md` 全4例等がスペース混在 | 例を全てタブインデントに修正 |
| 中 | `object-data-provider.md` Example 8 / `object-query.md` | 代入文にセミコロン(規約違反)。Query の `#Filters` セミコロン有無が同一ファイル内不統一 | セミコロン削除・書式統一 |
| 中 | `properties-common.md:18-24` vs `object-module.md` vs `properties-version.md:45` | Object Visibility の値表記(`KnowledgeBase` vs `Knowledge Base`)と Private の定義が3ファイルで不一致 | 値を `Knowledge Base` に統一、定義は object-module 側に一本化 |
| 中 | `object-language.md` OUTPUT vs CONSTRAINTS | 「`#localization/`」(カテゴリ)と「`Localization` folder」(フォルダ)で概念が矛盾 | 「root `#localization/` category directory」に修正 |
| 中 | `object-panel.md:97,222` / `object-language.md:133` vs `common-functions.md` | `SetLanguage` 関数を使用指示しているが common-functions.md に**未定義** | common-functions.md に SetLanguage を追加 |
| 中 | `object-image.md:60, Example 3` | `<name>.properties.toml` が global-output.md に存在しないパターン。エントリ名とファイル名の不一致 | global-output に追記または削除、名前を一致させる |
| 低 | `common-attribute-types.md`(CK節) | User Index の定義場所が object-table.md の規定と食い違い | 「`Table` オブジェクトの `#Indexes` 節」に修正 |
| 低 | `object-document.md:3,42-44` | description と CONSTRAINTS がテンプレート前提だが、本文は「Markdown オブジェクト」でテンプレート機構が存在しない | 実態に合わせて書き直し |
| 低 | `object-procedure.md:182-188` / `object-panel.md:237-242` | XML レイアウト規則がほぼ逐語的に重複(one source of truth 違反) | 共通ファイルに抽出し相互参照 |
| 低 | `object-data-view.md:104-107` / `object-table.md` | user index ルール文の逐語重複 | 参照に置換 |
| 低 | `common-serialization.md` | 例は `ToJson(0)`(数値)、CONSTRAINTS はブール表記で不一致 | 統一 |
| 低 | `object-data-provider.md` vs `common-operators.md:92` | 複合代入演算子の禁止リストが不整合(`^=` は存在しない演算子) | DP 側を「`+=`, `-=` を含む複合代入は不可」と修正 |
| 低 | `common-markdown.md:48,66` vs `:53` | コードブロックタグ仕様(`procedure`/`dso`)と例(`genexus.procedure`)が曖昧 | 仕様側を修正 |
| 低 | `object-transaction.md` Example 5 vs `common-enum-domain.md` | enum の生値代入(`DocumentType = 1`)が「never use underlying value」と不整合 | enum 参照に変更 |
| 低 | `object-data-selector.md:46` vs `object-query.md` vs `common-data.md:55` | パラメータの `&` 接頭辞規則が3ファイルで分裂 | 例外であることを各ファイルに明記 |
| 低 | `common-commands-foreach.md` 他 | `For each` と `For Each` の表記揺れ(同一例内でも混在) | 統一 |

## 2-3. テンプレート逸脱

| 重大度 | 場所 | 問題 | 修正案 |
|---|---|---|---|
| 中 | `global-output.md:108` | `# LOCAL ARTIFACT` のみ見出しレベル1(兄弟は `##`)。冒頭リストにも未掲載 | `##` に修正 |
| 中 | `common-functions.md:718` | `## LOCALIZATION FUNCTIONS` のみ `##`(他カテゴリは `#`) | `#` に修正 |
| 中 | `common-enum-domain.md:3` | frontmatter キーが `desc:`(106ファイル中唯一。他は `description:`) | `description:` に修正 |
| 中 | `properties-common.md:2` | frontmatter `name: properties-object-common` がファイル名と不一致 | `name: properties-common` に修正 |
| 中 | `object-folder.md:38-43` | HIERARCHY RULES の整形崩れ(改行欠落で項目連結) | 箇条書きを再整形 |
| 低 | `object-agent.md:15` | `# AVAILABILITY` 独立見出しは object-* で唯一 | 表記方法を統一 |
| 低 | `object-api.md` / `object-deployment-unit.md` / `object-procedure.md` | セクション順の軽微な逸脱(必須5セクション自体は全ファイル遵守) | EXAMPLES を最終セクションに揃える |
| 低 | `properties-*.md` 6行目 | 定型文の揺れ、ピリオド有無 | 統一 |
| 低 | `properties-object-data-view-platform.md:20` 他 | `Scope:` キーが2義(プラットフォーム一覧 vs `.local` 振り分け)で使用 | platform 側は `Platforms:` 等に改名 |

## 2-4. 誤記

| 重大度 | 場所 | 問題 | 修正案 |
|---|---|---|---|
| **高** | `object-panel.md:312` | `olumnsStyle="100%"` — 属性名タイポ(生成されると無効属性) | `columnsStyle` |
| **高** | `object-data-provider.md:340` | `Where &FilterBy = 'PROSPECT'` — **Unicode カーリークォート**(コードとして不正) | ASCII `'PROSPECT'` |
| **高** | `object-data-provider.md:374` | `Countryd = 1` — 属性名タイポ | `CountryId = 1` |
| 中 | `object-transaction.md:432` | `'Messages, GenXus.Common'` — `GenXus` → `GeneXus`(型解決失敗) | `GeneXus.Common` |
| 中 | `common-rules.md:124` | NoAccept 構文 `[ON <trigger]` — 閉じ `>` 欠落 | `[ON <trigger>]` |
| 中 | `common-agent-invocation.md:15` | Call 構文 `<arg-N,` — 閉じ `>` 欠落 | `<arg-N>,` |
| 中 | `properties-knowledge-base.md:137` | 見出し `# INMUTABLE` | `# IMMUTABLE` |
| 中 | `properties-object-attribute.md:91` | `AutonumbeForReplication` | `AutonumberForReplication` |
| 中 | `common-semantic-types.md:20` | 「with **receipt** field filled」 | `recipient` |
| 中 | `model-knowledge-base.md:69,115,127` | 「this sections」/見出しの句読点/「wtih」 | 修正 |
| 中 | `object-module.md:53,65,66` | 「repreentation」/文意不明の文/「must are」 | representation / 書き直し / must be |
| 中 | `object-data-view.md:153` | 「seciton」 | section |
| 中 | `object-panel.md:233,122` | 「hirarchical」/「Bind every action requires with explicit event」(文法破綻) | hierarchical / 書き直し |
| 中 | `properties-environment-frontend.md:6` | frontend ファイルなのに「for **an backend** `Generator`」(コピペ残骸+冠詞誤り) | 「for a frontend `Generator`」 |
| 低 | `global-constraints.md:33` | 行末 `(✓)(✓)` 重複 | `(✓)` |
| 低 | `object-image.md:60` | 「separeted」 | separated |
| 低 | `object-file.md:92` | `"Appliction settings file"` | Application |
| 低 | `model-environment.md:6,80/87` | 「a Environment」/プレースホルダ名の不一致 | an / 統一 |
| 低 | `object-data-provider.md:335-336` | `ClienteId` / `ClienteName` — スペイン語残り | `ClientId` / `ClientName` |
| 低 | `common-data-types.md:49` | Character(5) の例のコメントが自己矛盾(切り詰めかエラーか不明) | 明確化 |
| 低 | `common-formulas.md`(Min節) | 「Attribute to find **maximum** value」— Max からのコピペ | minimum |
| 低 | `object-panel.md:367` | CustomerList 例の `Caption = "Products List"` | "Customer List" |
| 低 | `object-procedure.md:365` | For Each 内の属性参照に `&` 混入(`&CustomerId`) | `CustomerId` |
| 低 | `object-api.md:296` 他 | DELETE のみ単数パス/RestPath 先頭 `/` 欠落/`<host>` と `<server>` の揺れ | 統一 |
| 低 | `common-data-picture.md`(GRAMMAR) | `BlankMask` の二重定義かつ矛盾、`AnyLiteral` 未定義、例の年が2桁 | 文法修正 |
| 低 | `common-rules.md:53,249-251,292/300` | 「objects requires」/`Use(...)` 例のセミコロン欠落/`&today` と `&Today` の揺れ | 修正 |
| 低 | `object-subtype-group.md` Example 1 | 複数行プロパティのカンマ欠落、空行・引用符の書式不統一 | 修正 |
| 低 | `object-table.md` Example 2 | 非キー属性単独の `Source = "Automatic"` インデックス(自動生成されない) | User index に変更か削除 |
| 低 | `object-business-process.md`(Where 節) | コロン欠落 | `:` 追加 |

## 2-5. バージョン表記の不統一

| 重大度 | 場所 | 問題 | 修正案 |
|---|---|---|---|
| 中 | 3ファイル | Availability 表記が3様式に分裂(独立見出し/`Availability:` 行/リスト)。なお `ProductNumber` キーの使用は0件、演算子は全箇所 `>=19` で一致 | 1書式(例: `Availability:` + `- ProductVersion: \`>=19\``)に統一 |
| 低 | `model-knowledge-base.md:62-64` | `ProductVersion` の意味付け(18.X=Upgrade、19.X=Next)がここにのみ存在し、`>=19` を使う箇所から参照がない | 相互リンク追加 |

## 2-6. その他

| 重大度 | 場所 | 問題 | 修正案 |
|---|---|---|---|
| 低 | 全体(フェンス記法) | GeneXus コードブロックは全て言語タグ無しの `~~~`(約700ブロック)。SKILL.md L71 の「GeneXus code blocks with `genexus` identifier」は**返信フォーマット規則**であり references とは別だが、`object-procedure.md:145-164` と object-external-object.md のみバッククォートフェンスで混在 | フェンス文字は `~~~` に統一 |
| 低 | `object-design-system.md` Example 1 | `#region` インデント不一致、行末空白、`tokens`/`Tokens` の揺れ | 整形 |
| 低 | `model-environment.md` Example 1 vs 2 | `[…]` 内プロパティ区切り(改行 vs カンマ)・引用符の混在 | 規約を明記して統一 |
| 低 | `common-enum-domain.md:24-26, 60` | 引用符の混在、`<data>.…` vs `<domain>.…` | 統一 |
| 低 | `properties-version.md:33` | `## Preserve Table Casing` のみ説明文なし | 説明追加 |

---

# 第3部: gx-erp-connector 監査結果

## 3-1. リンク切れ・参照解決

| 重大度 | 場所 | 問題 | 修正案 |
|---|---|---|---|
| **高** | `references/erp-workflow.md:189` | テンプレートへの相対パス `./templates/gx-erp-connection.tpl` は存在しない `references/templates/` を指す。実体は `gx-erp-connector/templates/` | `../templates/gx-erp-connection.tpl` に修正 |

確認結果(問題なし): nexa へのクロスリンク 9 件はすべて解決。スキル内部リンクも全件解決。

## 3-2. MCPツール名の整合性

| 重大度 | 場所 | 問題 | 修正案 |
|---|---|---|---|
| 中 | `erp-workflow.md:55` vs `:95` | 関数検索ツールが2つの名前で登場: Option A は `sap_search_functions`、Option C は `sap_search_rfc_functions`。どちらかがタイポか旧名称の残骸の可能性 | 実 MCP のツール一覧と突き合わせて統一、または使い分けを明記 |
| 低 | SKILL.md vs erp-workflow.md | プレフィックス表記の混在(`sap_ping` vs `mcp__genexus__sap_ping`)、サーバー呼称の混在(「ERP Inspector MCP」vs「GeneXus MCP」) | 呼称を統一し、プレフィックス省略を冒頭で明記 |

## 3-3. SKILL.md と references 間の矛盾

| 重大度 | 場所 | 問題 | 修正案 |
|---|---|---|---|
| **高** | `SKILL.md:29` vs `erp-workflow.md:157` | 「Generate **without asking**」vs「**Wait for user approval** before generating any file」— 承認ゲートの有無が真っ向矛盾 | どちらかの方針に統一 |
| **高** | `erp-eo-generation.md:92-96` vs `:34-81`, `:160-240` | 「RFC 名を `NetFrameworkExternalName`/`JavaExternalName` に設定」必須規則に対し、構造テンプレートにも EXAMPLE にも両プロパティが存在しない。ランタイムディスパッチが壊れる恐れ | テンプレートと EXAMPLE に両プロパティを追加 |
| 中 | `SKILL.md:107,184` vs `erp-sdt-generation.md:30-43` vs `erp-workflow.md:163` | SDT ファイル名規約が三者三様(`<AbapTypeName>.gx` / `<SdtName>.gx` / `<Name>.gx`)。プレフィックス除去でチェックリストと生成規則が衝突 | `<SdtName>.gx` に統一し、定義を SKILL.md に明記 |
| 中 | `SKILL.md:108,184` vs `erp-eo-generation.md:23-29` | EO 命名の矛盾(`<BorObjectName>EO` = `BUS2032EO`? vs description 由来の `SalesOrderEO`) | `<BorObjectName>` の定義を明記 |
| 中 | `SKILL.md:151-155` | PROPERTIES KNOWLEDGE に `IsSap = true` が欠落(「Two」と列挙)。値のクォート表記も他箇所と不統一 | `IsSap = true` を追加して「Three」とし、表記統一 |
| 中 | `templates/gx-erp-connection.tpl:290-302` vs `SKILL.md:180-181` | 接続マネージャは `Type = 'Native Object'` で `IsSap` 未設定だが、チェックリストは「全EOに `IsSap = true`」を要求。例外が未文書化 | チェックリストに例外を明記 |
| 中 | `erp-sdt-generation.md:31-41` | NAMING CONVENTION の自己矛盾:「preserved as-is」直後に「Remove leading `Z_`...」。規則(`Z_` 除去)と例(`Z` のみ除去)も不一致 | 規則と例を一致させ、構成を再整理 |
| 中 | `erp-workflow.md:187-198` | 「Connection Manager Generation」節に BOR EO 生成手順が混入(セクション構成の誤り) | 192-198行を ExternalObject Generation 節へ移動 |
| 低 | `SKILL.md:29` | 生成対象に「API」を挙げるが、生成ルールも nexa 参照もない | 削除するか、参照と生成ルールを追加 |
| 低 | `erp-workflow.md:53-60` | Option A の見出し「exact BAPI or RFC name」だが手順はワイルドカード検索 | 「full or partial name」に変更 |
| 低 | `erp-eo-generation.md:45-49` vs `.tpl:181-187` | メソッドプロパティ括弧内のカンマ有無が不統一 | nexa の構文に合わせて統一 |
| 低 | `SKILL.md:184` | チェックリストのファイル名検証に `<BapiName>Sample.gx` と `GXEnterpriseSessionManager.gx` が欠落 | 追加 |
| 低 | `erp-workflow.md:21` vs `SKILL.md:53` | 「without emojis」規定に対しワークフロー見出しに「⚠️」 | テキスト表現に置換 |

## 3-4. ABAP型マッピング表の妥当性

網羅性: `C`, `N`, `D`, `T`, `P`, `F`, `I`, `INT1/2/8`, `STRING`, `XSTRING`, `RAWSTRING`, `X`, `LRAW`, `CURR`, `QUAN`, `LANG`, `CLNT`, `UNIT`, `CUKY`, `PREC`, `ACCP` をカバー。

| 重大度 | 場所 | 問題 | 修正案 |
|---|---|---|---|
| **高** | `erp-abap-type-mapping.md:15` | `INT4` → `Numeric(4.0)` — 32bit 整数は最大10桁であり桁あふれする(バイト長と桁数の混同)。`INT2` → `Numeric(4.0)` も1桁不足 | `INT4` → `Numeric(10.0)`、`INT2` → `Numeric(5.0)` |
| 中 | `erp-sdt-generation.md:114-141` vs `erp-abap-type-mapping.md:13` | canonical BAPIRET2 が CHAR 規則(`9<=n<=256` → `VarChar(n)`)に違反して `Character(20)` 等を多用。`MESSAGE` だけ規則準拠で同一 SDT 内ですら不統一 | どちらかに合わせて統一 |
| 中 | `erp-sdt-generation.md:133` | BAPIRET2 の `ROW`(INT4)が `Numeric(5.0)` — 表とも正しい桁数とも不一致 | INT4 修正後の規則に追従 |
| 中 | `erp-eo-generation.md:179-190` | EXAMPLE の `Character(10)` が CHAR 規則上 `VarChar(10)` のはず(例自体が規則違反) | 規則準拠に修正 |
| 中 | `erp-abap-type-mapping.md:13` vs `:44-47` | CHAR(n>256) の扱いが表(無条件 `VarChar(256)`)と RESOLUTION RULES(long-form なら `LongVarChar(4K)`)で不一致。切り詰めのデータ欠損リスクも注記なし | 表に例外を反映し、リスクを注記 |
| 低 | `erp-abap-type-mapping.md:11-37` | `LCHR`、`SSTRING`、decfloat 系、`UTCLONG`、`DATN`/`TIMN` が未掲載 | 行を追加 |
| 低 | `erp-abap-type-mapping.md:59-61` | 「COMMON SAP STANDARD TYPES」が誘導1文のみの空スタブ | 一覧を載せるか統合 |
| 低 | `erp-abap-type-mapping.md:19,26` | `FLTP → Numeric(14.7)` の精度欠損、`XSTRING` の hex エンコード前提が無注記 | 設計判断と制約を注記 |

内部一貫性: 上記以外で「同一 ABAP 型が別ファイルで別の型にマップされる」ケースはなし。

## 3-5. templates/gx-erp-connection.tpl

| 重大度 | 場所 | 問題 | 修正案 |
|---|---|---|---|
| 中 | `templates/gx-erp-connection.tpl` | 参照は erp-workflow.md の1箇所のみで、しかもパスが壊れている(3-1)。SKILL.md の Structure/OUTPUT/チェックリストから漏れた準オーファン状態 | SKILL.md に接続マネージャ生成を明記 |
| 低 | `.tpl:13,23,33,...` | `JavaExternalType = 'UserName'` 等、型名を指定すべき箇所にプロパティ名が入っている(全17プロパティ) | 実仕様と照合して確認 |
| 低 | `.tpl:19` | インデントのスペース+タブ混在。`RegistrationCount` が `Character`、`ErrorCode` が長さ指定なし `Numeric` という不揃い | 整理 |

## 3-6. タイポ・文法・体裁(低、抜粋)

- `SKILL.md:8`「any SAP systems related request」→「any SAP system-related request」
- `SKILL.md:132`「Each EO also should include」→「should also include」
- `erp-workflow.md:167`「Apply the **detected** format」— フォーマット検出手順が存在しないコピペ残骸
- **(中)** `erp-workflow.md:17,30,60,126,189` — Phase 番号参照に対応する番号付き見出しが不在 → 「## Phase 1 — ...」形式に
- `erp-workflow.md:53,64,89` — Option A/B/C が h1 で見出しレベル逆転 → `###` に
- 行末空白・二重スペース・全角省略記号「…」のコードブロック内残存(erp-sdt-generation.md:57,77)等

## 3-7. frontmatter

| 重大度 | 場所 | 問題 | 修正案 |
|---|---|---|---|
| 中 | `SKILL.md:1-5` | 閉じ `---` 直前に**空行**がある(YAML としては有効だが、素朴なパーサで description が壊れるリスク)。description 文末のピリオド欠落 | 空行を削除、ピリオド付与 |
| 低 | `references/erp-*.md` | 参照ファイルにも frontmatter があるが冗長(害なし) | 任意 |

---

# 第4部: frontend スキルグループ監査結果

## 4-1. 事実と実態の不一致

| 重大度 | 場所 | 問題 | 修正案 |
|---|---|---|---|
| **高** | `components-index.md:3,68`、`chameleon SKILL.md:182`、`README.md:11` | コンポーネント数の三者不一致: 索引宣言「58」vs 索引実列挙 **59件**(Grid 見出し「18 components」vs 実19件)vs 実ディレクトリ 59個(うち1つは非コンポーネントの `ch-rendering`)。索引にあるがディレクトリが無い: `ch-tabular-grid-render` | ドキュメント追加で59に統一するか、索引から削除して58で整合。Grid 見出しと SKILL.md カテゴリ表を再計算 |
| 中 | `chameleon SKILL.md:195` | 「`ch-tabular-grid` + **14** subcomponents」— 実際は **15** 個 | 15 に修正し合計を再計算 |
| 中 | `components/ch-rendering/README.md` | 内容は内部テスト解説(`.spec.tsx`、Puppeteer 言及)でコンポーネントドキュメントではない。索引からもリンクされない孤立ディレクトリ | 削除するか `ch-flexible-layout-render/` 配下へ移設 |
| 中 | `mercury SKILL.md:143,147` vs `:92,103`、`bundles-index.md:9` | 「39 bundles」と Base カテゴリ数の矛盾: `base/icons` をバンドルとして言及しながら Base=1 でカウント(数えると40) | カウント方針を決めて全箇所統一 |
| 低 | `components/` 配下 20 ディレクトリ | `usage.md`/`styling.md` の欠落(`ch-code-editor`、`ch-code-diff-editor`、tabular-grid サブ群11個 等)。SKILL.md Phase E は無条件に読むよう指示 | Phase E に欠落時のフォールバック注記を追加、または補完 |

参考(問題なし): Mercury「500+ icons」「17 categories」はカテゴリ表合計551・ファイル17個で裏付けあり。

## 4-2. リンク切れ

| 重大度 | 場所 | 問題 | 修正案 |
|---|---|---|---|
| **高** | `components-index.md:77` | `[API](components/ch-tabular-grid-render/README.md)` — ディレクトリ不存在。chameleon SKILL.md:195 と design-system-builder SKILL.md:230 も参照しており影響が連鎖 | ドキュメント追加か、参照の全削除 |

その他: 4つの SKILL.md と frontend/README.md の相対リンク・アンカーリンクは全件解決を確認。

## 4-3. frontmatter

- 4スキルとも `name`/`description` 有効、`name` はディレクトリ名と一致。
- 依存関係は `metadata.dependencies: "skill:chameleon-controls-library@~0.3.0"` で宣言され、依存先の実バージョン(0.3.0)と一致。
- (低)ui-creator のみ `version: "0.1.0"`(他は 0.3.0)。evals.json が chameleon と mercury にのみ存在。意図的でなければ統一を検討。

## 4-4. スキル間の矛盾

| 重大度 | 場所 | 問題 | 修正案 |
|---|---|---|---|
| **高** | `design-system-builder/SKILL.md:234` | 存在しないコンポーネント `ch-notifications`、`ch-next-progress-bar` を案内(索引の「listed されていなければ存在しない」原則と直接矛盾)。同表に `ch-code-editor`/`ch-code-diff-editor`/`ch-math-viewer`/`ch-theme` の漏れもあり | 架空名を削除し、表全体を components-index.md と突き合わせて再生成 |
| 中 | `mercury/references/component-bundles-table.md:21,29,37,39,40,41` | chameleon 未収録の名前6件: `ch-dropdown`(正: `ch-action-menu-render`)、`ch-property-grid`、`ch-tabular-grid-column-set`(正: `columnset`)、grid 内部要素3件 | 索引準拠の名前に修正、内部要素は注記か削除 |

## 4-5. 誤記・プレースホルダ

| 重大度 | 場所 | 問題 | 修正案 |
|---|---|---|---|
| **高** | `mercury/references/bundles/` 配下 **12ファイル** | `<TODO></TODO>` が未記入のまま残存: `chameleon/scrollbar.md`, `components/code.md`, `components/flexible-layout.md`, `components/layout-splitter.md`, `components/markdown-viewer.md`, `components/navigation-list.md`, `components/paginator.md`, `components/ticket-list.md`, `components/widget.md`, `scope/theme-globant.md`, `scope/theme-mercury.md`, `utils/link.md`。SKILL.md が「必ず .md を確認せよ」と強制しているため実害が出やすい | 実内容で埋める。困難なら「適用先未記載」と分かる文言に変更 |
| 中 | `README.md:13,23,35,47` | 見出しラベル「**What is for:**」は非文法的(4回) | 「What it's for:」に修正 |
| 中 | `design-system-builder/references/quality-gates.md:3` | 見出し「9 Quality Gates」だが表は Gate 1〜12 の12行 | 「12 Quality Gates」に修正 |
| 低 | `design-system-builder/SKILL.md:163` vs `:302` | Figma マッピングのファイル名が `figma-token-mapping.md` と `figma-mapping.md` の2通り | 統一(mercury に合わせ `figma-token-mapping.md` 推奨) |
| 低 | `design-system-builder/SKILL.md:54`、`ui-creator/SKILL.md:38` | スペイン語の残存(「basta」トリガー、`instrucciones.md` 例) | 英語表現を主にし、中立例に変更 |

## 4-6. 参考(問題なし)

- ui-creator: 言及される6リファレンス・`scripts/capture-screenshot.ts` は全て実在し引数仕様も一致。ワークフローは一貫。(低)「invoke the skill」→「follow the procedure」の用語揺れのみ。
- design-system-builder: `scaffold.mjs`/`generate-base.mjs`/`scaffold-showcase.mjs` は実在。`generate-architecture.mjs`/`validate-tokens.mjs` は本文未参照(言及追加を検討可)。

---

# 第5部: リポジトリ全体リンク機械チェック

相対リンク全件検査の結果、検出40件。内訳:

1. **実質的なリンク切れ(上記各部で報告済み):**
   - `nexa/references/properties.md` → `properties-object-report.md`
   - `frontend/.../components-index.md` → `ch-tabular-grid-render/README.md`
2. **テンプレート由来(意図的の可能性が高いが、リンク検証に常に引っかかる):**
   - `CONTRIBUTING.md` の `[Label](URL)`(記法例)
   - `design-system-builder/references/inner-skill-pattern.md` の約30件(生成されるインナースキルの雛形記述)と `documentation.md` の `{name}.css`
   - → コードブロック化やインラインコード表記への変更で検証ノイズを除去可能
3. **ソースリポジトリからのコピー残骸:**
   - `ch-markdown-viewer/README.md` → `./examples/index.ts`
   - `ch-rendering/README.md` → `.spec.tsx`/`.e2e.ts` 7件(4-1 の `ch-rendering` 混入問題と同根)

---

# 改善の進め方(提案)

一部の修正は GeneXus / ERP Inspector MCP の実仕様確認が必要なため、3段階に分けることを推奨:

## Phase 1: 安全・即修正可(約100件)
- タイポ・文法修正全件
- リンク切れ修正(`../templates/` パス、`properties-object-report.md` リンク削除)
- ファイル名・キー名の誤記(`ProductNumber`→`ProductVersion`、`*.env.local.gx`→`*.local.env.gx`、`desc:`→`description:`、frontmatter name 不一致)
- 形式統一(引用符、インデント、見出しレベル、`./` 接頭辞、行末空白、Availability 表記)
- コード例の構文エラー級タイポ(`olumnsStyle`、カーリークォート、`Countryd`、`GenXus.Common`)

## Phase 2: 方針決定が必要な矛盾解消
- 承認ゲートの統一(gx-erp-connector: 「聞かずに生成」vs「承認を待つ」)
- リファレンスなしオブジェクトの扱い(nexa: 「公式サイト参照」vs「即時拒否」)
- SDT/EO ファイル命名規約の統一
- `gxnext` 利用方針のスコープ明示
- `CurrentEnvironment` 書き込み先の統一
- DataType 優先順位・Object Visibility・Panel↔DSO 契約の一本化
- Stencil の成果物ファミリ決定規則
- コンポーネント総数(58/59)のカウント方針

## Phase 3: 実仕様確認が必要
- `INT4`/`INT2` の正しい桁数(→ `Numeric(10.0)`/`Numeric(5.0)` が妥当だが製品仕様で確認)
- BAPIRET2 canonical SDT の型(Character vs VarChar)
- `sap_search_functions` vs `sap_search_rfc_functions` の正名
- `JavaExternalType` の正しい値(テンプレート全17プロパティ)
- `ch-tabular-grid-render` の追加 or 削除
- Mercury バンドルドキュメント12ファイルの TODO 内容補完
- `SetLanguage` 関数の正式仕様
