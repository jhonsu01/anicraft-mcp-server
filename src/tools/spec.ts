import * as path from 'path';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import { AniCraftSession, withSession } from '../engine.js';
import { READ, WRITE, collectInputs, errorResult, json, needDir, outputSchema, size, targetFor, withPreview } from './common.js';
import { AppSpec, Image, SaveBase, matcher } from './types.js';

/** What AniCraft opens: its own documents and Animate documents. */
export const OPENS = ['anicraft', 'fla', 'xfl'];
/** Outputs: the editable document, animations, video, a web page, Lottie, the first frame, frame sequences and sprite sheets. */
export const FORMATS = ['anicraft', 'gif', 'mp4', 'webm', 'apng', 'webp', 'html', 'lottie', 'svg', 'png', 'png_sequence', 'svg_sequence', 'sprite_sheet'] as const;
export type Format = (typeof FORMATS)[number];
const EXT: Record<Format, string> = {
  anicraft: 'anicraft', gif: 'gif', mp4: 'mp4', webm: 'webm', apng: 'png', webp: 'webp', html: 'html', lottie: 'json', svg: 'svg', png: 'png',
  png_sequence: '', svg_sequence: '', sprite_sheet: 'png',
};
const SUFFIX: Partial<Record<Format, string>> = { apng: '_animated', lottie: '_lottie', svg: '_frame', png: '_frame', sprite_sheet: '_sprites' };
const SHAPES = ['rect', 'ellipse', 'star', 'polygon', 'line', 'path', 'text'] as const;

const shapeSchema = z.object({
  kind: z.enum(SHAPES),
  x: z.number().optional().describe('rect / ellipse / text: left (stage px, y down).'),
  y: z.number().optional().describe('rect / ellipse / text: top.'),
  w: z.number().positive().optional().describe('rect / ellipse: width.'),
  h: z.number().positive().optional().describe('rect / ellipse: height.'),
  radius: z.number().min(0).optional().describe('rect: corner radius.'),
  cx: z.number().optional().describe('star / polygon: centre.'),
  cy: z.number().optional(),
  outer: z.number().positive().optional().describe('star / polygon: radius of the corners.'),
  sides: z.number().int().min(3).max(64).optional().describe('star points / polygon sides (default 5).'),
  x0: z.number().optional().describe('line: start and end.'),
  y0: z.number().optional(),
  x1: z.number().optional(),
  y1: z.number().optional(),
  d: z.string().optional().describe('path: SVG path data in stage px.'),
  fill: z.string().nullable().optional().describe('"#rrggbb" or "#rrggbbaa"; null: no fill.'),
  stroke: z.string().nullable().optional().describe('Outline colour; null (default for shapes): no outline.'),
  stroke_width: z.number().positive().optional(),
  text: z.string().optional().describe('text: the words.'),
  size: z.number().positive().optional().describe('text: font size in px.'),
  font: z.string().optional(),
  bold: z.boolean().optional(),
  italic: z.boolean().optional(),
  color: z.string().optional().describe('text: colour.'),
  width: z.number().positive().optional().describe('text: box width (wraps).'),
  align: z.enum(['left', 'center', 'right']).optional(),
});
type Shape = z.infer<typeof shapeSchema>;

const keySchema = z.object({
  frame: z.number().int().min(0).describe('0-based frame of this key (frame 0: how the layer starts).'),
  x: z.number().optional().describe('Where the layer\'s artwork goes (its top-left, stage px).'),
  y: z.number().optional(),
  scale: z.number().positive().optional().describe('Uniform scale (1 = as drawn).'),
  scale_x: z.number().positive().optional(),
  scale_y: z.number().positive().optional(),
  rotation: z.number().optional().describe('Degrees.'),
  alpha: z.number().min(0).max(1).optional().describe('Opacity 0..1 (fade in / out).'),
  ease: z.string().optional().describe('Easing from the previous key to this one: Linear, QuadIn, QuadOut, QuadInOut, CubicInOut, BackOut, BounceOut, ElasticOut... (default QuadInOut).'),
});

const layerSchema = z.object({
  name: z.string(),
  shapes: z.array(shapeSchema).max(500).default([]),
  keys: z.array(keySchema).max(500).default([]).describe('Keyframes; the layer moves, scales, turns and fades between them.'),
  visible: z.boolean().optional(),
});
type LayerSpec = z.infer<typeof layerSchema>;

