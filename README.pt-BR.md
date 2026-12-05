<p align="center"><img src="icon.png" width="120" alt="Ícone do AniCraft Bridge"></p>

<h1 align="center">AniCraft MCP Server</h1>

<p align="center">
  <a href="README.md">English</a> · <a href="README.es.md">Español</a> · <b>Português</b> · <a href="README.fr.md">Français</a> · <a href="README.de.md">Deutsch</a> · <a href="README.ru.md">Русский</a> · <a href="README.zh-CN.md">简体中文</a> · <a href="README.ja.md">日本語</a> · <a href="README.ko.md">한국어</a>
</p>

<p align="center">
  Deixe o Claude fazer animações 2D com o <b>AniCraft</b> instalado no seu computador — <b>Windows, macOS e Linux</b>:<br>
  formas e texto com interpolações suavizadas entre quadros-chave, arquivos .fla do Animate, e GIF, MP4, WebM, PNG / WebP animados, HTML, Lottie e folhas de sprites.
</p>

---

## Por quê

[AniCraft](https://github.com/storytold/anicraft) é um estúdio de animação 2D de código aberto no estilo do Animate, com uma CLI sem interface (`anicraft-cli`), mais de 400 comandos e um modo MCP. Este servidor [Model Context Protocol](https://modelcontextprotocol.io) o transforma em **ferramentas de arquivo de entrada / arquivo de saída** para o Claude, para você pedir coisas como:

> *"Faça uma animação de 2 segundos de um logo quicando, em GIF e MP4."*
> *"Anime este título aparecendo e subindo, como JSON do Lottie para o meu site."*
> *"Exporte este .fla como uma página HTML independente e uma folha de sprites."*
> *"Mostre os quadros 0, 12 e 24 desta animação."*

Irmão de [designcraft-mcp-server](https://github.com/jhonsu01/designcraft-mcp-server), [effectcraft-mcp-server](https://github.com/jhonsu01/effectcraft-mcp-server), [lightcraft-mcp-server](https://github.com/jhonsu01/lightcraft-mcp-server), [photocraft-mcp-server](https://github.com/jhonsu01/photocraft-mcp-server), [vectorcraft-mcp-server](https://github.com/jhonsu01/vectorcraft-mcp-server), [filmcraft-mcp-server](https://github.com/jhonsu01/filmcraft-mcp-server), [pdfcraft-mcp-server](https://github.com/jhonsu01/pdfcraft-mcp-server), [wordcraft-mcp-server](https://github.com/jhonsu01/wordcraft-mcp-server), [soundcraft-mcp-server](https://github.com/jhonsu01/soundcraft-mcp-server), [deckcraft-mcp-server](https://github.com/jhonsu01/deckcraft-mcp-server), [gridcraft-mcp-server](https://github.com/jhonsu01/gridcraft-mcp-server), [figcraft-mcp-server](https://github.com/jhonsu01/figcraft-mcp-server), [texturecraft-mcp-server](https://github.com/jhonsu01/texturecraft-mcp-server), [materialcraft-mcp-server](https://github.com/jhonsu01/materialcraft-mcp-server), [solidcraft-mcp-server](https://github.com/jhonsu01/solidcraft-mcp-server), [mailcraft-mcp-server](https://github.com/jhonsu01/mailcraft-mcp-server) e [audacity-mcp-server](https://github.com/jhonsu01/audacity-mcp-server).

## Plataformas

| SO | Pacote do AniCraft a instalar | Onde o servidor o encontra (sem configuração) | Status |
| --- | --- | --- | --- |
| **Windows** 10/11 (x64, x86, arm64) | MSI ou zip portátil | `C:\Program Files\AniCraft`, `C:\Program Files\ArtCraft\AniCraft`, `%LOCALAPPDATA%\Programs\AniCraft`, `PATH` | ✅ Verificado (Windows 11) |
| **Linux** (x86_64, aarch64, riscv64) | `.deb`, `.rpm` ou `.tar.gz` | `/usr/bin`, `/usr/local/bin`, `/opt/anicraft/bin`, `~/.local/bin`, `PATH` | ✅ Verificado (Debian 12, sem interface) |
| **macOS** 11+ (Apple silicon e Intel) | `.dmg` (o app) **mais** `anicraft-cli-<versão>-macos-universal.zip` | `/Applications/AniCraft.app`, `/usr/local/bin`, `/opt/homebrew/bin`, `~/.local/bin`, `~/bin`, `PATH` | 🟡 Suportado, ainda não testado em um Mac |

Todos os downloads: [versões do AniCraft](https://github.com/storytold/anicraft/releases) (também há um tar.gz para FreeBSD; aponte `ANICRAFT_DIR` para ele). Em qualquer outro lugar: defina `ANICRAFT_DIR` (pasta, raiz do `.tar.gz` ou `AniCraft.app`) ou `ANICRAFT_CLI`.

- **macOS:** o DMG contém só o app. Descompacte o zip separado do `anicraft-cli` e mova `anicraft-cli` para `/usr/local/bin` (ou aponte `ANICRAFT_CLI` para ele). A primeira execução verifica online a notarização da Apple.
- **Linux:** o AppImage e o Flatpak contêm só o app, não o `anicraft-cli`; use o deb, o rpm ou o tar.gz. Para um app AppImage, defina `ANICRAFT_APP` para que `open_in_anicraft` possa abri-lo. Em um servidor sem GPU, a configuração verificada usou `libxkbcommon0 libvulkan1 libegl1 mesa-vulkan-drivers libasound2 fontconfig`. O AniCraft gera MP4 e WebM com o ffmpeg: no Linux instale-o (`apt install ffmpeg`) ou aponte `ANICRAFT_FFMPEG` para ele.

## Como funciona

| Parte | O que é |
| --- | --- |
| **Motor do AniCraft** (`anicraft-cli mcp`) | O próprio motor do AniCraft: palco, camadas, símbolos, interpolações clássicas com suavização e os exportadores de GIF / vídeo / HTML / Lottie / folhas de sprites. Iniciado do zero a cada trabalho, confinado a uma pasta temporária privada, e nunca toca no app AniCraft. |
| **Servidor MCP** (Node.js) | 9 ferramentas de alto nível. Monta uma animação a partir de camadas de formas e quadros-chave (cada camada que se move vira um símbolo com suas interpolações), verifica cada saída antes e devolve a imagem de um quadro. |

## Ferramentas

| Ferramenta | O que faz |
| --- | --- |
| `create_animation` | Um palco (tamanho, quadros por segundo, cor) e camadas de retângulos, elipses, estrelas, polígonos, linhas, caminhos SVG e texto, cada uma com quadros-chave que a movem, escalam, giram e esmaecem com interpolações suavizadas; salvo como .anicraft e GIF / MP4 / WebM / APNG / WebP / HTML / Lottie / quadros / folhas de sprites |
| `edit_animation` | Um .anicraft ou .fla / .xfl do Animate alterado: palco, camadas adicionadas, excluídas, renomeadas, ocultas ou exibidas, ou qualquer comando; salvo como cópia |
| `export_animation` | Um arquivo, uma lista ou uma pasta → GIF, MP4, WebM, PNG / WebP animados, HTML, Lottie, um quadro em PNG / SVG, sequências PNG / SVG, folhas de sprites ou .anicraft |
| `render_frames` | Imagens de até 6 quadros, opcionalmente salvas como PNG |
| `get_animation_info` | Palco, quadros por segundo, duração, cenas, camadas com seus quadros-chave e interpolações, biblioteca |
| `list_anicraft_catalog` | Comandos do motor, formas, suavizações, modelos e formatos |
| `run_anicraft_commands` | Qualquer comando do motor mais `anicraft_document`, `anicraft_render` em uma sessão (referências `$steps[N].campo`), depois salvar |
| `open_in_anicraft` | Abre animações no app AniCraft |
| `get_anicraft_status` | Plataforma, instalação, versão e comandos |

| | |
| --- | --- |
| **Lê** | .anicraft, .fla / .xfl do Animate |
| **Escreve** | .anicraft, GIF, MP4, WebM, APNG, WebP, HTML, JSON do Lottie, PNG, SVG, sequências PNG / SVG, folhas de sprites (PNG + JSON) |

As posições são pixels do palco a partir do canto superior esquerdo, com y para baixo; os quadros começam em 0; as camadas são listadas de baixo para cima.

## Exemplo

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

- **AniCraft** com `anicraft-cli` (testado com **0.3.0**); veja [Plataformas](#plataformas)
- Node.js ≥ 20 (incluído no Claude Desktop para instalações `.mcpb`)

## Instalação

### Claude Desktop (recomendado, todas as plataformas)

1. Baixe `anicraft-mcp-server.mcpb` da [versão mais recente](https://github.com/jhonsu01/anicraft-mcp-server/releases/latest).
2. Dê um clique duplo (ou arraste para o Claude Desktop → *Configurações → Extensões*) e clique em **Instalar**.
3. Opcional: se o AniCraft não estiver em um local padrão, informe a pasta dele ou o caminho do `anicraft-cli` nas configurações da extensão.

### Claude Code e Cowork (plugin)

Adicione o marketplace `jhonsu01/sunsam-plugins` (no Claude Code: `/plugin marketplace add jhonsu01/sunsam-plugins`; no app do Claude: *Plugins → Adicionar → Adicionar marketplace*) e instale **anicraft-bridge**.

### Sunsam Code

Instale o **AniCraft Bridge** pelo marketplace do [Sunsam Code](https://github.com/jhonsu01/marketplace-SunsamCode), ou solte o `.mcpb` em *MCP → Instalar extensão*.

### Codex (OpenAI)

**Recomendado — o marketplace (recebe atualizações):** *Plugins → Adicionar → Adicionar marketplace*, origem `jhonsu01/craft-marketplace`, referência `main`, e instale o **AniCraft Bridge** em **Craft Bridges** ([craft-marketplace](https://github.com/jhonsu01/craft-marketplace)). As novas versões chegam ao atualizar o marketplace. Ou envie o zip (o Codex o guarda na sua conta e recusa um zip mais novo com o mesmo nome):

1. Baixe `anicraft-mcp-server-<versão>-codex.zip` da [versão mais recente](https://github.com/jhonsu01/anicraft-mcp-server/releases/latest).
2. No Codex: *Plugins → Adicionar → Novo plugin*, escolha o zip e clique em **Adicionar plugin**.
3. O Codex inicia o servidor com `node`, então o Node.js ≥ 20 precisa estar no `PATH`. Se o AniCraft não estiver em um local padrão, defina `ANICRAFT_DIR` ou `ANICRAFT_CLI` como variáveis de ambiente do sistema (o Codex não tem formulário de configuração para plugins locais).

### DeepSeek Harness

1. *Plugins → Add plugin*, digite `github:jhonsu01/craft-marketplace#path:/plugins/anicraft-mcp-server` e clique em **Install** e depois em **Enable now**.
2. O Harness inicia o servidor com seu próprio cliente MCP e `node` (Node.js ≥ 20 no `PATH`); as ferramentas aparecem como `mcp__anicraft__<ferramenta>` e os arquivos de saída como cartões que abrem no Harness.
3. O Harness ainda não atualiza plugins sozinho: para atualizar, desinstale o plugin e instale-o de novo com o mesmo endereço.

### Claude Code / outros clientes MCP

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

## Configuração

| Variável | Significado |
| --- | --- |
| `ANICRAFT_DIR` | Pasta do AniCraft, um de seus executáveis, a raiz de um `.tar.gz` (com `bin/`) ou `AniCraft.app`. Padrão: detecção automática |
| `ANICRAFT_CLI` | Caminho do `anicraft-cli` / `anicraft-cli.exe` (tem prioridade sobre `ANICRAFT_DIR`) |
| `ANICRAFT_APP` | Caminho do app de desktop quando ele está em outro lugar (ex.: um AppImage no Linux) |
| `ANICRAFT_MCP_TIMEOUT` | Máximo de segundos por chamada ao motor (padrão 3600) |

## Segurança

- Os arquivos **nunca são sobrescritos** sem `overwrite: true`: em pastas é usado um nome livre (`_2`) e um `output_path` existente é um erro. As entradas são apenas lidas; um arquivo editado é salvo só como nova cópia (`_edited`).
- Todos os caminhos devem ser absolutos. O motor roda sem interface, confinado a uma pasta temporária privada em cada trabalho (as entradas são copiadas para dentro e as saídas movidas para fora), e nunca toca no app AniCraft.
- Tudo roda localmente, sem acesso à rede. Cada tarefa usa um motor privado em uma pasta temporária que é apagada no final.

## Desenvolvimento

```bash
npm run build       # TypeScript + bundle de arquivo único (dist/bundle.cjs)
npm test            # testes unitários (lógica de caminhos de Windows, macOS e Linux)
npm run test:e2e    # 26 verificações de ponta a ponta via MCP stdio real (animações sintéticas)
npm run pack:mcpb   # anicraft-mcp-server.mcpb
npm run pack:codex  # zip do plugin para Codex / DeepSeek Harness
```

Teste de Linux no Docker (descompacte antes `anicraft-<versão>-linux-x86_64.tar.gz`):

```bash
docker run --rm -v "$PWD:/work:ro" -v "/caminho/para/anicraft-0.3.0-linux-x86_64:/opt/anicraft:ro" -e ANICRAFT_DIR=/opt/anicraft -w /work node:22-bookworm bash -c "apt-get update && apt-get install -y libxkbcommon0 libvulkan1 libegl1 mesa-vulkan-drivers libasound2 fontconfig ffmpeg && node scripts/e2e.mjs"
```

## Licença

Apache-2.0. O AniCraft é © de seus autores (Storytold), MIT ou Apache-2.0.
Este projeto não é afiliado nem endossado pelo AniCraft ou pela Storytold. Adobe Animate é uma marca da Adobe.
