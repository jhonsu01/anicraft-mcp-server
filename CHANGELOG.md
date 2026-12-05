# Changelog

## [1.0.1] - 2026-12-05
### Fixed
- `run_anicraft_commands`: a save or export command aimed at a file that already exists is refused unless `overwrite: true` (files written earlier in the same job can still be saved again). Folders are refused as command inputs.
- The render tool is marked as a tool that can write files (it saves PNG files when `save` is true).
- Input files given one by one are checked against the supported types too, not only the files found in a folder.
### Verified
- AniCraft 0.3.0 on Windows 11 and Debian 12 (Docker): 26/26 end-to-end checks each; 11 unit tests.

## [1.0.0] - 2026-12-05
### Added
- First release: 9 tools over AniCraft's headless engine (`anicraft-cli mcp`) for Windows, macOS and Linux: `create_animation`, `edit_animation`, `export_animation`, `render_frames`, `get_animation_info`, `list_anicraft_catalog`, `run_anicraft_commands`, `open_in_anicraft`, `get_anicraft_status`.
- **Create** animations: a stage (size, frame rate, colour) and layers of rectangles, ellipses, stars, polygons, lines, SVG paths and text, each with keyframes that move, scale, rotate and fade it with eased tweens (Quad, Cubic, Back, Bounce, Elastic...).
- **Edit** existing .anicraft documents and Animate .fla / .xfl files: stage, add, delete, rename, hide or show layers, or run any command.
- **Export** to GIF, MP4, WebM, animated PNG and WebP, a self-contained HTML page, Lottie JSON, a frame as PNG or SVG, PNG or SVG sequences and sprite sheets.
- **Look** at any frame as a picture, and read the layers, keyframes and tweens of a document.
- Every job runs a fresh engine confined to its own temporary folder: the files it reads are copied in, the files it writes are moved to where they were asked for, and inputs are never changed. Outputs never replace existing files unless `overwrite: true`.
- AniCraft is found in the standard install folders, including `C:\Program Files\ArtCraft\AniCraft` (ArtCraft Launcher), or through `ANICRAFT_DIR` / `ANICRAFT_CLI`.
- On Linux, MP4 and WebM need ffmpeg (`apt install ffmpeg` or `ANICRAFT_FFMPEG`).
### Verified
- AniCraft 0.3.0 on Windows 11 and Debian 12 (Docker): 22/22 end-to-end checks each; 11 unit tests.