const stageSchema = {
  width: z.number().int().min(16).max(8192).default(640),
  height: z.number().int().min(16).max(8192).default(360),
  fps: z.number().min(1).max(120).default(24),
  background: z.string().default('#FFFFFF').describe('Stage colour "#rrggbb".'),
};

function drawParams(sh: Shape): [string, Record<string, unknown>] {
  const pick = (...keys: (keyof Shape)[]) => Object.fromEntries(keys.filter((k) => sh[k] !== undefined).map((k) => [k, sh[k]]));
  const style = { fill: sh.fill === undefined ? '#000000' : sh.fill, stroke: sh.stroke ?? null, ...(sh.stroke_width ? { stroke_width: sh.stroke_width } : {}), object: true };
  switch (sh.kind) {
    case 'rect':
      return ['draw.rect', { ...pick('x', 'y', 'w', 'h', 'radius'), ...style }];
    case 'ellipse':
      return ['draw.ellipse', { ...pick('x', 'y', 'w', 'h'), ...style }];
    case 'star':
    case 'polygon':
      return ['draw.star', { ...pick('cx', 'cy', 'outer', 'sides'), shape: sh.kind, ...style }];
    case 'line':
      return ['draw.line', { ...pick('x0', 'y0', 'x1', 'y1'), stroke: sh.stroke ?? sh.fill ?? '#000000', stroke_width: sh.stroke_width ?? 2 }];
    case 'path':
      return ['draw.path', { ...pick('d'), ...style }];
    default:
      return ['text.create', { ...pick('text', 'x', 'y', 'size', 'font', 'bold', 'italic', 'color', 'width'), text: sh.text ?? '' }];
  }
}

/** Last frame of the current scene (0-based). */
async function lastFrame(s: AniCraftSession): Promise<number> {
  const d = await s.json('anicraft_document');
  return Math.max(0, (d?.frames ?? 1) - 1);
}

/** One layer: its shapes on frame 0, one symbol when it moves, then its keyframes and tweens. Returns the layer id. */
async function buildLayer(s: AniCraftSession, l: LayerSpec, first: boolean): Promise<number> {
  await s.cmd('timeline.goto', { frame: 0 });
  let layer: number;
  if (first) {
    await s.cmd('layer.rename', { name: l.name });
    layer = (await s.json('anicraft_document'))?.layer;
  } else layer = (await s.cmd('layer.new', { name: l.name }))?.layer;
  for (const sh of l.shapes) {
    const [cmd, params] = drawParams(sh);
    const r = await s.cmd(cmd, params);
    if (sh.kind === 'text' && sh.align) await s.cmd('text.paragraph', { align: sh.align }).catch(() => undefined);
    void r;
  }
  const keys = [...l.keys].sort((a, b) => a.frame - b.frame);
  if (keys.length && l.shapes.length) {
    await s.cmd('layer.select', { layer, select: true });
    await s.cmd('modify.convert_to_symbol', { name: l.name });
    const apply = async (k: z.infer<typeof keySchema>) => {
      const sx = k.scale_x ?? k.scale;
      const sy = k.scale_y ?? k.scale;
      const t = Object.fromEntries(Object.entries({ x: k.x, y: k.y, sx, sy, rotation: k.rotation }).filter(([, v]) => v !== undefined));
      if (Object.keys(t).length) await s.cmd('element.set_transform', t);
      if (k.alpha !== undefined) await s.cmd('element.set_alpha', { alpha: k.alpha });
    };
    let prev = 0;
    for (const k of keys) {
      if (k.frame > 0) {
        await s.cmd('timeline.insert_keyframe', { layer, frame: k.frame });
        await s.cmd('timeline.goto', { frame: k.frame });
        await s.cmd('layer.select', { layer, select: true });
      }
      await apply(k);
      if (k.frame > 0) {
        await s.cmd('timeline.create_tween', { layer, frame: prev, easing: k.ease ?? 'QuadInOut' });
        prev = k.frame;
      }
    }
  }
  if (l.visible === false) await s.cmd('layer.toggle_visible', { layer, on: false });
  return layer;
}

/** Every layer lasts until `frames` (the last key or shape span otherwise ends earlier). */
async function extend(s: AniCraftSession, layers: number[], frames: number): Promise<void> {
  const d = await s.json('anicraft_document');
  for (const l of d?.layers ?? []) {
    if (!layers.includes(l.id)) continue;
    const end = Math.max(...(l.keyframes ?? []).map((k: { start: number; duration: number }) => k.start + k.duration), 1);
    if (end < frames) await s.cmd('timeline.insert_frame', { layer: l.id, frame: frames - 1 });
  }
}

