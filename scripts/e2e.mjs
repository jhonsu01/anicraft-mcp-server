// End-to-end test over real MCP stdio against dist/bundle.cjs (what the .mcpb runs).
// Needs AniCraft installed. Usage: npm run build && npm run test:e2e
// E2E_BUNDLE=<path to bundle.cjs> tests another build (e.g. the contents of an unpacked .mcpb).
// Writes its own synthetic inputs into a temp folder whose name has spaces and accents (no personal files).
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, statSync, writeFileSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { fileURLToPath } from 'url';
import { deflateSync } from 'zlib';

const out = mkdtempSync(join(tmpdir(), 'an-e2e-'));
const src = join(out, 'Archivos ñandú (prueba)');
mkdirSync(src, { recursive: true });

// --- tiny PNG writer
function crc32(buf) {
  let c, crc = 0xffffffff;
  for (let n = 0; n < buf.length; n++) {
    c = (crc ^ buf[n]) & 0xff;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    crc = (crc >>> 8) ^ c;
  }
  return (crc ^ 0xffffffff) >>> 0;
}
function chunk(type, data) {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(type), data]);
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(td));
  return Buffer.concat([len, td, crc]);
}
function png(path, w, h, pixel) {
  const raw = Buffer.alloc((w * 3 + 1) * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const [r, g, b] = pixel(x, y);
    const o = y * (w * 3 + 1) + 1 + x * 3;
    raw[o] = r; raw[o + 1] = g; raw[o + 2] = b;
  }
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 2;
  writeFileSync(path, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]));
}

const bundle = process.env.E2E_BUNDLE || fileURLToPath(new URL('../dist/bundle.cjs', import.meta.url));
const client = new Client({ name: 'anicraft-e2e', version: '1.0.0' });
await client.connect(new StdioClientTransport({ command: process.execPath, args: [bundle], stderr: 'inherit' }));

let failures = 0;
const check = (ok, label) => {
  console.log(`${ok ? '  OK ' : '  FAIL'} ${label}`);
  if (!ok) failures++;
};
async function call(name, args = {}) {
  const r = await client.callTool({ name, arguments: args }, undefined, { timeout: 900_000 });
  const text = r.content.find((c) => c.type === 'text')?.text ?? '{}';
  const images = r.content.filter((c) => c.type === 'image').length;
  let body;
  try {
    body = JSON.parse(text);
  } catch {
    body = { raw: text, error: text };
  }
  if (r.isError) console.log(`     ! ${name}: ${String(body.error ?? text).slice(0, 300)}`);
  return { body, images, isError: !!r.isError };
}
const exists = (p) => !!p && existsSync(p) && statSync(p).size > 0;
const t0 = Date.now();

const listed = (await client.listTools()).tools;
const tools = listed.map((t) => t.name).sort();
console.log(`bundle: ${bundle}\nout: ${out}\ntools (${tools.length}): ${tools.join(', ')}`);
check(tools.length === 9, '9 tools');
check(!JSON.stringify(listed).includes('"items":['), 'no JSON Schema tuples (Z.ai/GLM error 1210)');
const st = await call('get_anicraft_status');
check(st.body.ready && /anicraft/i.test(st.body.version ?? ''), `status: ${st.body.version}`);
const cat = await call('list_anicraft_catalog', { kind: 'formats' });
check(cat.body.success, 'catalog formats');

