# ひかりの書き順レール

小学1年生（ASD・ADHD 特性のある子にも配慮）向けの、漢字の書き順学習 Web アプリのプロトタイプです。
漢字の1画1画を「光るレール」に見立て、えらんだ相棒を始点からゴールまで指で運ぶうちに、正しい書き順と形が身につきます。

- まちがえようがない設計：線から外れても ×・ブザーは出ず、相棒が「こっちだよ」と光ってはねるだけ
- マグネット吸着：キャンバス幅の約14%（ふつう：9%）までズレても線に吸いつく／指を離しても続きから
- 88% まで進めば自動でゴール
- 1セット3文字 → ごほうびアイテムが「マイワールド」に増えていく

## 開発

```bash
npm install
npm run dev      # iPad から http://<MacのIP>:5173 で確認できます
npm run build    # 型チェック + ビルド（dist/）
```

`?check` を付けて開くと（例 `http://localhost:5173/?check`）、収録漢字の筆順データ（番号・書き始め・向き）を一覧で確認できます。

## ディレクトリ構成

```
src/
  data/kanjiData.ts      漢字データ（0〜100座標のストローク・読み・ヒント・ごほうびID）← 拡張はここ
  data/partners.ts       相棒5種（色・軌跡の種類・ゴールアイコン）
  data/rewards.ts        ごほうびアイテム
  lib/geometry.ts        パスの補間・長さ・射影（吸着判定の計算）
  lib/kanjivg.ts         KanjiVG の SVG → ストローク点列 変換（80字への拡張用）
  lib/sound.ts           Web Audio のシンセ効果音
  lib/speech.ts          読み上げ（public/voice の音声ファイルを再生／無い言葉だけ端末の音声）
  data/voiceLines.ts     読み上げる言葉の一覧
scripts/generate-voice.ts  VOICEVOX で音声ファイルを作るスクリプト
public/voice/          読み上げ音声（VOICEVOX:冥鳴ひまり）
  lib/storage.ts         設定・進捗の localStorage 保存
  components/KanjiCanvas.tsx   書き順レール本体（入力・吸着・軌跡・おてほん）
  screens/               ホーム／練習／マイワールド／筆順チェック
```

## 漢字の追加方法

`src/data/kanjiData.ts` の `KANJI_LIST` に同じ形式で追加し、`src/data/rewards.ts` にごほうびを追加します。
KanjiVG（CC BY-SA 3.0）を使う場合は `src/lib/kanjivg.ts` の `kanjiVgToStrokes()` で点列を作れます
（その場合はライセンス表記を追加してください）。

## 読み上げ音声（VOICEVOX）

読み上げは [VOICEVOX](https://voicevox.hiroshiba.jp/) の「冥鳴ひまり」で作った音声ファイルです（クレジット：**VOICEVOX:冥鳴ひまり**。アプリのホーム画面にも表示）。
音声ファイルが無い言葉は、端末の読み上げ機能で読みます。

漢字・相棒・ごほうびを追加したら、VOICEVOX エンジン（`http://127.0.0.1:50021`）を起動して次を実行すると、音声を作り直せます（数字は話者ID。14＝冥鳴ひまり）。

```bash
node --experimental-strip-types scripts/generate-voice.ts 14
```

## GitHub Pages で公開

1. GitHub にリポジトリを作り、このフォルダを `main` ブランチに push
2. リポジトリの **Settings → Pages** を開き、**Build and deployment → Source** を **GitHub Actions** にする
3. `main` に push するたびに `.github/workflows/deploy.yml` が動いて公開されます（Actions タブで進捗確認）
4. 公開URL：`https://<ユーザー名>.github.io/<リポジトリ名>/`

`vite.config.ts` は `base: './'`（相対パス）なので、リポジトリ名を書き換える必要はありません。

## iPad で「ホーム画面に追加」

Safari で公開URLを開き、共有ボタン → **ホーム画面に追加**。全画面のアプリのように起動します。
