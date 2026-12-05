<p align="center"><img src="icon.png" width="120" alt="Значок AniCraft Bridge"></p>

<h1 align="center">AniCraft MCP Server</h1>

<p align="center">
  <a href="README.md">English</a> · <a href="README.es.md">Español</a> · <a href="README.pt-BR.md">Português</a> · <a href="README.fr.md">Français</a> · <a href="README.de.md">Deutsch</a> · <b>Русский</b> · <a href="README.zh-CN.md">简体中文</a> · <a href="README.ja.md">日本語</a> · <a href="README.ko.md">한국어</a>
</p>

<p align="center">
  Пусть Claude делает 2D-анимацию в <b>AniCraft</b>, установленном на вашем компьютере, — <b>Windows, macOS и Linux</b>:<br>
  фигуры и текст с плавными твинами между ключевыми кадрами, файлы .fla из Animate, а также GIF, MP4, WebM, анимированные PNG / WebP, HTML, Lottie и спрайт-листы.
</p>

---

## Зачем

[AniCraft](https://github.com/storytold/anicraft) — открытая студия 2D-анимации в духе Animate с CLI без интерфейса (`anicraft-cli`), более чем 400 командами и режимом MCP. Этот сервер [Model Context Protocol](https://modelcontextprotocol.io) превращает её в **инструменты «файл на входе — файл на выходе»** для Claude, чтобы можно было попросить:

> *«Сделай 2-секундную анимацию прыгающего логотипа в GIF и MP4».*
> *«Анимируй этот заголовок: появление и подъём, в Lottie JSON для сайта».*
> *«Экспортируй этот .fla в самостоятельную HTML-страницу и спрайт-лист».*
> *«Покажи кадры 0, 12 и 24 этой анимации».*

Родственные проекты: [designcraft-mcp-server](https://github.com/jhonsu01/designcraft-mcp-server), [effectcraft-mcp-server](https://github.com/jhonsu01/effectcraft-mcp-server), [lightcraft-mcp-server](https://github.com/jhonsu01/lightcraft-mcp-server), [photocraft-mcp-server](https://github.com/jhonsu01/photocraft-mcp-server), [vectorcraft-mcp-server](https://github.com/jhonsu01/vectorcraft-mcp-server), [filmcraft-mcp-server](https://github.com/jhonsu01/filmcraft-mcp-server), [pdfcraft-mcp-server](https://github.com/jhonsu01/pdfcraft-mcp-server), [wordcraft-mcp-server](https://github.com/jhonsu01/wordcraft-mcp-server), [soundcraft-mcp-server](https://github.com/jhonsu01/soundcraft-mcp-server), [deckcraft-mcp-server](https://github.com/jhonsu01/deckcraft-mcp-server), [gridcraft-mcp-server](https://github.com/jhonsu01/gridcraft-mcp-server), [figcraft-mcp-server](https://github.com/jhonsu01/figcraft-mcp-server), [texturecraft-mcp-server](https://github.com/jhonsu01/texturecraft-mcp-server), [materialcraft-mcp-server](https://github.com/jhonsu01/materialcraft-mcp-server), [solidcraft-mcp-server](https://github.com/jhonsu01/solidcraft-mcp-server), [mailcraft-mcp-server](https://github.com/jhonsu01/mailcraft-mcp-server) и [audacity-mcp-server](https://github.com/jhonsu01/audacity-mcp-server).

## Платформы

| ОС | Какой пакет AniCraft установить | Где сервер его находит (без настройки) | Статус |
| --- | --- | --- | --- |
| **Windows** 10/11 (x64, x86, arm64) | MSI или переносной zip | `C:\Program Files\AniCraft`, `C:\Program Files\ArtCraft\AniCraft`, `%LOCALAPPDATA%\Programs\AniCraft`, `PATH` | ✅ Проверено (Windows 11) |
| **Linux** (x86_64, aarch64, riscv64) | `.deb`, `.rpm` или `.tar.gz` | `/usr/bin`, `/usr/local/bin`, `/opt/anicraft/bin`, `~/.local/bin`, `PATH` | ✅ Проверено (Debian 12, без графики) |
| **macOS** 11+ (Apple silicon и Intel) | `.dmg` (приложение) **плюс** `anicraft-cli-<версия>-macos-universal.zip` | `/Applications/AniCraft.app`, `/usr/local/bin`, `/opt/homebrew/bin`, `~/.local/bin`, `~/bin`, `PATH` | 🟡 Поддерживается, на Mac ещё не проверено |

Все загрузки: [релизы AniCraft](https://github.com/storytold/anicraft/releases) (есть и tar.gz для FreeBSD — укажите его в `ANICRAFT_DIR`). В любом другом месте задайте `ANICRAFT_DIR` (папка, корень `.tar.gz` или `AniCraft.app`) или `ANICRAFT_CLI`.

- **macOS:** в DMG только само приложение. Распакуйте отдельный zip с `anicraft-cli` и переместите `anicraft-cli` в `/usr/local/bin` (или укажите его в `ANICRAFT_CLI`). При первом запуске нотаризация Apple проверяется через интернет.
- **Linux:** AppImage и Flatpak содержат только приложение, без `anicraft-cli`; используйте deb, rpm или tar.gz. Для приложения в AppImage задайте `ANICRAFT_APP`, чтобы `open_in_anicraft` мог его запустить. На сервере без GPU в проверенной конфигурации использовались `libxkbcommon0 libvulkan1 libegl1 mesa-vulkan-drivers libasound2 fontconfig`. AniCraft делает MP4 и WebM через ffmpeg: в Linux установите его (`apt install ffmpeg`) или укажите путь в `ANICRAFT_FFMPEG`.

## Как это работает

| Часть | Что это |
| --- | --- |
| **Движок AniCraft** (`anicraft-cli mcp`) | Собственный движок AniCraft: сцена, слои, символы, классические твины с замедлением и экспорт в GIF / видео / HTML / Lottie / спрайт-листы. Запускается заново для каждой задачи, ограничен отдельной временной папкой и никогда не трогает приложение AniCraft. |
| **MCP-сервер** (Node.js) | 9 высокоуровневых инструментов. Собирает анимацию из слоёв с фигурами и ключевыми кадрами (каждый движущийся слой становится символом со своими твинами), заранее проверяет каждый результат и возвращает изображение кадра. |

## Инструменты

| Инструмент | Что делает |
| --- | --- |
| `create_animation` | Сцена (размер, частота кадров, цвет) и слои из прямоугольников, эллипсов, звёзд, многоугольников, линий, SVG-контуров и текста, у каждого — ключевые кадры, которые двигают, масштабируют, поворачивают и растворяют его плавными твинами; сохраняется как .anicraft и GIF / MP4 / WebM / APNG / WebP / HTML / Lottie / кадры / спрайт-листы |
| `edit_animation` | Изменённый .anicraft или .fla / .xfl из Animate: сцена, слои добавлены, удалены, переименованы, скрыты или показаны, либо любые команды; сохраняется как копия |
| `export_animation` | Файл, список или папка → GIF, MP4, WebM, анимированные PNG / WebP, HTML, Lottie, кадр в PNG / SVG, последовательности PNG / SVG, спрайт-листы или .anicraft |
| `render_frames` | Изображения до 6 кадров, по желанию сохраняются как PNG |
| `get_animation_info` | Сцена, частота кадров, длительность, сцены, слои с ключевыми кадрами и твинами, библиотека |
| `list_anicraft_catalog` | Команды движка, фигуры, замедления, шаблоны и форматы |
| `run_anicraft_commands` | Любые команды движка плюс `anicraft_document`, `anicraft_render` в одном сеансе (ссылки `$steps[N].поле`), затем сохранение |
| `open_in_anicraft` | Открывает анимации в приложении AniCraft |
| `get_anicraft_status` | Платформа, установка, версия и команды |

| | |
| --- | --- |
| **Читает** | .anicraft, .fla / .xfl из Animate |
| **Пишет** | .anicraft, GIF, MP4, WebM, APNG, WebP, HTML, Lottie JSON, PNG, SVG, последовательности PNG / SVG, спрайт-листы (PNG + JSON) |

Позиции — пиксели сцены от левого верхнего угла, y вниз; кадры нумеруются с 0; слои перечисляются снизу вверх.

## Пример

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

## Требования

- **AniCraft** с `anicraft-cli` (проверено на **0.3.0**); см. [Платформы](#платформы)
- Node.js ≥ 20 (входит в Claude Desktop при установке `.mcpb`)

## Установка

### Claude Desktop (рекомендуется, все платформы)

1. Скачайте `anicraft-mcp-server.mcpb` из [последнего релиза](https://github.com/jhonsu01/anicraft-mcp-server/releases/latest).
2. Дважды щёлкните по файлу (или перетащите его в Claude Desktop → *Настройки → Расширения*) и нажмите **Установить**.
3. По желанию: если AniCraft установлен не в стандартное место, укажите его папку или путь к `anicraft-cli` в настройках расширения.

### Claude Code и Cowork (плагин)

Добавьте маркетплейс `jhonsu01/sunsam-plugins` (в Claude Code: `/plugin marketplace add jhonsu01/sunsam-plugins`; в приложении Claude: *Plugins → Add → Add marketplace*) и установите **anicraft-bridge**.

### Sunsam Code

Установите **AniCraft Bridge** из маркетплейса [Sunsam Code](https://github.com/jhonsu01/marketplace-SunsamCode) или перетащите `.mcpb` в *MCP → Установить расширение*.

### Codex (OpenAI)

**Рекомендуется — маркетплейс (получает обновления):** *Плагины → Добавить → Добавить маркетплейс*, источник `jhonsu01/craft-marketplace`, ссылка `main`, затем установите **AniCraft Bridge** из **Craft Bridges** ([craft-marketplace](https://github.com/jhonsu01/craft-marketplace)). Новые версии приходят при обновлении маркетплейса. Или загрузите zip (Codex сохранит его в вашей учётной записи и отклонит более новый zip с тем же именем):

1. Скачайте `anicraft-mcp-server-<версия>-codex.zip` из [последнего релиза](https://github.com/jhonsu01/anicraft-mcp-server/releases/latest).
2. В Codex: *Плагины → Добавить → Новый плагин*, выберите zip и нажмите **Добавить плагин**.
3. Codex запускает сервер через `node`, поэтому Node.js ≥ 20 должен быть в `PATH`. Если AniCraft установлен не в стандартное место, задайте `ANICRAFT_DIR` или `ANICRAFT_CLI` как системные переменные окружения (у Codex нет формы настроек для локальных плагинов).

### DeepSeek Harness

1. *Plugins → Add plugin*, введите `github:jhonsu01/craft-marketplace#path:/plugins/anicraft-mcp-server` и нажмите **Install**, затем **Enable now**.
2. Harness запускает сервер через свой MCP-клиент и `node` (Node.js ≥ 20 в `PATH`); инструменты появляются как `mcp__anicraft__<инструмент>`, а выходные файлы — как карточки, которые открываются в Harness.
3. Harness пока не обновляет плагины сам: чтобы обновить, удалите плагин и установите его снова по тому же адресу.

### Claude Code / другие MCP-клиенты

```bash
git clone https://github.com/jhonsu01/anicraft-mcp-server.git
cd anicraft-mcp-server
npm install
npm run build
```

Windows:

```bash
claude mcp add anicraft -- node "%CD%\dist\bundle.cjs"
```

macOS / Linux:

```bash
claude mcp add anicraft -- node "$PWD/dist/bundle.cjs"
```

## Настройка

| Переменная | Значение |
| --- | --- |
| `ANICRAFT_DIR` | Папка AniCraft, один из его исполняемых файлов, корень `.tar.gz` (с `bin/`) или `AniCraft.app`. По умолчанию: автоопределение |
| `ANICRAFT_CLI` | Путь к `anicraft-cli` / `anicraft-cli.exe` (важнее, чем `ANICRAFT_DIR`) |
| `ANICRAFT_APP` | Путь к настольному приложению, если оно лежит в другом месте (например, AppImage в Linux) |
| `ANICRAFT_MCP_TIMEOUT` | Максимум секунд на один вызов движка (по умолчанию 3600) |

## Безопасность

- Файлы **никогда не перезаписываются** без `overwrite: true`: в папках берётся свободное имя (`_2`), а существующий `output_path` — ошибка. Входные файлы только читаются; изменённый файл сохраняется только как новая копия (`_edited`).
- Все пути должны быть абсолютными. Движок работает без интерфейса, ограниченный отдельной временной папкой для каждой задачи (входные файлы копируются туда, результаты переносятся оттуда), и никогда не трогает приложение AniCraft.
- Всё выполняется локально, без доступа к сети. Каждая задача использует отдельный движок во временной папке, которая удаляется в конце.

## Разработка

```bash
npm run build       # TypeScript + бандл в одном файле (dist/bundle.cjs)
npm test            # модульные тесты (логика путей Windows, macOS и Linux)
npm run test:e2e    # 22 сквозных проверок через настоящий MCP stdio (синтетические анимации)
npm run pack:mcpb   # anicraft-mcp-server.mcpb
npm run pack:codex  # zip плагина для Codex / DeepSeek Harness
```

Проверка Linux в Docker (сначала распакуйте `anicraft-<версия>-linux-x86_64.tar.gz`):

```bash
docker run --rm -v "$PWD:/work:ro" -v "/путь/к/anicraft-0.3.0-linux-x86_64:/opt/anicraft:ro" -e ANICRAFT_DIR=/opt/anicraft -w /work node:22-bookworm bash -c "apt-get update && apt-get install -y libxkbcommon0 libvulkan1 libegl1 mesa-vulkan-drivers libasound2 fontconfig ffmpeg && node scripts/e2e.mjs"
```

## Лицензия

Apache-2.0. AniCraft © его авторы (Storytold), MIT или Apache-2.0.
Этот проект не связан с AniCraft или Storytold и не одобрен ими. Adobe Animate — товарный знак Adobe.