// create_animation: a car that drives and grows, a sun that fades in, a title, a ground
const created = await call('create_animation', {
  name: 'Coche ñandú',
  width: 640, height: 360, fps: 24, background: '#E3F2FD',
  frames: 48,
  layers: [
    { name: 'Suelo', shapes: [{ kind: 'rect', x: 0, y: 290, w: 640, h: 70, fill: '#2E7D32' }] },
    { name: 'Sol', shapes: [{ kind: 'ellipse', x: 520, y: 30, w: 70, h: 70, fill: '#FBC02D' }], keys: [{ frame: 0, alpha: 0 }, { frame: 24, alpha: 1, ease: 'QuadOut' }] },
    { name: 'Coche', shapes: [
        { kind: 'rect', x: 20, y: 230, w: 120, h: 40, radius: 8, fill: '#1565C0' },
        { kind: 'ellipse', x: 35, y: 260, w: 30, h: 30, fill: '#212121' },
        { kind: 'ellipse', x: 95, y: 260, w: 30, h: 30, fill: '#212121' },
      ],
      keys: [{ frame: 0 }, { frame: 24, x: 260, ease: 'QuadOut' }, { frame: 47, x: 460, scale: 1.2, ease: 'QuadIn' }] },
    { name: 'Título', shapes: [{ kind: 'text', text: '¡En marcha, ñandú!', x: 160, y: 120, size: 36, bold: true, color: '#0D47A1' }] },
  ],
  formats: ['anicraft', 'gif', 'mp4', 'html', 'lottie', 'png', 'png_sequence'],
  output_dir: src,
});
const outs = Object.fromEntries((created.body.outputs ?? []).map((o) => [o.format, o]));
check(!created.isError && created.body.frames === 48 && exists(outs.anicraft?.path), `create_animation: ${created.body.frames} frames, .anicraft`);
check(['gif', 'mp4', 'html', 'lottie', 'png'].every((f) => exists(outs[f]?.path)), 'GIF, MP4, HTML, Lottie and a PNG frame');
check(existsSync(outs.png_sequence?.path ?? '') && readdirSync(outs.png_sequence.path).filter((f) => f.endsWith('.png')).length === 48, `PNG sequence: ${outs.png_sequence?.path ? readdirSync(outs.png_sequence.path).length : 0} files`);
check(created.images === 1, 'a preview frame');
check(typeof created.body.files_markdown === 'string' && created.body.files_markdown.includes('file:///'), 'files_markdown links');
const doc = outs.anicraft?.path;

// info: layers bottom-up with their keys and tweens
const info = await call('get_animation_info', { input_path: doc });
const names = (info.body.layers ?? []).map((l) => l.name);
const car = (info.body.layers ?? []).find((l) => l.name === 'Coche');
check(['Suelo', 'Sol', 'Coche', 'Título'].every((n) => names.includes(n)), `info: layers ${names.join(', ')}`);
check(car?.keyframes?.length >= 3 && car.keyframes.filter((k) => k.tween).length >= 2, `the car has 3 keys and 2 tweens (${car?.keyframes?.map((k) => `${k.start}:${k.tween}`).join(' ')})`);
check(info.body.layers?.every((l) => l.keyframes.reduce((n, k) => Math.max(n, k.start + k.duration), 0) === 48), 'every layer lasts 48 frames');

// render: the car moves between frames
const ren = await call('render_frames', { input_path: doc, frames: [0, 24, 47], save: true, output_dir: join(out, 'fotogramas') });
check(ren.images === 3 && ren.body.files?.length === 3 && ren.body.files.every(exists), 'render_frames: 3 pictures + PNG files');
const sizes = (ren.body.files ?? []).map((f) => statSync(f).size);
check(new Set(sizes).size === 3, `the three frames differ (${sizes.join(', ')} bytes)`);

// edit: stage, rename, hide, add a layer; the input stays the same
const before = readFileSync(doc);
const edited = await call('edit_animation', {
  input_path: doc,
  stage: { background: '#FFF3E0' },
  rename_layers: { 'Título': 'Rótulo' },
  hide_layers: ['Sol'],
  add_layers: [{ name: 'Estrella', shapes: [{ kind: 'star', cx: 80, cy: 60, outer: 30, fill: '#E91E63' }], keys: [{ frame: 0 }, { frame: 47, rotation: 180 }] }],
  formats: ['anicraft', 'webp'],
});
const eouts = Object.fromEntries((edited.body.outputs ?? []).map((o) => [o.format, o]));
check(!edited.isError && /_edited\.anicraft$/.test(eouts.anicraft?.path ?? '') && exists(eouts.webp?.path), 'edit_animation: _edited copy + WebP');
const einfo = await call('get_animation_info', { input_path: eouts.anicraft?.path });
const en = (einfo.body.layers ?? []).map((l) => `${l.name}${l.visible === false ? '(hidden)' : ''}`);
check(en.includes('Rótulo') && en.includes('Sol(hidden)') && en.includes('Estrella') && einfo.body.frames === 48, `edits are in the copy: ${en.join(', ')}`);
check(Buffer.compare(before, readFileSync(doc)) === 0, 'input left untouched');

