<p align="center"><img src="icon.png" width="120" alt="AniCraft Bridge 图标"></p>

<h1 align="center">AniCraft MCP Server</h1>

<p align="center">
  <a href="README.md">English</a> · <a href="README.es.md">Español</a> · <a href="README.pt-BR.md">Português</a> · <a href="README.fr.md">Français</a> · <a href="README.de.md">Deutsch</a> · <a href="README.ru.md">Русский</a> · <b>简体中文</b> · <a href="README.ja.md">日本語</a> · <a href="README.ko.md">한국어</a>
</p>

<p align="center">
  让 Claude 用你电脑上安装的 <b>AniCraft</b> 制作 2D 动画 — <b>Windows、macOS 和 Linux</b>：<br>
  带缓动关键帧补间的形状和文字、Animate .fla 文件，以及 GIF、MP4、WebM、APNG / WebP 动图、HTML、Lottie 和精灵图。
</p>

---

## 为什么

[AniCraft](https://github.com/storytold/anicraft) 是一款开源的、类似 Animate 的 2D 动画工作室，带无界面 CLI（`anicraft-cli`）、400 多个命令和 MCP 模式。这个 [Model Context Protocol](https://modelcontextprotocol.io) 服务器把它变成供 Claude 使用的**文件进 / 文件出工具**，你可以这样提问：

> *"做一个 2 秒的弹跳 logo 动画，导出 GIF 和 MP4。"*
> *"让这个标题淡入并上移，导出为网站用的 Lottie JSON。"*
> *"把这个 .fla 导出为独立的 HTML 页面和精灵图。"*
> *"给我看这个动画的第 0、12 和 24 帧。"*

同系列项目： [designcraft-mcp-server](https://github.com/jhonsu01/designcraft-mcp-server), [effectcraft-mcp-server](https://github.com/jhonsu01/effectcraft-mcp-server), [lightcraft-mcp-server](https://github.com/jhonsu01/lightcraft-mcp-server), [photocraft-mcp-server](https://github.com/jhonsu01/photocraft-mcp-server), [vectorcraft-mcp-server](https://github.com/jhonsu01/vectorcraft-mcp-server), [filmcraft-mcp-server](https://github.com/jhonsu01/filmcraft-mcp-server), [pdfcraft-mcp-server](https://github.com/jhonsu01/pdfcraft-mcp-server), [wordcraft-mcp-server](https://github.com/jhonsu01/wordcraft-mcp-server), [soundcraft-mcp-server](https://github.com/jhonsu01/soundcraft-mcp-server), [deckcraft-mcp-server](https://github.com/jhonsu01/deckcraft-mcp-server), [gridcraft-mcp-server](https://github.com/jhonsu01/gridcraft-mcp-server), [figcraft-mcp-server](https://github.com/jhonsu01/figcraft-mcp-server), [texturecraft-mcp-server](https://github.com/jhonsu01/texturecraft-mcp-server), [materialcraft-mcp-server](https://github.com/jhonsu01/materialcraft-mcp-server), [solidcraft-mcp-server](https://github.com/jhonsu01/solidcraft-mcp-server), [mailcraft-mcp-server](https://github.com/jhonsu01/mailcraft-mcp-server) 和 [audacity-mcp-server](https://github.com/jhonsu01/audacity-mcp-server).

## 平台

| 系统 | 需要安装的 AniCraft 包 | 服务器自动查找的位置（无需配置） | 状态 |
| --- | --- | --- | --- |
| **Windows** 10/11（x64、x86、arm64） | MSI 或便携 zip | `C:\Program Files\AniCraft`、`%LOCALAPPDATA%\Programs\AniCraft`、`PATH` | ✅ 已验证（Windows 11） |
| **Linux**（x86_64、aarch64） | `.deb`、`.rpm` 或 `.tar.gz` | `/usr/bin`、`/usr/local/bin`、`/opt/anicraft/bin`、`~/.local/bin`、`PATH` | ✅ 已验证（Debian 12，无界面） |
| **macOS** 11+（Apple 芯片和 Intel） | `.dmg`（应用）**加上** `anicraft-cli-<版本>-macos-universal.zip` | `/Applications/AniCraft.app`、`/usr/local/bin`、`/opt/homebrew/bin`、`~/.local/bin`、`~/bin`、`PATH` | 🟡 已支持，尚未在 Mac 上测试 |

全部下载：[AniCraft 发布页](https://github.com/storytold/anicraft/releases)（另有 FreeBSD 的 tar.gz，将 `ANICRAFT_DIR` 指向它即可）。其他位置：设置 `ANICRAFT_DIR`（文件夹、`.tar.gz` 根目录或 `AniCraft.app`）或 `ANICRAFT_CLI`。

- **macOS：** DMG 只包含应用。解压单独的 `anicraft-cli` zip，把 `anicraft-cli` 移到 `/usr/local/bin`（或用 `ANICRAFT_CLI` 指向它）。首次运行会联网检查 Apple 公证。
- **Linux：** AppImage 和 Flatpak 只包含应用，不含 `anicraft-cli`；请使用 deb、rpm 或 tar.gz。若应用是 AppImage，请设置 `ANICRAFT_APP`，以便 `open_in_anicraft` 能启动它。在没有 GPU 的服务器上，已验证的环境安装了 `libxkbcommon0 libvulkan1 libegl1 mesa-vulkan-drivers libasound2 fontconfig`。 AniCraft 通过 ffmpeg 生成 MP4 和 WebM：在 Linux 上请安装它（`apt install ffmpeg`）或用 `ANICRAFT_FFMPEG` 指向它。

## 工作原理

| 组成部分 | 说明 |
| --- | --- |
| **AniCraft 引擎**（`anicraft-cli mcp`） | AniCraft 自己的引擎：舞台、图层、元件、带缓动的传统补间，以及 GIF / 视频 / HTML / Lottie / 精灵图导出。每个任务都全新启动，被限制在私有临时文件夹中，绝不触及 AniCraft 应用。 |
| **MCP 服务器**（Node.js） | 9 个高级工具。根据形状图层和关键帧构建动画（每个运动的图层变成带补间的元件），事先检查每个输出，并返回某一帧的图片。 |

## 工具

| 工具 | 功能 |
| --- | --- |
| `create_animation` | 舞台（尺寸、帧率、颜色）以及由矩形、椭圆、星形、多边形、线条、SVG 路径和文字组成的图层，每个图层都有关键帧，用缓动补间移动、缩放、旋转和淡化它；保存为 .anicraft 及 GIF / MP4 / WebM / APNG / WebP / HTML / Lottie / 单帧 / 精灵图 |
| `edit_animation` | 修改 .anicraft 或 Animate .fla / .xfl：舞台，添加、删除、重命名、隐藏或显示图层，或任意命令；另存为副本 |
| `export_animation` | 一个文件、一组文件或一个文件夹 → GIF、MP4、WebM、APNG / WebP 动图、HTML、Lottie、PNG / SVG 单帧、PNG / SVG 序列、精灵图或 .anicraft |
| `render_frames` | 最多 6 帧的图片，可另存为 PNG |
| `get_animation_info` | 舞台、帧率、时长、场景、带关键帧和补间的图层、库 |
| `list_anicraft_catalog` | 引擎命令、形状、缓动、模板和格式 |
| `run_anicraft_commands` | 在一个会话中运行任意引擎命令以及 `anicraft_document`、`anicraft_render`（`$steps[N].字段` 引用），然后保存 |
| `open_in_anicraft` | 在 AniCraft 应用中打开动画 |
| `get_anicraft_status` | 平台、安装、版本和命令 |

| | |
| --- | --- |
| **读取** | .anicraft、Animate .fla / .xfl |
| **写入** | .anicraft、GIF、MP4、WebM、APNG、WebP、HTML、Lottie JSON、PNG、SVG、PNG / SVG 序列、精灵图（PNG + JSON） |

位置为舞台像素，从左上角起，y 向下；帧从 0 开始；图层从下往上列出。

## 示例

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

## 要求

- 带 `anicraft-cli` 的 **AniCraft**（已用 **0.3.0** 测试）；见[平台](#平台)
- Node.js ≥ 20（通过 `.mcpb` 安装时由 Claude Desktop 自带）

## 安装

### Claude Desktop（推荐，所有平台）

1. 从[最新发布](https://github.com/jhonsu01/anicraft-mcp-server/releases/latest)下载 `anicraft-mcp-server.mcpb`。
2. 双击它（或拖入 Claude Desktop → *设置 → 扩展*），然后点击 **安装**。
3. 可选：如果 AniCraft 不在标准位置，在扩展设置中填写其文件夹或 `anicraft-cli` 的路径。

### Claude Code 与 Cowork（插件）

添加插件市场 `jhonsu01/sunsam-plugins`（Claude Code 中：`/plugin marketplace add jhonsu01/sunsam-plugins`；Claude 应用中：*插件 → 添加 → 添加插件市场*），然后安装 **anicraft-bridge**。

### Sunsam Code

从 [Sunsam Code](https://github.com/jhonsu01/marketplace-SunsamCode) 插件市场安装 **AniCraft Bridge**，或把 `.mcpb` 拖到 *MCP → 安装扩展*。

### Codex（OpenAI）

**推荐 —— 插件市场（可获得更新）：** *插件 → 添加 → 添加插件市场*，来源 `jhonsu01/craft-marketplace`，引用 `main`，然后从 **Craft Bridges** 安装 **AniCraft Bridge**（[craft-marketplace](https://github.com/jhonsu01/craft-marketplace)）。刷新插件市场即可获得新版本。或者上传 zip（Codex 会把它保存在你的账户中，并拒绝同名的新版 zip）：

1. 从[最新发布](https://github.com/jhonsu01/anicraft-mcp-server/releases/latest)下载 `anicraft-mcp-server-<版本>-codex.zip`。
2. 在 Codex 中：*插件 → 添加 → 新插件*，选择该 zip，然后点击 **添加插件**。
3. Codex 用 `node` 启动服务器，因此 `PATH` 中必须有 Node.js ≥ 20。如果 AniCraft 不在标准位置，请把 `ANICRAFT_DIR` 或 `ANICRAFT_CLI` 设为系统环境变量（Codex 没有本地插件的设置表单）。

### DeepSeek Harness

1. *Plugins → Add plugin*，输入 `github:jhonsu01/craft-marketplace#path:/plugins/anicraft-mcp-server`，点击 **Install**，再点击 **Enable now**。
2. Harness 用自带的 MCP 客户端和 `node`（`PATH` 中需有 Node.js ≥ 20）启动服务器；工具显示为 `mcp__anicraft__<工具>`，输出文件显示为可在 Harness 中打开的卡片。
3. Harness 目前不会自动更新插件：要更新，请卸载插件后用同一地址重新安装。

### Claude Code / 其他 MCP 客户端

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

## 配置

| 变量 | 含义 |
| --- | --- |
| `ANICRAFT_DIR` | AniCraft 文件夹、其中某个可执行文件、`.tar.gz` 根目录（含 `bin/`）或 `AniCraft.app`。默认：自动检测 |
| `ANICRAFT_CLI` | `anicraft-cli` / `anicraft-cli.exe` 的路径（优先于 `ANICRAFT_DIR`） |
| `ANICRAFT_APP` | 桌面应用在其他位置时的路径（例如 Linux 的 AppImage） |
| `ANICRAFT_MCP_TIMEOUT` | 每次调用引擎的最长秒数（默认 3600） |

## 安全

- 除非设置 `overwrite: true`，否则**绝不覆盖**文件：在文件夹中会使用空闲的名称（`_2`），已存在的 `output_path` 会报错。输入文件只读；编辑后的文件只会另存为新副本（`_edited`）。
- 所有路径必须是绝对路径。引擎以无界面方式运行，每个任务都被限制在一个私有临时文件夹中（输入复制进去，输出移出来），绝不会触及 AniCraft 应用。
- 一切都在本地运行，不访问网络。每个任务使用独立引擎，运行在结束后会被删除的临时文件夹中。

## 开发

```bash
npm run build       # TypeScript + 单文件 bundle（dist/bundle.cjs）
npm test            # 单元测试（Windows、macOS 和 Linux 路径逻辑）
npm run test:e2e    # 26 项端到端检查，通过真实 MCP stdio 运行（合成动画）
npm run pack:mcpb   # anicraft-mcp-server.mcpb
npm run pack:codex  # Codex / DeepSeek Harness 插件 zip
```

在 Docker 中测试 Linux（先解压 `anicraft-<版本>-linux-x86_64.tar.gz`）：

```bash
docker run --rm -v "$PWD:/work:ro" -v "/path/to/anicraft-0.3.0-linux-x86_64:/opt/anicraft:ro" -e ANICRAFT_DIR=/opt/anicraft -w /work node:22-bookworm bash -c "apt-get update && apt-get install -y libxkbcommon0 libvulkan1 libegl1 mesa-vulkan-drivers libasound2 fontconfig ffmpeg && node scripts/e2e.mjs"
```

## 许可证

Apache-2.0。AniCraft 版权归其作者（Storytold）所有，采用 MIT 或 Apache-2.0。
本项目与 AniCraft 或 Storytold 无关，也未获其认可。Adobe Animate 是 Adobe 的商标。
