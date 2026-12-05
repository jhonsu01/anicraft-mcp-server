<p align="center"><img src="icon.png" width="120" alt="AniCraft-Bridge-Symbol"></p>

<h1 align="center">AniCraft MCP Server</h1>

<p align="center">
  <a href="README.md">English</a> · <a href="README.es.md">Español</a> · <a href="README.pt-BR.md">Português</a> · <a href="README.fr.md">Français</a> · <b>Deutsch</b> · <a href="README.ru.md">Русский</a> · <a href="README.zh-CN.md">简体中文</a> · <a href="README.ja.md">日本語</a> · <a href="README.ko.md">한국어</a>
</p>

<p align="center">
  Lassen Sie Claude 2D-Animationen mit dem auf Ihrem Rechner installierten <b>AniCraft</b> erstellen — <b>Windows, macOS und Linux</b>:<br>
  Formen und Text mit weich beschleunigten Tweens zwischen Schlüsselbildern, Animate-.fla-Dateien sowie GIF, MP4, WebM, animierte PNG / WebP, HTML, Lottie und Sprite-Sheets.
</p>

---

## Warum

[AniCraft](https://github.com/storytold/anicraft) ist ein quelloffenes 2D-Animationsstudio im Stil von Animate mit einer CLI ohne Oberfläche (`anicraft-cli`), über 400 Befehlen und einem MCP-Modus. Dieser [Model Context Protocol](https://modelcontextprotocol.io)-Server macht daraus **Werkzeuge mit Datei als Ein- und Ausgabe** für Claude, sodass Sie etwa bitten können:

> *„Mach eine 2-sekündige Animation eines hüpfenden Logos als GIF und MP4.“*
> *„Lass diesen Titel einblenden und nach oben gleiten, als Lottie-JSON für meine Website.“*
> *„Exportiere diese .fla als eigenständige HTML-Seite und als Sprite-Sheet.“*
> *„Zeig mir die Bilder 0, 12 und 24 dieser Animation.“*

Geschwister von [designcraft-mcp-server](https://github.com/jhonsu01/designcraft-mcp-server), [effectcraft-mcp-server](https://github.com/jhonsu01/effectcraft-mcp-server), [lightcraft-mcp-server](https://github.com/jhonsu01/lightcraft-mcp-server), [photocraft-mcp-server](https://github.com/jhonsu01/photocraft-mcp-server), [vectorcraft-mcp-server](https://github.com/jhonsu01/vectorcraft-mcp-server), [filmcraft-mcp-server](https://github.com/jhonsu01/filmcraft-mcp-server), [pdfcraft-mcp-server](https://github.com/jhonsu01/pdfcraft-mcp-server), [wordcraft-mcp-server](https://github.com/jhonsu01/wordcraft-mcp-server), [soundcraft-mcp-server](https://github.com/jhonsu01/soundcraft-mcp-server), [deckcraft-mcp-server](https://github.com/jhonsu01/deckcraft-mcp-server), [gridcraft-mcp-server](https://github.com/jhonsu01/gridcraft-mcp-server), [figcraft-mcp-server](https://github.com/jhonsu01/figcraft-mcp-server), [texturecraft-mcp-server](https://github.com/jhonsu01/texturecraft-mcp-server), [materialcraft-mcp-server](https://github.com/jhonsu01/materialcraft-mcp-server), [solidcraft-mcp-server](https://github.com/jhonsu01/solidcraft-mcp-server), [mailcraft-mcp-server](https://github.com/jhonsu01/mailcraft-mcp-server) und [audacity-mcp-server](https://github.com/jhonsu01/audacity-mcp-server).

## Plattformen

| Betriebssystem | Zu installierendes AniCraft-Paket | Wo der Server es findet (ohne Einrichtung) | Status |
| --- | --- | --- | --- |
| **Windows** 10/11 (x64, x86, arm64) | MSI oder portables Zip | `C:\Program Files\AniCraft`, `C:\Program Files\ArtCraft\AniCraft`, `%LOCALAPPDATA%\Programs\AniCraft`, `PATH` | ✅ Geprüft (Windows 11) |
| **Linux** (x86_64, aarch64, riscv64) | `.deb`, `.rpm` oder `.tar.gz` | `/usr/bin`, `/usr/local/bin`, `/opt/anicraft/bin`, `~/.local/bin`, `PATH` | ✅ Geprüft (Debian 12, ohne Oberfläche) |
| **macOS** 11+ (Apple Silicon und Intel) | `.dmg` (die App) **plus** `anicraft-cli-<version>-macos-universal.zip` | `/Applications/AniCraft.app`, `/usr/local/bin`, `/opt/homebrew/bin`, `~/.local/bin`, `~/bin`, `PATH` | 🟡 Unterstützt, noch nicht auf einem Mac getestet |

Alle Downloads: [AniCraft-Releases](https://github.com/storytold/anicraft/releases) (es gibt auch ein FreeBSD-tar.gz; setzen Sie `ANICRAFT_DIR` darauf). An jedem anderen Ort: `ANICRAFT_DIR` (Ordner, `.tar.gz`-Wurzel oder `AniCraft.app`) oder `ANICRAFT_CLI` setzen.

- **macOS:** Das DMG enthält nur die App. Entpacken Sie das separate `anicraft-cli`-Zip und verschieben Sie `anicraft-cli` nach `/usr/local/bin` (oder setzen Sie `ANICRAFT_CLI` darauf). Beim ersten Start wird Apples Notarisierung online geprüft.
- **Linux:** AppImage und Flatpak enthalten nur die App, nicht `anicraft-cli`; verwenden Sie deb, rpm oder tar.gz. Für eine AppImage-App setzen Sie `ANICRAFT_APP`, damit `open_in_anicraft` sie starten kann. Auf einem Server ohne GPU nutzte die geprüfte Einrichtung `libxkbcommon0 libvulkan1 libegl1 mesa-vulkan-drivers libasound2 fontconfig`. AniCraft erzeugt MP4 und WebM mit ffmpeg: Unter Linux installieren (`apt install ffmpeg`) oder `ANICRAFT_FFMPEG` darauf setzen.

## Funktionsweise

| Teil | Was es ist |
| --- | --- |
| **AniCraft-Engine** (`anicraft-cli mcp`) | Die eigene Engine von AniCraft: Bühne, Ebenen, Symbole, klassische Tweens mit Beschleunigung und die Exporter für GIF / Video / HTML / Lottie / Sprite-Sheets. Für jeden Auftrag neu gestartet, auf einen privaten temporären Ordner beschränkt, und sie berührt nie die AniCraft-App. |
| **MCP-Server** (Node.js) | 9 Werkzeuge auf hoher Ebene. Baut eine Animation aus Ebenen mit Formen und Schlüsselbildern (jede bewegte Ebene wird ein Symbol mit ihren Tweens), prüft jede Ausgabe vorab und liefert ein Bild eines Frames. |

## Werkzeuge

| Werkzeug | Was es tut |
| --- | --- |
| `create_animation` | Eine Bühne (Größe, Bildrate, Farbe) und Ebenen aus Rechtecken, Ellipsen, Sternen, Polygonen, Linien, SVG-Pfaden und Text, jede mit Schlüsselbildern, die sie mit weichen Tweens bewegen, skalieren, drehen und ausblenden; gespeichert als .anicraft und GIF / MP4 / WebM / APNG / WebP / HTML / Lottie / Einzelbilder / Sprite-Sheets |
| `edit_animation` | Eine geänderte .anicraft oder Animate-.fla / .xfl: Bühne, Ebenen hinzugefügt, gelöscht, umbenannt, aus- oder eingeblendet, oder beliebige Befehle; als Kopie gespeichert |
| `export_animation` | Eine Datei, eine Liste oder ein Ordner → GIF, MP4, WebM, animierte PNG / WebP, HTML, Lottie, ein Bild als PNG / SVG, PNG- / SVG-Sequenzen, Sprite-Sheets oder .anicraft |
| `render_frames` | Bilder von bis zu 6 Frames, optional als PNG gespeichert |
| `get_animation_info` | Bühne, Bildrate, Länge, Szenen, Ebenen mit Schlüsselbildern und Tweens, Bibliothek |
| `list_anicraft_catalog` | Engine-Befehle, Formen, Beschleunigungen, Vorlagen und Formate |
| `run_anicraft_commands` | Beliebige Engine-Befehle plus `anicraft_document`, `anicraft_render` in einer Sitzung (Verweise `$steps[N].feld`), danach speichern |
| `open_in_anicraft` | Öffnet Animationen in der AniCraft-App |
| `get_anicraft_status` | Plattform, Installation, Version und Befehle |

| | |
| --- | --- |
| **Liest** | .anicraft, Animate-.fla / .xfl |
| **Schreibt** | .anicraft, GIF, MP4, WebM, APNG, WebP, HTML, Lottie-JSON, PNG, SVG, PNG- / SVG-Sequenzen, Sprite-Sheets (PNG + JSON) |

Positionen sind Bühnenpixel von oben links, y nach unten; Frames beginnen bei 0; Ebenen werden von unten nach oben aufgeführt.

## Beispiel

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

## Voraussetzungen

- **AniCraft** mit `anicraft-cli` (getestet mit **0.3.0**); siehe [Plattformen](#plattformen)
- Node.js ≥ 20 (bei `.mcpb`-Installationen in Claude Desktop enthalten)

## Installation

### Claude Desktop (empfohlen, alle Plattformen)

1. Laden Sie `anicraft-mcp-server.mcpb` aus dem [neuesten Release](https://github.com/jhonsu01/anicraft-mcp-server/releases/latest) herunter.
2. Doppelklicken Sie darauf (oder ziehen Sie sie in Claude Desktop → *Einstellungen → Erweiterungen*) und klicken Sie auf **Installieren**.
3. Optional: Liegt AniCraft nicht an einem Standardort, geben Sie in den Einstellungen der Erweiterung den Ordner oder den Pfad zu `anicraft-cli` an.

### Claude Code und Cowork (Plugin)

Fügen Sie den Marketplace `jhonsu01/sunsam-plugins` hinzu (in Claude Code: `/plugin marketplace add jhonsu01/sunsam-plugins`; in der Claude-App: *Plugins → Hinzufügen → Marketplace hinzufügen*) und installieren Sie **anicraft-bridge**.

### Sunsam Code

Installiere **AniCraft Bridge** aus dem Marketplace von [Sunsam Code](https://github.com/jhonsu01/marketplace-SunsamCode) oder zieh die `.mcpb` in *MCP → Erweiterung installieren*.

### Codex (OpenAI)

**Empfohlen — der Marketplace (erhält Updates):** *Plugins → Hinzufügen → Marketplace hinzufügen*, Quelle `jhonsu01/craft-marketplace`, Referenz `main`, dann **AniCraft Bridge** aus **Craft Bridges** installieren ([craft-marketplace](https://github.com/jhonsu01/craft-marketplace)). Neue Versionen kommen durch Aktualisieren des Marketplace. Oder das Zip hochladen (Codex speichert es in Ihrem Konto und lehnt ein neueres Zip mit demselben Namen ab):

1. Laden Sie `anicraft-mcp-server-<version>-codex.zip` aus dem [neuesten Release](https://github.com/jhonsu01/anicraft-mcp-server/releases/latest) herunter.
2. In Codex: *Plugins → Hinzufügen → Neues Plugin*, das Zip wählen und auf **Plugin hinzufügen** klicken.
3. Codex startet den Server mit `node`, daher muss Node.js ≥ 20 im `PATH` liegen. Liegt AniCraft nicht an einem Standardort, setzen Sie `ANICRAFT_DIR` oder `ANICRAFT_CLI` als Systemumgebungsvariablen (Codex hat für lokale Plugins kein Einstellungsformular).

### DeepSeek Harness

1. *Plugins → Add plugin*, `github:jhonsu01/craft-marketplace#path:/plugins/anicraft-mcp-server` eingeben, auf **Install** und dann auf **Enable now** klicken.
2. Harness startet den Server mit seinem eigenen MCP-Client und `node` (Node.js ≥ 20 im `PATH`); die Werkzeuge erscheinen als `mcp__anicraft__<werkzeug>`, die Ausgabedateien als Karten, die sich in Harness öffnen.
3. Harness aktualisiert Plugins noch nicht selbst: Zum Aktualisieren das Plugin deinstallieren und mit derselben Adresse neu installieren.

### Claude Code / andere MCP-Clients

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

## Konfiguration

| Variable | Bedeutung |
| --- | --- |
| `ANICRAFT_DIR` | AniCraft-Ordner, eine seiner ausführbaren Dateien, eine `.tar.gz`-Wurzel (mit `bin/`) oder `AniCraft.app`. Standard: automatische Erkennung |
| `ANICRAFT_CLI` | Pfad zu `anicraft-cli` / `anicraft-cli.exe` (hat Vorrang vor `ANICRAFT_DIR`) |
| `ANICRAFT_APP` | Pfad der Desktop-App, wenn sie woanders liegt (z. B. ein Linux-AppImage) |
| `ANICRAFT_MCP_TIMEOUT` | Maximale Sekunden pro Engine-Aufruf (Standard 3600) |

## Sicherheit

- Dateien werden **nie überschrieben**, außer mit `overwrite: true`: in Ordnern wird ein freier Name (`_2`) verwendet und ein vorhandener `output_path` ist ein Fehler. Eingaben werden nur gelesen; eine bearbeitete Datei wird nur als neue Kopie gespeichert (`_edited`).
- Alle Pfade müssen absolut sein. Die Engine läuft ohne Oberfläche, beschränkt auf einen privaten temporären Ordner pro Auftrag (Eingaben werden hineinkopiert, Ausgaben herausverschoben), und berührt nie die AniCraft-App.
- Alles läuft lokal ohne Netzwerkzugriff. Jeder Auftrag nutzt eine eigene Engine in einem temporären Ordner, der am Ende gelöscht wird.

## Entwicklung

```bash
npm run build       # TypeScript + Ein-Datei-Bundle (dist/bundle.cjs)
npm test            # Unit-Tests (Pfadlogik für Windows, macOS und Linux)
npm run test:e2e    # 22 End-to-End-Prüfungen über echtes MCP-stdio (synthetische Animationen)
npm run pack:mcpb   # anicraft-mcp-server.mcpb
npm run pack:codex  # Plugin-Zip für Codex / DeepSeek Harness
```

Linux-Test in Docker (zuerst `anicraft-<version>-linux-x86_64.tar.gz` entpacken):

```bash
docker run --rm -v "$PWD:/work:ro" -v "/pfad/zu/anicraft-0.3.0-linux-x86_64:/opt/anicraft:ro" -e ANICRAFT_DIR=/opt/anicraft -w /work node:22-bookworm bash -c "apt-get update && apt-get install -y libxkbcommon0 libvulkan1 libegl1 mesa-vulkan-drivers libasound2 fontconfig ffmpeg && node scripts/e2e.mjs"
```

## Lizenz

Apache-2.0. AniCraft ist © seiner Autoren (Storytold), MIT oder Apache-2.0.
Dieses Projekt ist weder mit AniCraft noch mit Storytold verbunden oder von ihnen unterstützt. Adobe Animate ist eine Marke von Adobe.
