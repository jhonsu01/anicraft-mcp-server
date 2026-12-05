<p align="center"><img src="icon.png" width="120" alt="AniCraft Bridge アイコン"></p>

<h1 align="center">AniCraft MCP Server</h1>

<p align="center">
  <a href="README.md">English</a> · <a href="README.es.md">Español</a> · <a href="README.pt-BR.md">Português</a> · <a href="README.fr.md">Français</a> · <a href="README.de.md">Deutsch</a> · <a href="README.ru.md">Русский</a> · <a href="README.zh-CN.md">简体中文</a> · <b>日本語</b> · <a href="README.ko.md">한국어</a>
</p>

<p align="center">
  お使いのコンピューターにインストールされた <b>AniCraft</b> で Claude に 2D アニメーションを作らせます — <b>Windows、macOS、Linux</b>：<br>
  イージング付きのキーフレームトゥイーンで動く図形とテキスト、Animate の .fla、そして GIF、MP4、WebM、APNG / WebP アニメ、HTML、Lottie、スプライトシート。
</p>

---

## なぜ

[AniCraft](https://github.com/storytold/anicraft) は Animate クラスのオープンソース 2D アニメーションスタジオで、画面なしの CLI（`anicraft-cli`）、400 以上のコマンド、MCP モードを備えています。この [Model Context Protocol](https://modelcontextprotocol.io) サーバーはそれを Claude 用の**ファイル入力 / ファイル出力ツール**にするので、次のように頼めます：

> *「跳ねるロゴの 2 秒アニメーションを GIF と MP4 で作って。」*
> *「このタイトルをフェードインしながら上にスライドさせて、Web サイト用の Lottie JSON にして。」*
> *「この .fla を単体で動く HTML ページとスプライトシートに書き出して。」*
> *「このアニメーションの 0、12、24 フレームを見せて。」*

姉妹プロジェクト： [designcraft-mcp-server](https://github.com/jhonsu01/designcraft-mcp-server), [effectcraft-mcp-server](https://github.com/jhonsu01/effectcraft-mcp-server), [lightcraft-mcp-server](https://github.com/jhonsu01/lightcraft-mcp-server), [photocraft-mcp-server](https://github.com/jhonsu01/photocraft-mcp-server), [vectorcraft-mcp-server](https://github.com/jhonsu01/vectorcraft-mcp-server), [filmcraft-mcp-server](https://github.com/jhonsu01/filmcraft-mcp-server), [pdfcraft-mcp-server](https://github.com/jhonsu01/pdfcraft-mcp-server), [wordcraft-mcp-server](https://github.com/jhonsu01/wordcraft-mcp-server), [soundcraft-mcp-server](https://github.com/jhonsu01/soundcraft-mcp-server), [deckcraft-mcp-server](https://github.com/jhonsu01/deckcraft-mcp-server), [gridcraft-mcp-server](https://github.com/jhonsu01/gridcraft-mcp-server), [figcraft-mcp-server](https://github.com/jhonsu01/figcraft-mcp-server), [texturecraft-mcp-server](https://github.com/jhonsu01/texturecraft-mcp-server), [materialcraft-mcp-server](https://github.com/jhonsu01/materialcraft-mcp-server), [solidcraft-mcp-server](https://github.com/jhonsu01/solidcraft-mcp-server), [mailcraft-mcp-server](https://github.com/jhonsu01/mailcraft-mcp-server)、[audacity-mcp-server](https://github.com/jhonsu01/audacity-mcp-server).

## 対応プラットフォーム

| OS | インストールする AniCraft パッケージ | サーバーが探す場所（設定不要） | 状態 |
| --- | --- | --- | --- |
| **Windows** 10/11（x64、x86、arm64） | MSI またはポータブル zip | `C:\Program Files\AniCraft`、`%LOCALAPPDATA%\Programs\AniCraft`、`PATH` | ✅ 検証済み（Windows 11） |
| **Linux**（x86_64、aarch64） | `.deb`、`.rpm` または `.tar.gz` | `/usr/bin`、`/usr/local/bin`、`/opt/anicraft/bin`、`~/.local/bin`、`PATH` | ✅ 検証済み（Debian 12、画面なし） |
| **macOS** 11+（Apple シリコンと Intel） | `.dmg`（アプリ）**に加えて** `anicraft-cli-<バージョン>-macos-universal.zip` | `/Applications/AniCraft.app`、`/usr/local/bin`、`/opt/homebrew/bin`、`~/.local/bin`、`~/bin`、`PATH` | 🟡 対応済み、Mac では未検証 |

ダウンロード：[AniCraft のリリース](https://github.com/storytold/anicraft/releases)（FreeBSD 用の tar.gz もあります。`ANICRAFT_DIR` で指定してください）。それ以外の場所なら `ANICRAFT_DIR`（フォルダー、`.tar.gz` のルート、`AniCraft.app`）または `ANICRAFT_CLI` を設定します。

- **macOS：** DMG にはアプリしか入っていません。別配布の `anicraft-cli` の zip を展開し、`anicraft-cli` を `/usr/local/bin` に移動してください（または `ANICRAFT_CLI` で指定）。初回起動時に Apple の公証がオンラインで確認されます。
- **Linux：** AppImage と Flatpak にはアプリしか入っておらず、`anicraft-cli` は含まれません。deb、rpm、tar.gz を使ってください。アプリが AppImage の場合は、`open_in_anicraft` が起動できるよう `ANICRAFT_APP` を設定します。GPU のないサーバーでの検証環境では `libxkbcommon0 libvulkan1 libegl1 mesa-vulkan-drivers libasound2 fontconfig` を使いました。 AniCraft は MP4 と WebM を ffmpeg で作ります。Linux ではインストールする（`apt install ffmpeg`）か、`ANICRAFT_FFMPEG` でその場所を指定してください。

## 仕組み

| 構成要素 | 内容 |
| --- | --- |
| **AniCraft エンジン**（`anicraft-cli mcp`） | AniCraft 自身のエンジン：ステージ、レイヤー、シンボル、イージング付きのクラシックトゥイーン、GIF / 動画 / HTML / Lottie / スプライトシートの書き出し。ジョブごとに新しく起動し、専用の一時フォルダーに閉じ込められ、AniCraft アプリには触れません。 |
| **MCP サーバー**（Node.js） | 9 個の高水準ツール。図形のレイヤーとキーフレームからアニメーションを組み立て（動くレイヤーはトゥイーン付きのシンボルになる）、出力を事前に確認し、フレームの画像を返します。 |

## ツール

| ツール | 機能 |
| --- | --- |
| `create_animation` | ステージ（サイズ、フレームレート、色）と、矩形・楕円・星形・多角形・線・SVG パス・テキストのレイヤー。各レイヤーのキーフレームが、イージング付きトゥイーンで移動・拡大縮小・回転・フェードさせます。.anicraft と GIF / MP4 / WebM / APNG / WebP / HTML / Lottie / 静止画 / スプライトシートで保存 |
| `edit_animation` | .anicraft や Animate の .fla / .xfl を変更：ステージ、レイヤーの追加・削除・名前変更・非表示・表示、または任意のコマンド。コピーとして保存 |
| `export_animation` | ファイル、リスト、フォルダー → GIF、MP4、WebM、APNG / WebP アニメ、HTML、Lottie、PNG / SVG の 1 フレーム、PNG / SVG 連番、スプライトシート、.anicraft |
| `render_frames` | 最大 6 フレームの画像。PNG として保存も可能 |
| `get_animation_info` | ステージ、フレームレート、長さ、シーン、キーフレームとトゥイーン付きのレイヤー、ライブラリ |
| `list_anicraft_catalog` | エンジンのコマンド、図形、イージング、テンプレート、形式 |
| `run_anicraft_commands` | 任意のエンジンコマンドと `anicraft_document`、`anicraft_render` を 1 セッションで実行（`$steps[N].フィールド` 参照）し、保存 |
| `open_in_anicraft` | アニメーションを AniCraft アプリで開く |
| `get_anicraft_status` | プラットフォーム、インストール、バージョン、コマンド |

| | |
| --- | --- |
| **読み込み** | .anicraft、Animate の .fla / .xfl |
| **書き出し** | .anicraft、GIF、MP4、WebM、APNG、WebP、HTML、Lottie JSON、PNG、SVG、PNG / SVG 連番、スプライトシート（PNG + JSON） |

位置はステージの左上からのピクセルで、y は下向き。フレームは 0 から数え、レイヤーは下から上の順に並べます。

## 例

```json
{
  "name": "Car",
  "width": 640, "height": 360, "fps": 24, "background": "#E3F2FD", "frames": 48,
  "layers": [
    { "name": "Ground", "shapes": [{ "kind": "rect", "x": 0, "y": 290, "w": 640, "h": 70, "fill": "#2E7D32" }] },
    { "name": "Sun", "shapes": [{ "kind": "ellipse", "x": 520, "y": 30, "w": 70, "h": 70, "fill": "#FBC02D" }],
      "keys": [{ "frame": 0, "alpha": 0 }, { "frame": 24, "alpha": 1, "ease": "QuadOut" }] },
    { "name": "Car",
      "shapes": [{ "kind": "rect", "x": 20, "y": 230, "w": 120, "h": 40, "radius": 8, "fill": "#1565C0" },
                 { "kind": "ellipse", "x": 35, "y": 260, "w": 30, "h": 30, "fill": "#212121" },
                 { "kind": "ellipse", "x": 95, "y": 260, "w": 30, "h": 30, "fill": "#212121" }],
      "keys": [{ "frame": 0 }, { "frame": 24, "x": 260, "ease": "QuadOut" }, { "frame": 47, "x": 460, "scale": 1.2 }] },
    { "name": "Title", "shapes": [{ "kind": "text", "text": "Let's go!", "x": 220, "y": 120, "size": 36, "bold": true, "color": "#0D47A1" }] }
  ],
  "formats": ["anicraft", "gif", "mp4", "lottie"],
  "output_dir": "C:\\Animations"
}
```

## 必要なもの

- `anicraft-cli` 付きの **AniCraft**（**0.3.0** で検証）。[対応プラットフォーム](#対応プラットフォーム)を参照
- Node.js ≥ 20（`.mcpb` でインストールする場合は Claude Desktop に同梱）

## インストール

### Claude Desktop（推奨、全プラットフォーム）

1. [最新リリース](https://github.com/jhonsu01/anicraft-mcp-server/releases/latest)から `anicraft-mcp-server.mcpb` をダウンロードします。
2. ダブルクリック（または Claude Desktop → *設定 → 拡張機能* にドラッグ）して **インストール** をクリックします。
3. 任意：AniCraft が標準の場所にない場合は、拡張機能の設定でそのフォルダーか `anicraft-cli` のパスを入力します。

### Claude Code と Cowork（プラグイン）

マーケットプレイス `jhonsu01/sunsam-plugins` を追加し（Claude Code では `/plugin marketplace add jhonsu01/sunsam-plugins`、Claude アプリでは *プラグイン → 追加 → マーケットプレイスを追加*）、**anicraft-bridge** をインストールします。

### Sunsam Code

[Sunsam Code](https://github.com/jhonsu01/marketplace-SunsamCode) のマーケットプレイスから **AniCraft Bridge** をインストールするか、`.mcpb` を *MCP → 拡張機能をインストール* にドロップします。

### Codex（OpenAI）

**推奨 — マーケットプレイス（更新を受け取れます）：** *プラグイン → 追加 → マーケットプレイスを追加* で、ソースに `jhonsu01/craft-marketplace`、参照に `main` を指定し、**Craft Bridges** から **AniCraft Bridge** をインストールします（[craft-marketplace](https://github.com/jhonsu01/craft-marketplace)）。新しいバージョンはマーケットプレイスの更新で届きます。または zip をアップロードします（Codex はアカウントに保存し、同じ名前の新しい zip を拒否します）：

1. [最新リリース](https://github.com/jhonsu01/anicraft-mcp-server/releases/latest)から `anicraft-mcp-server-<バージョン>-codex.zip` をダウンロードします。
2. Codex で *プラグイン → 追加 → 新しいプラグイン* を開き、zip を選んで **プラグインを追加** をクリックします。
3. Codex はサーバーを `node` で起動するため、`PATH` に Node.js ≥ 20 が必要です。AniCraft が標準の場所にない場合は、`ANICRAFT_DIR` または `ANICRAFT_CLI` をシステムの環境変数として設定してください（Codex にはローカルプラグイン用の設定画面がありません）。

### DeepSeek Harness

1. *Plugins → Add plugin* で `github:jhonsu01/craft-marketplace#path:/plugins/anicraft-mcp-server` を入力し、**Install**、続けて **Enable now** をクリックします。
2. Harness は独自の MCP クライアントと `node`（`PATH` に Node.js ≥ 20 が必要）でサーバーを起動します。ツールは `mcp__anicraft__<ツール>` として表示され、出力ファイルは Harness で開けるカードになります。
3. Harness はまだプラグインを自動更新しません。更新するには、プラグインをアンインストールして同じアドレスで再インストールしてください。

### Claude Code / その他の MCP クライアント

```bash
git clone https://github.com/jhonsu01/anicraft-mcp-server.git
cd anicraft-mcp-server
npm install
npm run build
```

Windows：

```bash
claude mcp add anicraft -- node "%CD%\dist\bundle.cjs"
```

macOS / Linux：

```bash
claude mcp add anicraft -- node "$PWD/dist/bundle.cjs"
```

## 設定

| 変数 | 意味 |
| --- | --- |
| `ANICRAFT_DIR` | AniCraft のフォルダー、その実行ファイルのいずれか、`.tar.gz` のルート（`bin/` を含む）または `AniCraft.app`。既定：自動検出 |
| `ANICRAFT_CLI` | `anicraft-cli` / `anicraft-cli.exe` のパス（`ANICRAFT_DIR` より優先） |
| `ANICRAFT_APP` | デスクトップアプリが別の場所にある場合のパス（例：Linux の AppImage） |
| `ANICRAFT_MCP_TIMEOUT` | エンジン呼び出し 1 回あたりの最大秒数（既定 3600） |

## 安全性

- `overwrite: true` でない限りファイルは**上書きされません**：フォルダーでは空いている名前（`_2`）を使い、既存の `output_path` はエラーになります。入力は読み取るだけで、編集したファイルは新しいコピー（`_edited`）としてのみ保存されます。
- パスはすべて絶対パスで指定します。エンジンは画面なしで動き、ジョブごとの専用一時フォルダーに閉じ込められ（入力はそこへコピーし、出力はそこから移動）、AniCraft アプリには一切触れません。
- すべてローカルで実行され、ネットワークにはアクセスしません。ジョブごとに専用のエンジンを一時フォルダーで動かし、最後に削除します。

## 開発

```bash
npm run build       # TypeScript + 単一ファイルのバンドル（dist/bundle.cjs）
npm test            # ユニットテスト（Windows、macOS、Linux のパス処理）
npm run test:e2e    # 実際の MCP stdio による 26 のエンドツーエンドチェック（合成アニメーション）
npm run pack:mcpb   # anicraft-mcp-server.mcpb
npm run pack:codex  # Codex / DeepSeek Harness 用プラグイン zip
```

Docker での Linux テスト（先に `anicraft-<バージョン>-linux-x86_64.tar.gz` を展開）：

```bash
docker run --rm -v "$PWD:/work:ro" -v "/path/to/anicraft-0.3.0-linux-x86_64:/opt/anicraft:ro" -e ANICRAFT_DIR=/opt/anicraft -w /work node:22-bookworm bash -c "apt-get update && apt-get install -y libxkbcommon0 libvulkan1 libegl1 mesa-vulkan-drivers libasound2 fontconfig ffmpeg && node scripts/e2e.mjs"
```

## ライセンス

Apache-2.0。AniCraft の著作権はその作者（Storytold）に帰属し、MIT または Apache-2.0 で提供されています。
本プロジェクトは AniCraft および Storytold とは無関係であり、承認も受けていません。Adobe Animate は Adobe の商標です。
