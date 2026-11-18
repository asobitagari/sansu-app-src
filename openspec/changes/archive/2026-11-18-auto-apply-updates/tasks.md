# Tasks

## 1. 自動反映のしくみ

- [x] 1.1 `src/app/app-updater.ts` に `AppUpdater`（`VERSION_READY` → メニュー画面なら再読み込み、ほかの画面ならメニューに戻ったときに再読み込み、前面に戻ったら `checkForUpdate()`、`unrecoverable` ならすぐ再読み込み）と `RELOAD` トークンを作る
- [x] 1.2 `src/app/app-updater.spec.ts` に、仕様の各シナリオ（メニューで即時・出題中は待ってメニューで反映・新しい版がなければ何もしない・前面に戻ると確認・確認失敗は無視・回復できない状態で即時・Service Worker 無効なら何もしない）のテストを書き、`npx ng test --watch=false` が通ること
- [x] 1.3 `src/app/app.config.ts` の `provideAppInitializer` で `AppUpdater` を起動する。`npx ng build --base-href /sansu-app/` が成功すること

## Workflow follow-up

- `openspec archive auto-apply-updates` で正式な仕様（`openspec/specs/`）に反映する
- コミットして push（ユーザーに確認してから）。公開後、公開サイトで「古い版を開いた状態 → 新しい版を公開 → 自動で切り替わる」ことを確認する
