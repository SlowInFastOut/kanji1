# ひかりの書き順レール

小学1年生（ASD・ADHD 特性のある子にも配慮）向けの、漢字の書き順学習 Web アプリのプロトタイプです。
漢字の1画1画を「光るレール」に見立て、えらんだ相棒を始点からゴールまで指で運ぶうちに、正しい書き順と形が身につきます。

- まちがえようがない設計：線から外れても ×・ブザーは出ず、相棒が「こっちだよ」と光ってはねるだけ
- マグネット吸着：キャンバス幅の約14%（ふつう：9%）までズレても線に吸いつく／指を離しても続きから
- 88% まで進めば自動でゴール
- 1セット3文字 → ごほうびアイテムが「マイワールド」に増えていく
- 収録：小学1年で習う漢字のうち4画以上の **58字**（3画以下の22字は未収録）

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
  data/kanjiData.ts      漢字の読み・ヒント・ごほうびID・画数 ← 字を足すときはここ
  data/kanjiStrokes.ts   筆順ストローク（KanjiVG から自動生成・CC BY-SA 3.0）
  data/partners.ts       相棒5種（色・軌跡の種類・ゴールアイコン）
  data/rewards.ts        ごほうびアイテム
  lib/geometry.ts        パスの補間・長さ・射影（吸着判定の計算）
  lib/sound.ts           Web Audio のシンセ効果音
  lib/speech.ts          読み上げ（public/voice の音声ファイルを再生／無い言葉だけ端末の音声）
  data/voiceLines.ts     読み上げる言葉の一覧
scripts/kanjivg_to_ts.py   KanjiVG の SVG → kanjiStrokes.ts 変換
scripts/generate-voice.ts  VOICEVOX で音声ファイルを作るスクリプト
public/voice/          読み上げ音声（VOICEVOX:冥鳴ひまり）
  lib/storage.ts         設定・進捗の localStorage 保存
  components/KanjiCanvas.tsx   書き順レール本体（入力・吸着・軌跡・おてほん）
  screens/               ホーム／練習／マイワールド／筆順チェック
```

## 漢字の追加方法

1. [KanjiVG](https://github.com/KanjiVG/kanjivg) の `kanji/<5桁16進>.svg`（例：一 → `04e00.svg`）を1つのフォルダに集める
2. `src/data/kanjiData.ts` の `KANJI_LIST` に1行追加し、`src/data/rewards.ts` にごほうびを追加
3. ストロークを作り直す（3つめの引数は収録する字をすべて並べた文字列）

```bash
python3 scripts/kanjivg_to_ts.py <SVGフォルダ> src/data/kanjiStrokes.ts "火水犬…"
```

4. `?check` の画面で、番号・書き始め・向きが教科書の筆順と合っているか確認する
   （KanjiVG は日本の筆順ですが、念のため。例：「王」「青」は縦画が2画目、「右」はノが先・「左」は横が先）
5. 下の手順で読み上げ音声を作り直す

## ライセンス・クレジット

- 筆順データ（`src/data/kanjiStrokes.ts`）：[KanjiVG](http://kanjivg.tagaini.net)（Copyright (C) Ulrich Apel）を変換したもので、**CC BY-SA 3.0** で配布します
- 読み上げ音声（`public/voice/`）：VOICEVOX:冥鳴ひまり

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
