<p align="center"><img src="icon.png" width="120" alt="Icono de AniCraft Bridge"></p>

<h1 align="center">AniCraft MCP Server</h1>

<p align="center">
  <a href="README.md">English</a> · <b>Español</b> · <a href="README.pt-BR.md">Português</a> · <a href="README.fr.md">Français</a> · <a href="README.de.md">Deutsch</a> · <a href="README.ru.md">Русский</a> · <a href="README.zh-CN.md">简体中文</a> · <a href="README.ja.md">日本語</a> · <a href="README.ko.md">한국어</a>
</p>

<p align="center">
  Deja que Claude haga animaciones 2D con el <b>AniCraft</b> instalado en tu equipo — <b>Windows, macOS y Linux</b>:<br>
  formas y texto con interpolaciones suavizadas entre fotogramas clave, archivos .fla de Animate, y GIF, MP4, WebM, PNG / WebP animados, HTML, Lottie y hojas de sprites.
</p>

---

## Por qué

[AniCraft](https://github.com/storytold/anicraft) es un estudio de animación 2D de código abierto al estilo de Animate, con una CLI sin interfaz (`anicraft-cli`), más de 400 comandos y un modo MCP. Este servidor [Model Context Protocol](https://modelcontextprotocol.io) lo convierte en **herramientas de archivo de entrada / archivo de salida** para Claude, para que puedas pedir cosas como:

> *"Haz una animación de 2 segundos de un logo que rebota, en GIF y MP4."*
> *"Anima este título apareciendo y subiendo, como JSON de Lottie para mi web."*
> *"Exporta este .fla como una página HTML independiente y una hoja de sprites."*
> *"Muéstrame los fotogramas 0, 12 y 24 de esta animación."*

Hermano de [designcraft-mcp-server](https://github.com/jhonsu01/designcraft-mcp-server), [effectcraft-mcp-server](https://github.com/jhonsu01/effectcraft-mcp-server), [lightcraft-mcp-server](https://github.com/jhonsu01/lightcraft-mcp-server), [photocraft-mcp-server](https://github.com/jhonsu01/photocraft-mcp-server), [vectorcraft-mcp-server](https://github.com/jhonsu01/vectorcraft-mcp-server), [filmcraft-mcp-server](https://github.com/jhonsu01/filmcraft-mcp-server), [pdfcraft-mcp-server](https://github.com/jhonsu01/pdfcraft-mcp-server), [wordcraft-mcp-server](https://github.com/jhonsu01/wordcraft-mcp-server), [soundcraft-mcp-server](https://github.com/jhonsu01/soundcraft-mcp-server), [deckcraft-mcp-server](https://github.com/jhonsu01/deckcraft-mcp-server), [gridcraft-mcp-server](https://github.com/jhonsu01/gridcraft-mcp-server), [figcraft-mcp-server](https://github.com/jhonsu01/figcraft-mcp-server), [texturecraft-mcp-server](https://github.com/jhonsu01/texturecraft-mcp-server), [materialcraft-mcp-server](https://github.com/jhonsu01/materialcraft-mcp-server), [solidcraft-mcp-server](https://github.com/jhonsu01/solidcraft-mcp-server), [mailcraft-mcp-server](https://github.com/jhonsu01/mailcraft-mcp-server) y [audacity-mcp-server](https://github.com/jhonsu01/audacity-mcp-server).

## Plataformas

| SO | Paquete de AniCraft que instalar | Dónde lo encuentra el servidor (sin configurar nada) | Estado |
| --- | --- | --- | --- |
| **Windows** 10/11 (x64, x86, arm64) | MSI o zip portable | `C:\Program Files\AniCraft`, `C:\Program Files\ArtCraft\AniCraft`, `%LOCALAPPDATA%\Programs\AniCraft`, `PATH` | ✅ Verificado (Windows 11) |
| **Linux** (x86_64, aarch64, riscv64) | `.deb`, `.rpm` o `.tar.gz` | `/usr/bin`, `/usr/local/bin`, `/opt/anicraft/bin`, `~/.local/bin`, `PATH` | ✅ Verificado (Debian 12, sin interfaz) |
| **macOS** 11+ (Apple silicon e Intel) | `.dmg` (la app) **más** `anicraft-cli-<versión>-macos-universal.zip` | `/Applications/AniCraft.app`, `/usr/local/bin`, `/opt/homebrew/bin`, `~/.local/bin`, `~/bin`, `PATH` | 🟡 Soportado, aún sin probar en un Mac |

Todas las descargas: [versiones de AniCraft](https://github.com/storytold/anicraft/releases) (también hay un tar.gz para FreeBSD; apunta `ANICRAFT_DIR` a él). En cualquier otra ubicación: define `ANICRAFT_DIR` (carpeta, raíz del `.tar.gz` o `AniCraft.app`) o `ANICRAFT_CLI`.

- **macOS:** el DMG solo contiene la app. Descomprime el zip aparte de `anicraft-cli` y mueve `anicraft-cli` a `/usr/local/bin` (o apunta `ANICRAFT_CLI` a él). La primera ejecución comprueba en línea la notarización de Apple.
- **Linux:** la AppImage y el Flatpak solo contienen la app, no `anicraft-cli`; usa el deb, el rpm o el tar.gz. Para una app AppImage, define `ANICRAFT_APP` para que `open_in_anicraft` pueda abrirla. En un servidor sin GPU, la configuración verificada usó `libxkbcommon0 libvulkan1 libegl1 mesa-vulkan-drivers libasound2 fontconfig`. AniCraft hace MP4 y WebM con ffmpeg: en Linux instálalo (`apt install ffmpeg`) o indica su ruta en `ANICRAFT_FFMPEG`.

## Cómo funciona

| Parte | Qué es |
| --- | --- |
| **Motor de AniCraft** (`anicraft-cli mcp`) | El propio motor de AniCraft: escenario, capas, símbolos, interpolaciones clásicas con suavizado y los exportadores de GIF / vídeo / HTML / Lottie / hojas de sprites. Se inicia nuevo en cada trabajo, confinado a una carpeta temporal privada, y nunca toca la app de AniCraft. |
| **Servidor MCP** (Node.js) | 9 herramientas de alto nivel. Construye una animación a partir de capas de formas y fotogramas clave (cada capa que se mueve pasa a ser un símbolo con sus interpolaciones), comprueba cada salida antes y devuelve una imagen de un fotograma. |

## Herramientas

| Herramienta | Qué hace |
| --- | --- |
| `create_animation` | Un escenario (tamaño, fotogramas por segundo, color) y capas de rectángulos, elipses, estrellas, polígonos, líneas, trazados SVG y texto, cada una con fotogramas clave que la mueven, escalan, giran y desvanecen con interpolaciones suavizadas; se guarda como .anicraft y GIF / MP4 / WebM / APNG / WebP / HTML / Lottie / fotogramas / hojas de sprites |
| `edit_animation` | Un .anicraft o un .fla / .xfl de Animate modificado: escenario, capas añadidas, borradas, renombradas, ocultas o visibles, o cualquier comando; se guarda como copia |
| `export_animation` | Un archivo, una lista o una carpeta → GIF, MP4, WebM, PNG / WebP animados, HTML, Lottie, un fotograma en PNG / SVG, secuencias PNG / SVG, hojas de sprites o .anicraft |
| `render_frames` | Imágenes de hasta 6 fotogramas, opcionalmente guardadas como PNG |
| `get_animation_info` | Escenario, fotogramas por segundo, duración, escenas, capas con sus fotogramas clave e interpolaciones, biblioteca |
| `list_anicraft_catalog` | Comandos del motor, formas, suavizados, plantillas y formatos |
| `run_anicraft_commands` | Cualquier comando del motor más `anicraft_document`, `anicraft_render` en una sesión (referencias `$steps[N].campo`), y luego guardar |
| `open_in_anicraft` | Abre animaciones en la app de AniCraft |
| `get_anicraft_status` | Plataforma, instalación, versión y comandos |

| | |
| --- | --- |
| **Lee** | .anicraft, .fla / .xfl de Animate |
| **Escribe** | .anicraft, GIF, MP4, WebM, APNG, WebP, HTML, JSON de Lottie, PNG, SVG, secuencias PNG / SVG, hojas de sprites (PNG + JSON) |

Las posiciones son píxeles del escenario desde arriba a la izquierda, con y hacia abajo; los fotogramas empiezan en 0; las capas se listan de abajo arriba.

## Ejemplo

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

## Requisitos

- **AniCraft** con `anicraft-cli` (probado con **0.3.0**); ver [Plataformas](#plataformas)
- Node.js ≥ 20 (incluido en Claude Desktop para instalaciones `.mcpb`)

## Instalación

### Claude Desktop (recomendado, todas las plataformas)

1. Descarga `anicraft-mcp-server.mcpb` de la [última versión](https://github.com/jhonsu01/anicraft-mcp-server/releases/latest).
2. Haz doble clic (o arrástralo a Claude Desktop → *Configuración → Extensiones*) y pulsa **Instalar**.
3. Opcional: si AniCraft no está en una ubicación estándar, indica su carpeta o la ruta de `anicraft-cli` en la configuración de la extensión.

### Claude Code y Cowork (plugin)

Añade el marketplace `jhonsu01/sunsam-plugins` (en Claude Code: `/plugin marketplace add jhonsu01/sunsam-plugins`; en la app de Claude: *Plugins → Añadir → Añadir marketplace*) e instala **anicraft-bridge**.

### Sunsam Code

Instala **AniCraft Bridge** desde el marketplace de [Sunsam Code](https://github.com/jhonsu01/marketplace-SunsamCode), o suelta el `.mcpb` en *MCP → Instalar extensión*.

### Codex (OpenAI)

**Recomendado — el marketplace (recibe actualizaciones):** *Complementos → Añadir → Añadir marketplace*, origen `jhonsu01/craft-marketplace`, referencia `main`, y luego instala **AniCraft Bridge** desde **Craft Bridges** ([craft-marketplace](https://github.com/jhonsu01/craft-marketplace)). Las versiones nuevas llegan al actualizar el marketplace. O sube el zip (Codex lo guarda en tu cuenta y rechaza un zip más nuevo con el mismo nombre):

1. Descarga `anicraft-mcp-server-<versión>-codex.zip` de la [última versión](https://github.com/jhonsu01/anicraft-mcp-server/releases/latest).
2. En Codex: *Complementos → Añadir → Nuevo complemento*, elige el zip y pulsa **Añadir complemento**.
3. Codex arranca el servidor con `node`, así que Node.js ≥ 20 debe estar en el `PATH`. Si AniCraft no está en una ubicación estándar, define `ANICRAFT_DIR` o `ANICRAFT_CLI` como variables de entorno del sistema (Codex no tiene formulario de configuración para complementos locales).

### DeepSeek Harness

1. *Plugins → Add plugin*, escribe `github:jhonsu01/craft-marketplace#path:/plugins/anicraft-mcp-server` y pulsa **Install** y luego **Enable now**.
2. Harness arranca el servidor con su propio cliente MCP y `node` (Node.js ≥ 20 en el `PATH`); las herramientas aparecen como `mcp__anicraft__<herramienta>` y los archivos de salida como tarjetas que se abren en Harness.
3. Harness aún no actualiza los plugins por sí solo: para actualizar, desinstala el plugin y vuelve a instalarlo con la misma dirección.

### Claude Code / otros clientes MCP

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

## Configuración

| Variable | Significado |
| --- | --- |
| `ANICRAFT_DIR` | Carpeta de AniCraft, uno de sus ejecutables, la raíz de un `.tar.gz` (con `bin/`) o `AniCraft.app`. Por defecto: detección automática |
| `ANICRAFT_CLI` | Ruta de `anicraft-cli` / `anicraft-cli.exe` (tiene prioridad sobre `ANICRAFT_DIR`) |
| `ANICRAFT_APP` | Ruta de la app de escritorio cuando está en otro sitio (p. ej. una AppImage de Linux) |
| `ANICRAFT_MCP_TIMEOUT` | Segundos máximos por llamada al motor (por defecto 3600) |

## Seguridad

- Los archivos **nunca se sobrescriben** salvo con `overwrite: true`: en carpetas se usa un nombre libre (`_2`) y un `output_path` existente es un error. Las entradas solo se leen; un archivo editado solo se guarda como copia nueva (`_edited`).
- Todas las rutas deben ser absolutas. El motor se ejecuta sin interfaz, confinado a una carpeta temporal privada en cada trabajo (las entradas se copian dentro y las salidas se mueven fuera), y nunca toca la app de AniCraft.
- Todo se ejecuta en local, sin acceso a la red. Cada tarea usa un motor privado en una carpeta temporal que se borra al final.

## Desarrollo

```bash
npm run build       # TypeScript + bundle de un solo archivo (dist/bundle.cjs)
npm test            # pruebas unitarias (lógica de rutas de Windows, macOS y Linux)
npm run test:e2e    # 22 comprobaciones de extremo a extremo por MCP stdio real (animaciones sintéticas)
npm run pack:mcpb   # anicraft-mcp-server.mcpb
npm run pack:codex  # zip del plugin para Codex / DeepSeek Harness
```

Prueba de Linux en Docker (descomprime antes `anicraft-<versión>-linux-x86_64.tar.gz`):

```bash
docker run --rm -v "$PWD:/work:ro" -v "/ruta/a/anicraft-0.3.0-linux-x86_64:/opt/anicraft:ro" -e ANICRAFT_DIR=/opt/anicraft -w /work node:22-bookworm bash -c "apt-get update && apt-get install -y libxkbcommon0 libvulkan1 libegl1 mesa-vulkan-drivers libasound2 fontconfig ffmpeg && node scripts/e2e.mjs"
```

## Licencia

Apache-2.0. AniCraft es © de sus autores (Storytold), MIT o Apache-2.0.
Este proyecto no está afiliado ni respaldado por AniCraft ni Storytold. Adobe Animate es una marca de Adobe.