export async function saveAll(s: AniCraftSession, base: SaveBase, formats: string[], o: { scale?: number; from?: number; to?: number; frame?: number; loop?: boolean } = {}): Promise<unknown[]> {
  const out: unknown[] = [];
  s.overwrite = !!base.overwrite;
  const b = { ...base, exts: Object.values(EXT).filter(Boolean) };
  const range = { ...(o.from !== undefined ? { from: o.from } : {}), ...(o.to !== undefined ? { to: o.to } : {}) };
  const scale = o.scale !== undefined ? { scale: o.scale } : {};
  for (const [i, f] of (formats as Format[]).entries()) {
    if (f === 'png_sequence' || f === 'svg_sequence') {
      const dir = targetFor(-1, 'dir', { ...b, output_path: undefined }, f === 'png_sequence' ? '_png' : '_svg').replace(/\.dir$/, '');
      await s.cmd(f === 'png_sequence' ? 'file.export_png_sequence' : 'file.export_svg_sequence', { dir, ...range, ...(f === 'png_sequence' ? scale : {}) });
      out.push({ path: dir, format: f });
      continue;
    }
    const p = targetFor(i, EXT[f], { ...b, suffix: base.suffix + (SUFFIX[f] ?? '') });
    if (f === 'anicraft') await s.cmd('file.save_as', { path: p });
    else if (f === 'gif') await s.cmd('file.export_gif', { path: p, ...range, ...scale, ...(o.loop === false ? { loop: false } : {}) });
    else if (f === 'mp4' || f === 'webm') await s.cmd('file.export_video', { path: p, ...range, ...scale });
    else if (f === 'apng') await s.cmd('file.export_apng', { path: p, ...range, ...scale });
    else if (f === 'webp') await s.cmd('file.export_webp', { path: p, ...range, ...scale });
    else if (f === 'html') await s.cmd('file.export_html', { path: p });
    else if (f === 'lottie') await s.cmd('file.export_lottie', { path: p, ...range });
    else if (f === 'svg') await s.cmd('file.export_svg', { path: p, frame: o.frame ?? 0 });
    else if (f === 'png') await s.cmd('file.export_png', { path: p, frame: o.frame ?? 0, ...scale });
    else await s.cmd('file.export_sprite_sheet', { path: p, ...range, ...scale });
    out.push({ path: p, format: f, bytes: size(p) });
  }
  return out;
}

export async function render(s: AniCraftSession, frame?: number, scale = 1): Promise<Image | undefined> {
  const img = await s.image('anicraft_render', { ...(frame !== undefined ? { frame } : {}), scale });
  return img ? { data: img.data, mimeType: img.mimeType } : undefined;
}

export async function openAnimation(s: AniCraftSession, file: string): Promise<void> {
  await s.cmd('file.open', { path: file });
}

/** Stage, scenes, layers (with keyframes and tweens) and library of the open document. */
export async function describe(s: AniCraftSession): Promise<Record<string, unknown>> {
  const info = await s.cmd('doc.info').catch(() => undefined);
  const d = await s.json('anicraft_document');
  return {
    stage: info,
    frames: d?.frames,
    scenes: d?.scenes,
    layers: (d?.layers ?? []).map((l: Record<string, any>) => ({
      id: l['id'],
      name: l['name'],
      visible: l['visible'],
      locked: l['locked'],
      keyframes: (l['keyframes'] ?? []).map((k: Record<string, unknown>) => ({ start: k['start'], duration: k['duration'], elements: k['elements'], tween: k['tween'] })),
    })),
    library: d?.library,
  };
}

const formatsSchema = z.array(z.enum(FORMATS)).min(1).max(FORMATS.length);
const exportOptions = {
  scale: z.number().positive().max(8).optional().describe('Size of GIF / video / pictures relative to the stage (default 1).'),
  from: z.number().int().min(0).optional().describe('First frame to export (0-based; default the first).'),
  to: z.number().int().min(0).optional().describe('Last frame to export.'),
  frame: z.number().int().min(0).optional().describe('png / svg: the frame to export (default 0).'),
};

