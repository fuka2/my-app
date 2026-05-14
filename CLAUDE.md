# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## Commands

```bash
npm run dev      # Start dev server at http://localhost:3000 (Turbopack)
npm run build    # Production build
npm run start    # Start production server
npm run lint     # Run ESLint
```

Type-check without building:
```bash
npx tsc --noEmit
```

## Architecture

App Router (`src/app/`) is the only router — no `pages/` directory.

```
src/
  app/
    layout.tsx     # Root layout: fonts (Geist), global metadata, body wrapper
    page.tsx       # Route: /
    globals.css    # Global styles + Tailwind entry point
```

Path alias `@/*` resolves to `src/*` (configured in `tsconfig.json`).

## Key version differences

**Tailwind CSS v4** — imports changed. Use:
```css
@import "tailwindcss";
```
Not the old `@tailwind base/components/utilities` directives. Theme tokens are defined via `@theme inline { ... }` in CSS.

**ESLint v9 flat config** — configuration is `eslint.config.mjs`, not `.eslintrc.*`. Extends `eslint-config-next/core-web-vitals` and `eslint-config-next/typescript`.

**React 19** — `use client` / `use server` directives, new hooks (`use`, `useActionState`, `useOptimistic`), and async Server Components are all available.

---

## ぷよぷよアプリ 要件定義

### 概要

モダンで先進的な UI/UX を持つブラウザ動作のぷよぷよゲーム。Next.js App Router + React 19 + Tailwind CSS v4 で実装する。ゲームロジックはクライアントサイドのみで完結する。

---

### ゲームルール

#### フィールド
- 縦 12 行 × 横 6 列のグリッド
- 上端 2 行は非表示の「死にゾーン」（ここまでぷよが積まれるとゲームオーバー）

#### ぷよ
- 色は 4 種類（赤・青・緑・黄）
- 2 個ペアで落下（軸ぷよ＋子ぷよ）
- 左右移動・回転（時計回り・反時計回り）・ソフトドロップ・ハードドロップが可能

#### 消滅ルール
- 同色のぷよが上下左右に 4 個以上つながると消滅
- 消滅後に空中に浮いたぷよは落下（重力）
- 連鎖が発生した場合、再度接続判定を繰り返す

#### スコア
- 消滅個数 × 連鎖ボーナス係数でスコアを加算
- 連鎖数に応じてボーナス係数が増加（1 連鎖: ×1、2 連鎖: ×8、3 連鎖: ×16 …）

#### レベル
- 一定スコアごとにレベルアップ
- レベルが上がるほどぷよの落下速度が速くなる

#### ゲームオーバー
- 死にゾーンにぷよが到達したとき

---

### 機能要件

#### コア機能
- [ ] ぷよペアの生成・落下・移動・回転
- [ ] ハードドロップ（即時落下）
- [ ] 接続判定・消滅処理・重力処理
- [ ] 連鎖計算・スコア加算
- [ ] レベルアップ・落下速度調整
- [ ] NEXT ぷよ表示（2 ペア先読み）
- [ ] ゲームオーバー判定・ゲームリセット
- [ ] ハイスコア保存（`localStorage`）

#### UI/UX
- [ ] アニメーション：落下・回転・消滅（バブル破裂エフェクト）・連鎖テキスト表示
- [ ] ゴーストぷよ（ハードドロップ先の半透明プレビュー）
- [ ] レスポンシブレイアウト（PC・タブレット・スマートフォン対応）
- [ ] ダーク / ライトモード対応
- [ ] 一時停止・再開機能
- [ ] スタート画面・ゲームオーバー画面・ハイスコア表示

#### 操作
| 操作 | キーボード | タッチ |
|------|-----------|--------|
| 左移動 | `←` / `A` | 左スワイプ |
| 右移動 | `→` / `D` | 右スワイプ |
| 時計回り回転 | `↑` / `W` / `X` | 右タップ |
| 反時計回り回転 | `Z` | 左タップ |
| ソフトドロップ | `↓` / `S` | 下スワイプ |
| ハードドロップ | `Space` | 下フリック |
| 一時停止 | `Esc` / `P` | ポーズボタン |

---

### 技術設計方針

#### ディレクトリ構成（予定）
```
src/
  app/
    page.tsx              # ゲームエントリーポイント
    layout.tsx
    globals.css
  components/
    game/
      GameBoard.tsx       # フィールド描画
      PuyoCell.tsx        # 1 マスのぷよ描画
      NextPuyo.tsx        # NEXT 表示
      ScorePanel.tsx      # スコア・レベル表示
      GameOverlay.tsx     # スタート / ポーズ / ゲームオーバー画面
    ui/                   # 汎用 UI コンポーネント
  hooks/
    useGameLoop.ts        # requestAnimationFrame ベースのゲームループ
    useInput.ts           # キーボード・タッチ入力ハンドラ
  lib/
    game/
      board.ts            # フィールドの状態管理・操作
      puyo.ts             # ぷよペアの生成・移動・回転ロジック
      physics.ts          # 重力・消滅・連鎖処理
      score.ts            # スコア・レベル計算
    constants.ts          # BOARD_WIDTH, BOARD_HEIGHT, COLORS 等の定数
  types/
    game.ts               # ゲーム関連の型定義
```

#### 状態管理
- ゲーム状態は `useReducer` で一元管理（フレームごとに action を dispatch）
- `requestAnimationFrame` ループで落下タイミングを制御
- グローバル状態管理ライブラリは使用しない

#### アニメーション
- CSS transitions / `@keyframes` を Tailwind v4 の `@theme` で定義
- 消滅・連鎖エフェクトは `framer-motion` の導入を検討

#### レンダリング
- フィールドは CSS Grid で描画（Canvas 不使用）
- ぷよは色ごとに Tailwind のカスタムカラーを割り当て

---

### 非機能要件

- 60fps での安定動作（Chrome / Firefox / Safari 最新版）
- モバイルでタッチ操作が直感的に使えること
- アクセシビリティ：`prefers-reduced-motion` 対応（アニメーション軽減）
