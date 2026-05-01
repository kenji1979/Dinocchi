# Dinocchi / たまごザウルス

小学2年生向けの、恐竜版たまごっち風ブラウザ育成ゲームです。

## 遊び方

`index.html` をブラウザで開くか、ローカルサーバーで配信してください。

```bash
python3 -m http.server 8080
```

その後、ブラウザで `http://localhost:8080` を開きます。

## 別拠点で初めて開発を継続する手順

### 1. 必要なもの

- Git
- Python 3
- ブラウザ（Safari / Chrome / Edge など）

このアプリは静的なHTML/CSS/JavaScriptだけで動くため、npm installなどの依存関係セットアップは不要です。

### 2. リポジトリを取得する

```bash
git clone https://github.com/kenji1979/Dinocchi.git
cd Dinocchi
```

開発中のブラウザ版を確認する場合は、以下のブランチを取得します。

```bash
git fetch origin cursor/dino-pet-browser-game-5041
git checkout cursor/dino-pet-browser-game-5041
```

### 3. ローカルで実行する

```bash
python3 -m http.server 8080
```

ブラウザで以下を開きます。

```text
http://localhost:8080
```

別端末やiPhone/iPadから確認したい場合は、開発PCと同じWi-Fiに接続し、開発PCのローカルIPアドレスを使って開きます。

```text
http://<開発PCのIPアドレス>:8080
```

例:

```text
http://192.168.1.20:8080
```

### 4. iPhone / iPadで確認するポイント

- 画面下のお世話ボタンが押しやすいか
- 卵、恐竜、吹き出しが画面内に収まっているか
- 音ボタンを押した後に効果音/BGMが鳴るか
- Safariでリロードしても進行が保存されているか
- 縦向き/横向きで大きな崩れがないか

音はブラウザ仕様により、最初に音ボタンをタップした後に再生されます。

### 5. 開発を続けるときに主に編集するファイル

- `index.html`: 画面構造
- `styles.css`: 見た目、レスポンシブ、恐竜デザイン、アニメーション
- `app.js`: ゲームロジック、パラメータ、音、保存処理
- `README.md`: 実行手順や仕様メモ

### 6. 動作確認

変更後は最低限以下を確認してください。

```bash
python3 - <<'PY'
from html.parser import HTMLParser
from pathlib import Path

HTMLParser().feed(Path("index.html").read_text(encoding="utf-8"))
css = Path("styles.css").read_text(encoding="utf-8")
if css.count("{") != css.count("}"):
    raise SystemExit("CSS brace mismatch")
for name in ["index.html", "styles.css", "app.js"]:
    print(name, len(Path(name).read_text(encoding="utf-8")))
print("basic checks passed")
PY
```

サーバー起動後に、以下のURLが開けることも確認します。

- `http://localhost:8080/`
- `http://localhost:8080/index.html`
- `http://localhost:8080/styles.css`
- `http://localhost:8080/app.js`

### 7. 開発を保存して共有する

```bash
git status
git add index.html styles.css app.js README.md
git commit -m "Describe your change"
git push -u origin cursor/dino-pet-browser-game-5041
```

別ブランチで作業する場合は、`main` から新しいブランチを作成してください。

```bash
git checkout main
git pull origin main
git checkout -b cursor/<作業内容>-5041
```

## 実装済み機能

- 卵をタップしてふ化
- テリジノサウルス、ティラノサウルス、プテラノドン、モササウルスからランダム誕生
- 2頭身のコミカルなCSS恐竜デザイン
- iPad Pro / iPhone11向けレスポンシブUI
- ごはん、あそぶ、おふろ、ねる、なでる、たんけん
- おなか、ごきげん、げんき、なかよし、せいちょうパラメータ
- 自動セリフ、ステータス低下、成長表示
- 図鑑、宝物、シール、今日のミッション
- Web Audio APIによる効果音と簡易BGM
- localStorageによる進行保存
