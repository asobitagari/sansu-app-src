# さんすう れんしゅう

小学校 1・2 年生向けの、たしざん・ひきざん・九九（かけざん）の練習アプリです。

**アプリ: https://asobitagari.xyz/sansu-app/**

スマホやタブレット、PC のブラウザで使えます。PWA なので、ホーム画面にインストールすることもできます。

## できること

メニューから 5 つの練習の種類を選びます。

1. たしざん１（くりあがらない たしざん。例: 3 + 4）
2. ひきざん１（マイナスにならない。例: 8 − 5）
3. たしざん２（くりあがりの ある たしざん。例: 7 + 6）
4. ひきざん２（10 から 1 けたを ひく。例: 10 − 3）
5. かけざん（九九）（例: 3 × 4）
   - 押すと九九のメニューが開き、「1のだん」〜「9のだん」から練習するだんを選びます（いくつでも選べます）
   - だんが 1 つなら、じゅんばんを「のぼり（×1→×9）」「くだり（×9→×1）」「ばらばら」から選べて、9 問です
   - だんが 2 つ以上なら、選んだだんの中からばらばらに 10 問です

1 回 10 問（ひきざん２ と、九九のだん 1 つは 9 問）で、同じ問題は出ません。
問題を見て答えを考えたら「こたえを みる」を押し、「あってた」「まちがってた」を自分で選びます。
全部終わると、あってた数と、まちがえた問題の一覧が出ます。

## 開発

Angular 22 + PWA（`@angular/service-worker`）、テストは Vitest です。

```sh
npm ci
npx ng serve                 # http://localhost:4200/
npx ng test --watch=false    # テスト
npx ng build --base-href /sansu-app/
```

仕様は [OpenSpec](https://github.com/Fission-AI/OpenSpec) で `openspec/specs/` に書いています。

## 公開のしくみ

このリポジトリ（`sansu-app-src`）の `main` に push すると、GitHub Actions がテストとビルドを行い、
ビルド結果を GitHub Pages 用のリポジトリ [`asobitagari/sansu-app`](https://github.com/asobitagari/sansu-app) に push します。
書き込みにはデプロイキー（Secret `PAGES_DEPLOY_KEY`）を使います。
