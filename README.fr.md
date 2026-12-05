<p align="center"><img src="icon.png" width="120" alt="Icône de AniCraft Bridge"></p>

<h1 align="center">AniCraft MCP Server</h1>

<p align="center">
  <a href="README.md">English</a> · <a href="README.es.md">Español</a> · <a href="README.pt-BR.md">Português</a> · <b>Français</b> · <a href="README.de.md">Deutsch</a> · <a href="README.ru.md">Русский</a> · <a href="README.zh-CN.md">简体中文</a> · <a href="README.ja.md">日本語</a> · <a href="README.ko.md">한국어</a>
</p>

<p align="center">
  Laissez Claude créer des animations 2D avec l'<b>AniCraft</b> installé sur votre ordinateur — <b>Windows, macOS et Linux</b> :<br>
  formes et texte avec interpolations adoucies entre images clés, fichiers .fla d’Animate, et GIF, MP4, WebM, PNG / WebP animés, HTML, Lottie et planches de sprites.
</p>

---

## Pourquoi

[AniCraft](https://github.com/storytold/anicraft) est un studio d'animation 2D open source dans l'esprit d'Animate, avec une CLI sans interface (`anicraft-cli`), plus de 400 commandes et un mode MCP. Ce serveur [Model Context Protocol](https://modelcontextprotocol.io) le transforme en **outils fichier en entrée / fichier en sortie** pour Claude, pour demander par exemple :

> *« Fais une animation de 2 secondes d'un logo qui rebondit, en GIF et MP4. »*
> *« Anime ce titre en fondu qui monte, en JSON Lottie pour mon site. »*
> *« Exporte ce .fla en page HTML autonome et en planche de sprites. »*
> *« Montre-moi les images 0, 12 et 24 de cette animation. »*

Frère de [designcraft-mcp-server](https://github.com/jhonsu01/designcraft-mcp-server), [effectcraft-mcp-server](https://github.com/jhonsu01/effectcraft-mcp-server), [lightcraft-mcp-server](https://github.com/jhonsu01/lightcraft-mcp-server), [photocraft-mcp-server](https://github.com/jhonsu01/photocraft-mcp-server), [vectorcraft-mcp-server](https://github.com/jhonsu01/vectorcraft-mcp-server), [filmcraft-mcp-server](https://github.com/jhonsu01/filmcraft-mcp-server), [pdfcraft-mcp-server](https://github.com/jhonsu01/pdfcraft-mcp-server), [wordcraft-mcp-server](https://github.com/jhonsu01/wordcraft-mcp-server), [soundcraft-mcp-server](https://github.com/jhonsu01/soundcraft-mcp-server), [deckcraft-mcp-server](https://github.com/jhonsu01/deckcraft-mcp-server), [gridcraft-mcp-server](https://github.com/jhonsu01/gridcraft-mcp-server), [figcraft-mcp-server](https://github.com/jhonsu01/figcraft-mcp-server), [texturecraft-mcp-server](https://github.com/jhonsu01/texturecraft-mcp-server), [materialcraft-mcp-server](https://github.com/jhonsu01/materialcraft-mcp-server), [solidcraft-mcp-server](https://github.com/jhonsu01/solidcraft-mcp-server), [mailcraft-mcp-server](https://github.com/jhonsu01/mailcraft-mcp-server) et [audacity-mcp-server](https://github.com/jhonsu01/audacity-mcp-server).

## Plateformes

| OS | Paquet AniCraft à installer | Où le serveur le trouve (sans configuration) | État |
| --- | --- | --- | --- |
| **Windows** 10/11 (x64, x86, arm64) | MSI ou zip portable | `C:\Program Files\AniCraft`, `C:\Program Files\ArtCraft\AniCraft`, `%LOCALAPPDATA%\Programs\AniCraft`, `PATH` | ✅ Vérifié (Windows 11) |
| **Linux** (x86_64, aarch64, riscv64) | `.deb`, `.rpm` ou `.tar.gz` | `/usr/bin`, `/usr/local/bin`, `/opt/anicraft/bin`, `~/.local/bin`, `PATH` | ✅ Vérifié (Debian 12, sans interface) |
| **macOS** 11+ (Apple silicon et Intel) | `.dmg` (l'application) **plus** `anicraft-cli-<version>-macos-universal.zip` | `/Applications/AniCraft.app`, `/usr/local/bin`, `/opt/homebrew/bin`, `~/.local/bin`, `~/bin`, `PATH` | 🟡 Pris en charge, pas encore testé sur un Mac |

Tous les téléchargements : [versions de AniCraft](https://github.com/storytold/anicraft/releases) (il existe aussi un tar.gz pour FreeBSD ; pointez `ANICRAFT_DIR` dessus). Ailleurs : définissez `ANICRAFT_DIR` (dossier, racine du `.tar.gz` ou `AniCraft.app`) ou `ANICRAFT_CLI`.

- **macOS :** le DMG ne contient que l'application. Décompressez le zip séparé de `anicraft-cli` et déplacez `anicraft-cli` vers `/usr/local/bin` (ou pointez `ANICRAFT_CLI` dessus). Le premier lancement vérifie en ligne la notarisation d'Apple.
- **Linux :** l'AppImage et le Flatpak ne contiennent que l'application, pas `anicraft-cli` ; utilisez le deb, le rpm ou le tar.gz. Pour une application AppImage, définissez `ANICRAFT_APP` pour que `open_in_anicraft` puisse la lancer. Sur un serveur sans GPU, la configuration vérifiée utilisait `libxkbcommon0 libvulkan1 libegl1 mesa-vulkan-drivers libasound2 fontconfig`. AniCraft produit le MP4 et le WebM avec ffmpeg : sous Linux, installez-le (`apt install ffmpeg`) ou indiquez-le dans `ANICRAFT_FFMPEG`.

## Fonctionnement

| Élément | Ce que c'est |
| --- | --- |
| **Moteur AniCraft** (`anicraft-cli mcp`) | Le moteur d'AniCraft lui-même : scène, calques, symboles, interpolations classiques avec accélérations et les exports GIF / vidéo / HTML / Lottie / planches de sprites. Lancé à neuf pour chaque tâche, confiné à un dossier temporaire privé, il ne touche jamais l'app AniCraft. |
| **Serveur MCP** (Node.js) | 9 outils de haut niveau. Construit une animation à partir de calques de formes et d'images clés (chaque calque qui bouge devient un symbole avec ses interpolations), vérifie chaque sortie et renvoie l'image d'une image. |

## Outils

| Outil | Ce qu'il fait |
| --- | --- |
| `create_animation` | Une scène (taille, cadence, couleur) et des calques de rectangles, ellipses, étoiles, polygones, lignes, tracés SVG et texte, chacun avec des images clés qui le déplacent, le redimensionnent, le font tourner et disparaître en fondu avec des interpolations adoucies ; enregistré en .anicraft et GIF / MP4 / WebM / APNG / WebP / HTML / Lottie / images / planches de sprites |
| `edit_animation` | Un .anicraft ou un .fla / .xfl d’Animate modifié : scène, calques ajoutés, supprimés, renommés, masqués ou affichés, ou toute commande ; enregistré en copie |
| `export_animation` | Un fichier, une liste ou un dossier → GIF, MP4, WebM, PNG / WebP animés, HTML, Lottie, une image en PNG / SVG, séquences PNG / SVG, planches de sprites ou .anicraft |
| `render_frames` | Images d'au plus 6 images de l'animation, enregistrables en PNG |
| `get_animation_info` | Scène, cadence, durée, séquences, calques avec leurs images clés et interpolations, bibliothèque |
| `list_anicraft_catalog` | Commandes du moteur, formes, accélérations, modèles et formats |
| `run_anicraft_commands` | N'importe quelle commande du moteur plus `anicraft_document`, `anicraft_render` dans une session (références `$steps[N].champ`), puis enregistrement |
| `open_in_anicraft` | Ouvre des animations dans l'app AniCraft |
| `get_anicraft_status` | Plateforme, installation, version et commandes |

| | |
| --- | --- |
| **Lit** | .anicraft, .fla / .xfl d’Animate |
| **Écrit** | .anicraft, GIF, MP4, WebM, APNG, WebP, HTML, JSON Lottie, PNG, SVG, séquences PNG / SVG, planches de sprites (PNG + JSON) |

Les positions sont des pixels de la scène depuis le coin supérieur gauche, y vers le bas ; les images commencent à 0 ; les calques sont listés de bas en haut.

## Exemple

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

## Prérequis

- **AniCraft** avec `anicraft-cli` (testé avec **0.3.0**) ; voir [Plateformes](#plateformes)
- Node.js ≥ 20 (fourni avec Claude Desktop pour les installations `.mcpb`)

## Installation

### Claude Desktop (recommandé, toutes plateformes)

1. Téléchargez `anicraft-mcp-server.mcpb` depuis la [dernière version](https://github.com/jhonsu01/anicraft-mcp-server/releases/latest).
2. Double-cliquez dessus (ou glissez-le dans Claude Desktop → *Paramètres → Extensions*) et cliquez sur **Installer**.
3. Facultatif : si AniCraft n'est pas à un emplacement standard, indiquez son dossier ou le chemin de `anicraft-cli` dans les paramètres de l'extension.

### Claude Code et Cowork (plugin)

Ajoutez la marketplace `jhonsu01/sunsam-plugins` (dans Claude Code : `/plugin marketplace add jhonsu01/sunsam-plugins` ; dans l'app Claude : *Plugins → Ajouter → Ajouter une marketplace*) et installez **anicraft-bridge**.

### Sunsam Code

Installez **AniCraft Bridge** depuis la marketplace de [Sunsam Code](https://github.com/jhonsu01/marketplace-SunsamCode), ou déposez le `.mcpb` dans *MCP → Installer une extension*.

### Codex (OpenAI)

**Recommandé — le marketplace (reçoit les mises à jour) :** *Plugins → Ajouter → Ajouter un marketplace*, source `jhonsu01/craft-marketplace`, référence `main`, puis installez **AniCraft Bridge** depuis **Craft Bridges** ([craft-marketplace](https://github.com/jhonsu01/craft-marketplace)). Les nouvelles versions arrivent en actualisant le marketplace. Ou envoyez le zip (Codex le garde dans votre compte et refuse un zip plus récent portant le même nom) :

1. Téléchargez `anicraft-mcp-server-<version>-codex.zip` depuis la [dernière version](https://github.com/jhonsu01/anicraft-mcp-server/releases/latest).
2. Dans Codex : *Plugins → Ajouter → Nouveau plugin*, choisissez le zip et cliquez sur **Ajouter le plugin**.
3. Codex lance le serveur avec `node` : Node.js ≥ 20 doit donc être dans le `PATH`. Si AniCraft n'est pas à un emplacement standard, définissez `ANICRAFT_DIR` ou `ANICRAFT_CLI` comme variables d'environnement système (Codex n'a pas de formulaire de paramètres pour les plugins locaux).

### DeepSeek Harness

1. *Plugins → Add plugin*, saisissez `github:jhonsu01/craft-marketplace#path:/plugins/anicraft-mcp-server` puis cliquez sur **Install**, puis sur **Enable now**.
2. Harness lance le serveur avec son propre client MCP et `node` (Node.js ≥ 20 dans le `PATH`) ; les outils apparaissent sous la forme `mcp__anicraft__<outil>` et les fichiers produits comme des cartes qui s'ouvrent dans Harness.
3. Harness ne met pas encore les plugins à jour tout seul : pour mettre à jour, désinstallez le plugin puis réinstallez-le avec la même adresse.

### Claude Code / autres clients MCP

```bash
git clone https://github.com/jhonsu01/anicraft-mcp-server.git
cd anicraft-mcp-server
npm install
npm run build
```

Windows :

```bash
claude mcp add anicraft -- node "%CD%\dist\bundle.cjs"
```

macOS / Linux :

```bash
claude mcp add anicraft -- node "$PWD/dist/bundle.cjs"
```

## Configuration

| Variable | Signification |
| --- | --- |
| `ANICRAFT_DIR` | Dossier de AniCraft, l'un de ses exécutables, la racine d'un `.tar.gz` (avec `bin/`) ou `AniCraft.app`. Par défaut : détection automatique |
| `ANICRAFT_CLI` | Chemin de `anicraft-cli` / `anicraft-cli.exe` (prioritaire sur `ANICRAFT_DIR`) |
| `ANICRAFT_APP` | Chemin de l'application de bureau si elle est ailleurs (par ex. une AppImage Linux) |
| `ANICRAFT_MCP_TIMEOUT` | Nombre maximal de secondes par appel au moteur (3600 par défaut) |

## Sécurité

- Les fichiers ne sont **jamais écrasés** sans `overwrite: true` : dans un dossier, un nom libre (`_2`) est utilisé et un `output_path` existant est une erreur. Les entrées sont seulement lues ; un fichier modifié est enregistré uniquement comme nouvelle copie (`_edited`).
- Tous les chemins doivent être absolus. Le moteur tourne sans interface, confiné à un dossier temporaire privé pour chaque tâche (les entrées y sont copiées, les sorties en sont déplacées), et ne touche jamais l'app AniCraft.
- Tout s'exécute en local, sans accès réseau. Chaque tâche utilise un moteur privé dans un dossier temporaire supprimé à la fin.

## Développement

```bash
npm run build       # TypeScript + bundle en un seul fichier (dist/bundle.cjs)
npm test            # tests unitaires (logique des chemins Windows, macOS et Linux)
npm run test:e2e    # 22 vérifications de bout en bout via un vrai MCP stdio (animations synthétiques)
npm run pack:mcpb   # anicraft-mcp-server.mcpb
npm run pack:codex  # zip du plugin Codex / DeepSeek Harness
```

Test Linux dans Docker (décompressez d'abord `anicraft-<version>-linux-x86_64.tar.gz`) :

```bash
docker run --rm -v "$PWD:/work:ro" -v "/chemin/vers/anicraft-0.3.0-linux-x86_64:/opt/anicraft:ro" -e ANICRAFT_DIR=/opt/anicraft -w /work node:22-bookworm bash -c "apt-get update && apt-get install -y libxkbcommon0 libvulkan1 libegl1 mesa-vulkan-drivers libasound2 fontconfig ffmpeg && node scripts/e2e.mjs"
```

## Licence

Apache-2.0. AniCraft est © ses auteurs (Storytold), MIT ou Apache-2.0.
Ce projet n'est ni affilié ni approuvé par AniCraft ou Storytold. Adobe Animate est une marque de Adobe.
