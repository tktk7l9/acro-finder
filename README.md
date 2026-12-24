# ACRO/FINDER

[![Keyway Secrets](https://www.keyway.sh/badge.svg?repo=tktk7l9/acro-finder)](https://www.keyway.sh/vaults/tktk7l9/acro-finder)

**[▶ 公開サイト](https://acro-finder.saitotakuya0719.workers.dev)**

トリッキングやパルクールなど、アクロバットを練習できる全国の施設と、大会・イベントを探すサイト。

## できること

- **施設マップ** `/` — 地図とリストで検索。種別・器具・都道府県で絞り込み、現在地から近い順や料金順に並べ替え、お気に入りに保存
- **施設一覧** `/facilities` と都道府県別のページ `/area/<都道府県>` — 営業時間、料金、器具、レッスン、公式サイトへのリンク
- **イベント** `/events` — 大会・ジャム・ワークショップを月ごとに表示。詳細と申込方法のページへのリンク、カレンダーへの追加（1件ずつの `.ics` と、すべてを購読できる `/events/all.ics`）
- **技ガイド** `/skills` — トリッキング・パルクール・体操・ブレイキン・スキー・スノーボードの技を難易度順に表示。前提技と派生技のつながり、習得の記録、コンボ作り
- **掲載の依頼・修正** `/owners` — 施設の運営者向けの問い合わせフォーム

## データについて

- 施設は `lib/data.ts`、イベントは `lib/events-data.ts`、技は `lib/skills-data.ts` にある。施設とイベントは、公式サイトや [PTvillage](https://pt-village.com/event/) で確かめてから載せている
- 携帯電話の番号（070/080/090）は載せない。講師個人の番号かもしれないため、`phoneOnSite: true` にして公式サイトへ案内する（`lib/data.test.ts` が確認）
- 公式サイトやイベントのページが開けるかを、毎月2日に自動で調べる（`npm run check-links`）。閉店や移転の手がかりになる
- 営業時間や開催日は変わることがある。出かける前に公式の案内を確認してほしい

## 技術構成

- [Next.js](https://nextjs.org/) 16（App Router）、React 19、TypeScript
- [Leaflet](https://leafletjs.com/) と markercluster。地図タイルは国土地理院の淡色地図
- [Cloudflare Workers](https://workers.cloudflare.com/)（[@opennextjs/cloudflare](https://opennext.js.org/cloudflare) でビルド）。`/owners` 以外のページは、ビルド時に書き出して静的アセットとして配信する
- CSP はページごとに、含まれるインラインスクリプトの sha256 だけを許可する（`lib/csp.ts`、`scripts/export-static.mjs`）

## 開発

```bash
npm install
npm run dev        # http://localhost:3000
npm run typecheck
npm run lint
npm run test:cov   # しきい値つきのカバレッジ
npm run build      # next build のあと、静的アセットを public/ に書き出す
```

問い合わせフォームの送信には Resend の設定（`RESEND_API_KEY` と送り先の `RESEND_TO_EMAIL`）が要る。なくても、ほかのページは動く。
