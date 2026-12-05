<p align="center"><img src="icon.png" width="120" alt="AniCraft Bridge 아이콘"></p>

<h1 align="center">AniCraft MCP Server</h1>

<p align="center">
  <a href="README.md">English</a> · <a href="README.es.md">Español</a> · <a href="README.pt-BR.md">Português</a> · <a href="README.fr.md">Français</a> · <a href="README.de.md">Deutsch</a> · <a href="README.ru.md">Русский</a> · <a href="README.zh-CN.md">简体中文</a> · <a href="README.ja.md">日本語</a> · <b>한국어</b>
</p>

<p align="center">
  컴퓨터에 설치된 <b>AniCraft</b>로 Claude가 2D 애니메이션을 만들게 하세요 — <b>Windows, macOS, Linux</b>:<br>
  이징이 들어간 키프레임 트윈으로 움직이는 도형과 텍스트, Animate .fla 파일, 그리고 GIF, MP4, WebM, 애니메이션 PNG / WebP, HTML, Lottie, 스프라이트 시트.
</p>

---

## 왜 필요한가

[AniCraft](https://github.com/storytold/anicraft)는 Animate급 오픈 소스 2D 애니메이션 스튜디오로, 화면 없는 CLI(`anicraft-cli`), 400개가 넘는 명령, MCP 모드를 갖추고 있습니다. 이 [Model Context Protocol](https://modelcontextprotocol.io) 서버는 이를 Claude용 **파일 입력 / 파일 출력 도구**로 바꿔 다음과 같이 요청할 수 있게 합니다:

> *"튀어 오르는 로고의 2초짜리 애니메이션을 GIF와 MP4로 만들어 줘."*
> *"이 제목이 서서히 나타나며 위로 올라오게 하고, 웹사이트용 Lottie JSON으로 만들어 줘."*
> *"이 .fla를 독립 실행되는 HTML 페이지와 스프라이트 시트로 내보내 줘."*
> *"이 애니메이션의 0, 12, 24 프레임을 보여 줘."*

형제 프로젝트: [designcraft-mcp-server](https://github.com/jhonsu01/designcraft-mcp-server), [effectcraft-mcp-server](https://github.com/jhonsu01/effectcraft-mcp-server), [lightcraft-mcp-server](https://github.com/jhonsu01/lightcraft-mcp-server), [photocraft-mcp-server](https://github.com/jhonsu01/photocraft-mcp-server), [vectorcraft-mcp-server](https://github.com/jhonsu01/vectorcraft-mcp-server), [filmcraft-mcp-server](https://github.com/jhonsu01/filmcraft-mcp-server), [pdfcraft-mcp-server](https://github.com/jhonsu01/pdfcraft-mcp-server), [wordcraft-mcp-server](https://github.com/jhonsu01/wordcraft-mcp-server), [soundcraft-mcp-server](https://github.com/jhonsu01/soundcraft-mcp-server), [deckcraft-mcp-server](https://github.com/jhonsu01/deckcraft-mcp-server), [gridcraft-mcp-server](https://github.com/jhonsu01/gridcraft-mcp-server), [figcraft-mcp-server](https://github.com/jhonsu01/figcraft-mcp-server), [texturecraft-mcp-server](https://github.com/jhonsu01/texturecraft-mcp-server), [materialcraft-mcp-server](https://github.com/jhonsu01/materialcraft-mcp-server), [solidcraft-mcp-server](https://github.com/jhonsu01/solidcraft-mcp-server), [mailcraft-mcp-server](https://github.com/jhonsu01/mailcraft-mcp-server), [audacity-mcp-server](https://github.com/jhonsu01/audacity-mcp-server).

## 플랫폼

| OS | 설치할 AniCraft 패키지 | 서버가 찾는 위치(설정 불필요) | 상태 |
| --- | --- | --- | --- |
| **Windows** 10/11 (x64, x86, arm64) | MSI 또는 포터블 zip | `C:\Program Files\AniCraft`, `C:\Program Files\ArtCraft\AniCraft`, `%LOCALAPPDATA%\Programs\AniCraft`, `PATH` | ✅ 검증됨 (Windows 11) |
| **Linux** (x86_64, aarch64, riscv64) | `.deb`, `.rpm` 또는 `.tar.gz` | `/usr/bin`, `/usr/local/bin`, `/opt/anicraft/bin`, `~/.local/bin`, `PATH` | ✅ 검증됨 (Debian 12, 화면 없음) |
| **macOS** 11+ (Apple 실리콘 및 Intel) | `.dmg`(앱) **와 함께** `anicraft-cli-<버전>-macos-universal.zip` | `/Applications/AniCraft.app`, `/usr/local/bin`, `/opt/homebrew/bin`, `~/.local/bin`, `~/bin`, `PATH` | 🟡 지원됨, Mac에서는 아직 미검증 |

모든 다운로드: [AniCraft 릴리스](https://github.com/storytold/anicraft/releases) (FreeBSD용 tar.gz도 있습니다. `ANICRAFT_DIR`로 지정하세요). 다른 위치라면 `ANICRAFT_DIR`(폴더, `.tar.gz` 루트 또는 `AniCraft.app`)이나 `ANICRAFT_CLI`를 설정하세요.

- **macOS:** DMG에는 앱만 들어 있습니다. 별도의 `anicraft-cli` zip을 풀고 `anicraft-cli`를 `/usr/local/bin`으로 옮기세요(또는 `ANICRAFT_CLI`로 지정). 처음 실행할 때 Apple 공증을 온라인으로 확인합니다.
- **Linux:** AppImage와 Flatpak에는 앱만 있고 `anicraft-cli`는 없습니다. deb, rpm 또는 tar.gz를 사용하세요. 앱이 AppImage라면 `open_in_anicraft`가 실행할 수 있도록 `ANICRAFT_APP`을 설정하세요. GPU가 없는 서버에서 검증한 환경은 `libxkbcommon0 libvulkan1 libegl1 mesa-vulkan-drivers libasound2 fontconfig`를 사용했습니다. AniCraft는 ffmpeg로 MP4와 WebM을 만듭니다. Linux에서는 설치하거나(`apt install ffmpeg`) `ANICRAFT_FFMPEG`로 위치를 지정하세요.

## 작동 방식

| 구성 요소 | 설명 |
| --- | --- |
| **AniCraft 엔진**(`anicraft-cli mcp`) | AniCraft 자체 엔진: 무대, 레이어, 심볼, 이징이 있는 클래식 트윈, GIF / 동영상 / HTML / Lottie / 스프라이트 시트 내보내기. 작업마다 새로 시작하고 전용 임시 폴더에 갇혀 있으며 AniCraft 앱은 건드리지 않습니다. |
| **MCP 서버**(Node.js) | 고수준 도구 9개. 도형 레이어와 키프레임으로 애니메이션을 만들고(움직이는 레이어는 트윈이 있는 심볼이 됨), 모든 출력을 미리 확인한 뒤 한 프레임의 이미지를 돌려줍니다. |

## 도구

| 도구 | 기능 |
| --- | --- |
| `create_animation` | 무대(크기, 프레임 속도, 색)와 사각형, 타원, 별, 다각형, 선, SVG 경로, 텍스트 레이어. 각 레이어의 키프레임이 이징 트윈으로 이동, 크기 조절, 회전, 페이드시킵니다. .anicraft와 GIF / MP4 / WebM / APNG / WebP / HTML / Lottie / 프레임 / 스프라이트 시트로 저장 |
| `edit_animation` | .anicraft 또는 Animate .fla / .xfl 변경: 무대, 레이어 추가·삭제·이름 변경·숨기기·표시, 또는 아무 명령. 사본으로 저장 |
| `export_animation` | 파일 하나, 목록 또는 폴더 → GIF, MP4, WebM, 애니메이션 PNG / WebP, HTML, Lottie, PNG / SVG 한 프레임, PNG / SVG 시퀀스, 스프라이트 시트 또는 .anicraft |
| `render_frames` | 최대 6개 프레임의 이미지, PNG로 저장 가능 |
| `get_animation_info` | 무대, 프레임 속도, 길이, 장면, 키프레임과 트윈이 있는 레이어, 라이브러리 |
| `list_anicraft_catalog` | 엔진 명령, 도형, 이징, 템플릿, 형식 |
| `run_anicraft_commands` | 한 세션에서 모든 엔진 명령과 `anicraft_document`, `anicraft_render` 실행(`$steps[N].필드` 참조) 후 저장 |
| `open_in_anicraft` | AniCraft 앱에서 애니메이션 열기 |
| `get_anicraft_status` | 플랫폼, 설치, 버전, 명령 |

| | |
| --- | --- |
| **읽기** | .anicraft, Animate .fla / .xfl |
| **쓰기** | .anicraft, GIF, MP4, WebM, APNG, WebP, HTML, Lottie JSON, PNG, SVG, PNG / SVG 시퀀스, 스프라이트 시트(PNG + JSON) |

위치는 무대 왼쪽 위부터의 픽셀이며 y는 아래쪽입니다. 프레임은 0부터 세고, 레이어는 아래에서 위 순서로 나열합니다.

## 예시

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

## 요구 사항

- `anicraft-cli`가 포함된 **AniCraft**(**0.3.0**으로 검증), [플랫폼](#플랫폼) 참고
- Node.js ≥ 20 (`.mcpb`로 설치할 때는 Claude Desktop에 포함)

## 설치

### Claude Desktop (권장, 모든 플랫폼)

1. [최신 릴리스](https://github.com/jhonsu01/anicraft-mcp-server/releases/latest)에서 `anicraft-mcp-server.mcpb`를 내려받습니다.
2. 두 번 클릭하거나 Claude Desktop → *설정 → 확장 프로그램*으로 끌어다 놓고 **설치**를 누릅니다.
3. 선택: AniCraft가 표준 위치에 없다면 확장 프로그램 설정에서 해당 폴더나 `anicraft-cli` 경로를 입력합니다.

### Claude Code 및 Cowork(플러그인)

마켓플레이스 `jhonsu01/sunsam-plugins`를 추가하고(Claude Code: `/plugin marketplace add jhonsu01/sunsam-plugins`, Claude 앱: *플러그인 → 추가 → 마켓플레이스 추가*) **anicraft-bridge**를 설치합니다.

### Sunsam Code

[Sunsam Code](https://github.com/jhonsu01/marketplace-SunsamCode) 마켓플레이스에서 **AniCraft Bridge**를 설치하거나 `.mcpb`를 *MCP → 확장 프로그램 설치*에 끌어다 놓으세요.

### Codex (OpenAI)

**권장 — 마켓플레이스(업데이트 받음):** *플러그인 → 추가 → 마켓플레이스 추가*에서 소스 `jhonsu01/craft-marketplace`, 참조 `main`을 지정한 뒤 **Craft Bridges**에서 **AniCraft Bridge**를 설치합니다([craft-marketplace](https://github.com/jhonsu01/craft-marketplace)). 마켓플레이스를 새로 고치면 새 버전이 설치됩니다. 또는 zip을 업로드합니다(Codex는 계정에 저장하고 같은 이름의 새 zip은 거부합니다):

1. [최신 릴리스](https://github.com/jhonsu01/anicraft-mcp-server/releases/latest)에서 `anicraft-mcp-server-<버전>-codex.zip`을 내려받습니다.
2. Codex에서 *플러그인 → 추가 → 새 플러그인*을 열고 zip을 선택한 뒤 **플러그인 추가**를 누릅니다.
3. Codex는 `node`로 서버를 시작하므로 `PATH`에 Node.js ≥ 20이 있어야 합니다. AniCraft가 표준 위치에 없다면 `ANICRAFT_DIR` 또는 `ANICRAFT_CLI`를 시스템 환경 변수로 설정하세요(Codex에는 로컬 플러그인용 설정 화면이 없습니다).

### DeepSeek Harness

1. *Plugins → Add plugin*에서 `github:jhonsu01/craft-marketplace#path:/plugins/anicraft-mcp-server`를 입력하고 **Install**, 이어서 **Enable now**를 누릅니다.
2. Harness는 자체 MCP 클라이언트와 `node`(`PATH`에 Node.js ≥ 20 필요)로 서버를 시작합니다. 도구는 `mcp__anicraft__<도구>`로 표시되고, 출력 파일은 Harness에서 열리는 카드로 표시됩니다.
3. Harness는 아직 플러그인을 자동으로 업데이트하지 않습니다. 업데이트하려면 플러그인을 제거한 뒤 같은 주소로 다시 설치하세요.

### Claude Code / 기타 MCP 클라이언트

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

## 설정

| 변수 | 의미 |
| --- | --- |
| `ANICRAFT_DIR` | AniCraft 폴더, 그 안의 실행 파일, `.tar.gz` 루트(`bin/` 포함) 또는 `AniCraft.app`. 기본값: 자동 감지 |
| `ANICRAFT_CLI` | `anicraft-cli` / `anicraft-cli.exe` 경로(`ANICRAFT_DIR`보다 우선) |
| `ANICRAFT_APP` | 데스크톱 앱이 다른 곳에 있을 때의 경로(예: Linux AppImage) |
| `ANICRAFT_MCP_TIMEOUT` | 엔진 호출당 최대 초(기본값 3600) |

## 안전

- `overwrite: true`가 아니면 파일을 **절대 덮어쓰지 않습니다**: 폴더에서는 빈 이름(`_2`)을 쓰고, 이미 있는 `output_path`는 오류입니다. 입력 파일은 읽기만 하며, 편집한 파일은 새 사본(`_edited`)으로만 저장됩니다.
- 모든 경로는 절대 경로여야 합니다. 엔진은 화면 없이 실행되며 작업마다 전용 임시 폴더에 갇혀 있고(입력은 그 안으로 복사, 출력은 밖으로 이동), AniCraft 앱은 절대 건드리지 않습니다.
- 모든 작업은 네트워크 접근 없이 로컬에서 실행됩니다. 작업마다 임시 폴더에서 전용 엔진을 사용하고, 끝나면 폴더를 삭제합니다.

## 개발

```bash
npm run build       # TypeScript + 단일 파일 번들(dist/bundle.cjs)
npm test            # 단위 테스트(Windows, macOS, Linux 경로 처리)
npm run test:e2e    # 실제 MCP stdio로 22개 엔드투엔드 검사(합성 애니메이션)
npm run pack:mcpb   # anicraft-mcp-server.mcpb
npm run pack:codex  # Codex / DeepSeek Harness 플러그인 zip
```

Docker에서 Linux 테스트(먼저 `anicraft-<버전>-linux-x86_64.tar.gz`를 풀어 두세요):

```bash
docker run --rm -v "$PWD:/work:ro" -v "/path/to/anicraft-0.3.0-linux-x86_64:/opt/anicraft:ro" -e ANICRAFT_DIR=/opt/anicraft -w /work node:22-bookworm bash -c "apt-get update && apt-get install -y libxkbcommon0 libvulkan1 libegl1 mesa-vulkan-drivers libasound2 fontconfig ffmpeg && node scripts/e2e.mjs"
```

## 라이선스

Apache-2.0. AniCraft의 저작권은 저작자(Storytold)에게 있으며 MIT 또는 Apache-2.0으로 제공됩니다.
이 프로젝트는 AniCraft 또는 Storytold와 관련이 없으며 이들의 보증을 받지 않았습니다. Word는 Microsoft의 상표입니다.
