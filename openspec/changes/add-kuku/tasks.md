# Tasks

## 1. 九九の問題

- [ ] 1.1 `src/app/math/problems.ts` に `Op` の `'×'`、`mul()`、`OP_LABEL['×'] = '×'` を足し、`makeRound` のシャッフルを共通の関数に切り出す。既存のテスト（`npx ng test --watch=false`）がそのまま通ること
- [ ] 1.2 `makeKukuRound(dans, order, rand)`・`parseKuku(dan, order)`・`kukuTitle(...)` を足す。`problems.spec.ts` に、81 通りの範囲、だん 1 つの のぼり／くだり の順番と ばらばら の 9 問、だん 2 つ以上は 10 問で重複なし・選んだだんだけ、正しくない `dan`／`order` は `undefined`、見出し（「3のだん（のぼり）」「かけざん 2・3・5のだん」「かけざん ぜんぶのだん」）のテストを足して通ること

## 2. 九九のメニュー画面

- [ ] 2.1 `src/styles.css` に `--kuku` を足し、`src/app/pages/home.ts` に 5 つ目のボタン「かけざん（九九）」（れい: 3 × 4、`/kuku` へ）を足す。メニューのテストで 5 つのボタンとリンク先を確かめて通ること
- [ ] 2.2 新規 `src/app/pages/kuku-menu.ts` を作り、`app.routes.ts` に `kuku` を足す（`**` より前）。だんのトグル・ぜんぶ・じゅんばん（2 つ以上で ばらばら 固定と注意書き、1 つに戻すと前のじゅんばん）・はじめる（0 個なら押せない）・「‹ メニュー」、クエリからの選択の復元と URL への反映を作る
- [ ] 2.3 `kuku-menu.spec.ts` に、spec の「九九のメニュー画面」「九九のじゅんばん」のシナリオのテストを足して通ること

## 3. 九九の出題と結果

- [ ] 3.1 `app.routes.ts` に `kuku/play` を足し、`src/app/pages/play.ts`・`play.html` を、`levelId` か `dan`/`order` から「見出し・1 回分の作り方・戻り先」を決める形にする。正しくない九九の URL は `/kuku`（だんが正しければその選択つき）に戻す
- [ ] 3.2 `play.spec.ts` に、九九の `×` の表示、だん 1 つで `1 / 9` から のぼり 順に出て「9もん ちゅう ○もん あってた」になる、だん 2 つ以上で 10 問、見出し、「メニューへ」と「‹ メニュー」の戻り先が `/kuku?dan=…&order=…` になる、「もういちど」で同じ設定になるテストを足し、既存のテストとあわせて通ること

## 4. 新しい版の自動反映

- [ ] 4.1 `src/app/app-updater.ts` で、パスが `/kuku` のときも再読み込みするようにする。`app-updater.spec.ts` に「九九のメニュー画面では再読み込みする」「`/kuku/play` ではしない」テストを足して通ること

## 5. 文言と確認

- [ ] 5.1 `README.md` と `src/index.html` の description を、1・2 年生向け・かけざん（九九）ありに合わせる。`openspec/specs/problem-sets/spec.md` の Purpose（「3 種類」「1 年生」）を今の内容に合わせて直し、`openspec/specs/` に残る「種類」「問題の種類」を「練習の種類」に揃える（`grep -rn "種類" openspec/specs` で確認）
- [ ] 5.2 `npx ng test --watch=false` と `npx ng build --base-href /sansu-app/` が成功すること
- [ ] 5.3 375px 幅で、メニュー（5 つのボタン）、九九のメニュー（だん 1 つ・2 つ以上）、九九の出題画面（長い見出しを含む）、結果画面のスクリーンショットを撮り、くずれ・はみ出しがないこと。ダークモードでも九九のメニューの選択中の表示が見分けられること

## Workflow follow-up

- `openspec archive add-kuku` で正式な仕様（`openspec/specs/`）に反映する
- コミットして push（ユーザーに確認してから）。push すると GitHub Actions でアプリが公開される
- 公開後に `/sansu-app/kuku` を開いて動作を確かめる。ブログ記事やざきスタへの報告は、そのときにユーザーに確認する