export function registerAnimationTools(server: McpServer): void {
  server.registerTool(
    'create_animation',
    {
      title: 'Create an animation',
      description:
        'Make a 2D animation with AniCraft (an Animate-class animation studio): a stage (size, frame rate, colour), layers of shapes ' +
        '(rectangles, ellipses, stars, polygons, lines, SVG paths, text) and keyframes on each layer that move, scale, rotate and fade it ' +
        'with eased tweens. Saves the editable .anicraft and GIF, MP4, WebM, animated PNG / WebP, an HTML page, Lottie JSON, frame ' +
        'pictures, sequences or sprite sheets, and returns a picture of a frame.',
      inputSchema: {
        ...stageSchema,
        frames: z.number().int().min(1).max(10000).optional().describe('Length in frames (default: up to the last key, at least 1 s).'),
        layers: z.array(layerSchema).min(1).max(100).describe('Layers from the bottom up (the first is the background).'),
        formats: formatsSchema.default(['anicraft', 'gif']),
        name: z.string().default('animation').describe('File name without extension.'),
        preview_frame: z.number().int().min(0).optional().describe('Frame to return as a picture (default: the middle).'),
        ...exportOptions,
        ...outputSchema,
      },
      annotations: WRITE,
    },
    async (args) => {
      try {
        const dir = needDir(args);
        return await withSession(async (s) => {
          await s.cmd('file.new', { width: args.width, height: args.height, fps: args.fps });
          await s.cmd('doc.set_stage', { background: args.background });
          const ids: number[] = [];
          for (const [i, l] of args.layers.entries()) ids.push(await buildLayer(s, l, i === 0));
          const lastKey = Math.max(0, ...args.layers.flatMap((l) => l.keys.map((k) => k.frame)));
          const frames = args.frames ?? Math.max(lastKey + 1, Math.round(args.fps));
          await extend(s, ids, frames);
          await s.cmd('timeline.goto', { frame: 0 });
          const outputs = await saveAll(s, { stemSource: path.join(dir, args.name), name: args.name, suffix: '', output_dir: dir, output_path: args.output_path, overwrite: args.overwrite }, args.formats, args);
          const total = await lastFrame(s);
          const pf = Math.min(args.preview_frame ?? Math.floor(total / 2), total);
          const img = await render(s, pf).catch(() => undefined);
          return withPreview({ success: true, frames: total + 1, fps: args.fps, seconds: Math.round(((total + 1) / args.fps) * 100) / 100, layers: args.layers.length, preview_frame: pf, outputs }, [img]);
        });
      } catch (e) {
        return errorResult(e);
      }
    },
  );

  server.registerTool(
    'edit_animation',
    {
      title: 'Edit an animation',
      description:
        'Change an existing animation (.anicraft, or Animate .fla / .xfl) and save a copy: stage size, frame rate and colour, add ' +
        'layers (shapes and keyframes as in create_animation), delete, rename, hide or show layers, or run engine commands. The input ' +
        'file is never changed; the result goes next to it (suffix _edited) or to output_dir / output_path.',
      inputSchema: {
        input_path: z.string(),
        stage: z.object({ width: z.number().int().min(16).max(8192).optional(), height: z.number().int().min(16).max(8192).optional(), fps: z.number().min(1).max(120).optional(), background: z.string().optional() }).optional(),
        add_layers: z.array(layerSchema).max(100).default([]),
        delete_layers: z.array(z.string()).max(100).default([]).describe('Layer names.'),
        rename_layers: z.record(z.string(), z.string()).default({}).describe('{"old name": "new name"}.'),
        hide_layers: z.array(z.string()).max(100).default([]),
        show_layers: z.array(z.string()).max(100).default([]),
        commands: z.array(z.object({ id: z.string(), params: z.record(z.string(), z.any()).optional() })).max(2000).default([]).describe('Engine commands run last (see list_anicraft_catalog).'),
        formats: formatsSchema.default(['anicraft', 'gif']),
        suffix: z.string().default('_edited'),
        ...exportOptions,
        ...outputSchema,
      },
      annotations: WRITE,
    },
    async (args) => {
      try {
        const [file] = collectInputs([args.input_path], undefined, OPENS);
        return await withSession(async (s) => {
          await openAnimation(s, file);
          const done: string[] = [];
          if (args.stage && Object.keys(args.stage).length) {
            await s.cmd('doc.set_stage', args.stage);
            done.push('stage');
          }
          const layers = async () => ((await s.json('anicraft_document'))?.layers ?? []) as { id: number; name: string }[];
          const byName = async (n: string) => {
            const l = (await layers()).find((x) => x.name === n);
            if (!l) throw new Error(`No layer "${n}" (layers: ${(await layers()).map((x) => x.name).join(', ')}).`);
            return l.id;
          };
          for (const n of args.delete_layers) {
            await s.cmd('layer.delete', { layer: await byName(n) });
            done.push(`delete ${n}`);
          }
          for (const [a, b] of Object.entries(args.rename_layers)) {
            await s.cmd('layer.rename', { layer: await byName(a), name: b });
            done.push(`rename ${a} → ${b}`);
          }
          for (const n of args.hide_layers) await s.cmd('layer.toggle_visible', { layer: await byName(n), on: false });
          for (const n of args.show_layers) await s.cmd('layer.toggle_visible', { layer: await byName(n), on: true });
          const before = await lastFrame(s);
          const ids: number[] = [];
          for (const l of args.add_layers) ids.push(await buildLayer(s, l, false));
          if (ids.length) await extend(s, ids, before + 1);
          if (args.add_layers.length) done.push(`add ${args.add_layers.map((l) => l.name).join(', ')}`);
          for (const c of args.commands) {
            await s.cmd(c.id, c.params ?? {});
            done.push(c.id);
          }
          await s.cmd('timeline.goto', { frame: 0 });
          const outputs = await saveAll(s, { stemSource: file, suffix: args.suffix, output_dir: args.output_dir, output_path: args.output_path, overwrite: args.overwrite }, args.formats, args);
          const total = await lastFrame(s);
          const img = await render(s, Math.floor(total / 2)).catch(() => undefined);
          return withPreview({ success: true, input: file, done, frames: total + 1, outputs }, [img]);
        });
      } catch (e) {
        return errorResult(e);
      }
    },
  );

  server.registerTool(
    'export_animation',
    {
      title: 'Export / convert animations',
      description:
        'Export one or many animations (.anicraft, Animate .fla / .xfl) as GIF, MP4, WebM, animated PNG / WebP, an HTML page, Lottie ' +
        'JSON, a frame as PNG / SVG, PNG or SVG sequences, sprite sheets, or convert them to .anicraft. Inputs are never changed; ' +
        'outputs go next to each input or into output_dir.',
      inputSchema: {
        input_paths: z.array(z.string()).max(200).default([]),
        input_dir: z.string().optional(),
        formats: formatsSchema.default(['gif']),
        ...exportOptions,
        output_dir: z.string().optional(),
        overwrite: z.boolean().default(false),
      },
      annotations: WRITE,
    },
    async (args) => {
      try {
        const files = collectInputs(args.input_paths, args.input_dir, OPENS);
        const results: unknown[] = [];
        for (const file of files) {
          try {
            const outputs = await withSession(async (s) => {
              await openAnimation(s, file);
              return saveAll(s, { stemSource: file, suffix: '', output_dir: args.output_dir, overwrite: args.overwrite }, args.formats, args);
            });
            results.push({ input: file, success: true, outputs });
          } catch (e) {
            results.push({ input: file, success: false, error: e instanceof Error ? e.message : String(e) });
          }
        }
        const ok = results.filter((r) => (r as { success: boolean }).success).length;
        return json({ success: ok === files.length, succeeded: ok, failed: files.length - ok, results }, ok === 0);
      } catch (e) {
        return errorResult(e);
      }
    },
  );

  server.registerTool(
    'render_frames',
    {
      title: 'Render frames',
      description: 'Pictures of frames of an animation to look at it (up to 6), optionally saved as PNG files.',
      inputSchema: {
        input_path: z.string(),
        frames: z.array(z.number().int().min(0)).min(1).max(6).default([0]).describe('0-based frames.'),
        scale: z.number().positive().max(4).default(1),
        save: z.boolean().default(false),
        ...outputSchema,
      },
      annotations: WRITE,
    },
    async (args) => {
      try {
        const [file] = collectInputs([args.input_path], undefined, OPENS);
        return await withSession(async (s) => {
          await openAnimation(s, file);
          const total = await lastFrame(s);
          const frames = args.frames.map((f) => Math.min(f, total));
          const imgs: (Image | undefined)[] = [];
          const files: string[] = [];
          for (const f of frames) {
            imgs.push(await render(s, f, args.scale));
            if (args.save) {
              const p = targetFor(-1, 'png', { stemSource: file, suffix: '', exts: ['png'], output_dir: args.output_dir, overwrite: args.overwrite }, `_f${f}`);
              await s.cmd('file.export_png', { path: p, frame: f, scale: args.scale });
              files.push(p);
            }
          }
          return withPreview({ success: true, input: file, frames, total_frames: total + 1, ...(files.length ? { files } : {}) }, imgs);
        });
      } catch (e) {
        return errorResult(e);
      }
    },
  );

  server.registerTool(
    'get_animation_info',
    {
      title: 'Animation info',
      description: 'What an animation holds: stage size, frame rate, length, scenes, layers with their keyframes and tweens, and library symbols. Read only.',
      inputSchema: { input_path: z.string() },
      annotations: READ,
    },
    async (args) => {
      try {
        const [file] = collectInputs([args.input_path], undefined, OPENS);
        return json(
          await withSession(async (s) => {
            await openAnimation(s, file);
            return { success: true, input: file, ...(await describe(s)) };
          }),
        );
      } catch (e) {
        return errorResult(e);
      }
    },
  );
}