// export / convert several files; never overwrite
const conv = await call('export_animation', { input_paths: [doc, eouts.anicraft?.path], formats: ['apng', 'sprite_sheet', 'svg'], output_dir: join(out, 'exportados') });
check(conv.body.succeeded === 2 && conv.body.results.every((r) => r.outputs.every((o) => exists(o.path))), 'export_animation: 2 files → APNG + sprite sheet + SVG');
const again = await call('export_animation', { input_paths: [doc], formats: ['apng'], output_dir: join(out, 'exportados') });
check(/_animated_2\.png$/.test(again.body.results?.[0]?.outputs?.[0]?.path ?? ''), 'existing output kept (writes _2)');

// advanced
const run = await call('run_anicraft_commands', {
  steps: [
    { id: 'doc.set_stage', params: { width: 320, height: 240, background: '#263238' } },
    { id: 'draw.ellipse', params: { x: 120, y: 80, w: 80, h: 80, fill: '#FF7043', object: true } },
    { id: 'anicraft_document' },
  ],
  formats: ['anicraft', 'png'],
  name: 'punto',
  output_dir: src,
});
check(run.body.success && run.body.completed === 3 && run.body.outputs?.every((o) => exists(o.path)) && run.images === 1, 'run_anicraft_commands: 3 steps + save + preview');
const cmds = await call('list_anicraft_catalog', { kind: 'commands', filter: 'tween' });
check(cmds.body.count >= 3, `catalog commands "tween": ${cmds.body.count}`);

// safety: no overwrite, absolute paths only, inputs untouched
const rel = await call('get_animation_info', { input_path: 'relativo.anicraft' });
check(rel.isError && /absolute/i.test(JSON.stringify(rel.body)), 'relative paths rejected');

// a raw save onto an existing file needs overwrite; folders and other file types are refused
const victim = join(out, 'existente.anicraft');
writeFileSync(victim, 'keep me');
const raw = await call('run_anicraft_commands', { steps: [{ id: 'file.save_as', params: { path: victim } }], preview: false });
check(!raw.body.success && /already exists/.test(JSON.stringify(raw.body)) && readFileSync(victim, 'utf8') === 'keep me', 'raw save onto an existing file refused without overwrite');
const raw2 = await call('run_anicraft_commands', { steps: [{ id: 'file.save_as', params: { path: victim } }], overwrite: true, preview: false });
check(raw2.body.success && readFileSync(victim, 'utf8') !== 'keep me', 'raw save replaces it with overwrite: true');
const rawDir = await call('run_anicraft_commands', { steps: [{ id: 'file.open', params: { path: out } }], preview: false });
check(!rawDir.body.success && /folder/.test(JSON.stringify(rawDir.body)), 'folders refused as command inputs');
writeFileSync(join(out, 'nota.txt'), 'x');
const wrongExt = await call('get_animation_info', { input_path: join(out, 'nota.txt') });
check(wrongExt.isError && /Unsupported file type/.test(JSON.stringify(wrongExt.body)), 'files of other types refused');

await client.close();
console.log(failures === 0 ? `\nALL OK in ${((Date.now() - t0) / 1000).toFixed(1)} s (${out})` : `\n${failures} FAILED (${out})`);
process.exit(failures === 0 ? 0 : 1);