export const registerAppTools = registerAnimationTools;

export const SPEC: AppSpec = {
  catalogTitle: 'List commands, shapes, eases, templates, formats',
  catalogDescription:
    'What AniCraft can do: commands (every command with its parameters, for run_anicraft_commands and edit_animation), shapes, ' +
    'eases (tween easing presets), templates (built-in document templates) and formats.',
  catalogKinds: ['commands', 'shapes', 'eases', 'templates', 'formats'],
  async catalog(kind, filter) {
    if (kind === 'formats') return { open: OPENS, save: FORMATS };
    if (kind === 'shapes') return { shapes: SHAPES };
    return withSession(async (s) => {
      if (kind === 'templates') return { templates: await s.cmd('file.templates') };
      const cmds = (await s.json('anicraft_commands', {})) as { id: string; label: string; menu?: string; params?: string; mutates?: boolean }[];
      if (kind === 'eases') return { eases: cmds.find((c) => c.id === 'timeline.set_easing')?.params ?? null };
      const m = matcher(filter);
      const list = cmds.filter((c) => m(c.id, c.label, c.menu));
      return { count: list.length, commands: list.slice(0, 300), truncated: list.length > 300 };
    });
  },
  runDescription:
    'Advanced: run any AniCraft commands in order (draw.*, element.*, layer.*, timeline.*, motion.*, symbol.*, text.*, paint.*, ' +
    'filter.*, camera.*, scene.*, bone.*...) plus the engine tools anicraft_document / anicraft_render (step id = the tool name), on ' +
    'a new or an opened animation, then save. Frames are 0-based. Parameters can use "$steps[N].field" for a value returned by step ' +
    'N (0-based), e.g. "$steps[0].element". Commands that would lose work need "confirm": true.',
  formats: [...FORMATS],
  opens: OPENS,
  engineTools: new Set(['anicraft_document', 'anicraft_render', 'anicraft_run_script']),
  open: (s, file) => openAnimation(s, file),
  start: async (s) => void (await s.cmd('file.new', {})),
  save: (s, base, formats) => saveAll(s, base, formats),
  preview: async (s) => render(s, Math.floor((await lastFrame(s)) / 2)),
  statusDescription: 'Check the AniCraft installation: platform, executables, version, engine commands, formats, whether the app is running.',
  async status(s) {
    const cmds = (await s.json('anicraft_commands', {})) as unknown[];
    return { commands: cmds.length };
  },
};

export const INSTRUCTIONS =
  'Makes 2D animations with the engine of the locally installed AniCraft (Windows, macOS, Linux), an open-source Animate-class ' +
  'animation studio: a stage (size, frame rate, colour), layers of shapes (rectangles, ellipses, stars, polygons, lines, SVG paths, ' +
  'text) and keyframes on each layer that move, scale, rotate and fade it with eased tweens; edits of existing .anicraft documents ' +
  'and Animate .fla / .xfl files; export to GIF, MP4, WebM, animated PNG / WebP, a self-contained HTML page, Lottie JSON, frame ' +
  'pictures (PNG, SVG), sequences and sprite sheets. Positions are stage pixels from the top-left, y down; frames are 0-based. Layers ' +
  'are listed from the bottom up. All paths must be absolute; inputs are only read; files are never overwritten unless overwrite is ' +
  'true. The engine runs headless and never touches the AniCraft app. list_anicraft_catalog lists the commands and eases; ' +
  'run_anicraft_commands runs any engine command.';
