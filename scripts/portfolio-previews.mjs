#!/usr/bin/env node
/**
 * Generates preview images and metadata for the portfolio block.
 *
 * For every PDF or image in public/portfolio/ it writes:
 *   - public/portfolio/previews/<name>.webp — first page (or the image) scaled to 800px wide
 *   - src/portfolio/meta.json — page count, file size and preview size, keyed by file name
 *
 * Requires poppler (pdfinfo, pdftoppm) and ImageMagick (magick or convert):
 *   macOS:  brew install poppler imagemagick
 *   Ubuntu: sudo apt-get install poppler-utils imagemagick
 *
 * Usage: npm run portfolio:previews
 */
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, extname, join, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const srcDir = join(root, 'public', 'portfolio');
const outDir = join(srcDir, 'previews');
const metaFile = join(root, 'src', 'portfolio', 'meta.json');
const WIDTH = 800;
const QUALITY = 82;

const run = (cmd, args) => execFileSync(cmd, args, { encoding: 'utf8' });
const hasCommand = (cmd) => {
  try { execFileSync(cmd, ['-v'], { stdio: 'ignore' }); return true; } catch { return false; }
};
const magick = hasCommand('magick') ? 'magick' : 'convert';

mkdirSync(outDir, { recursive: true });
const tmp = mkdtempSync(join(tmpdir(), 'portfolio-'));
const meta = {};

const files = readdirSync(srcDir)
  .filter((f) => /\.(pdf|jpe?g|png|webp)$/i.test(f))
  .sort();

for (const file of files) {
  const input = join(srcDir, file);
  const name = basename(file, extname(file));
  const output = join(outDir, `${name}.webp`);
  const isPdf = /\.pdf$/i.test(file);
  let pages = null;

  if (isPdf) {
    const info = run('pdfinfo', [input]);
    pages = Number(/^Pages:\s+(\d+)/m.exec(info)?.[1] ?? 0) || null;
    const png = join(tmp, name);
    run('pdftoppm', ['-f', '1', '-l', '1', '-singlefile', '-png', '-scale-to-x', String(WIDTH * 2), '-scale-to-y', '-1', input, png]);
    run(magick, [`${png}.png`, '-resize', `${WIDTH}x`, '-quality', String(QUALITY), output]);
  } else {
    run(magick, [input, '-auto-orient', '-resize', `${WIDTH}x>`, '-strip', '-quality', String(QUALITY), output]);
  }

  const [width, height] = run('identify', ['-format', '%w %h', output]).trim().split(' ').map(Number);
  meta[file] = { pages, bytes: statSync(input).size, width, height };
  console.log(`✓ ${file} → previews/${name}.webp (${width}×${height}${pages ? `, ${pages} стр.` : ''})`);
}

// Remove previews whose source file is gone
for (const f of readdirSync(outDir)) {
  const name = basename(f, extname(f));
  if (!files.some((file) => basename(file, extname(file)) === name)) {
    rmSync(join(outDir, f));
    console.log(`✗ removed stale previews/${f}`);
  }
}

rmSync(tmp, { recursive: true, force: true });
if (!existsSync(join(root, 'src', 'portfolio'))) mkdirSync(join(root, 'src', 'portfolio'), { recursive: true });
writeFileSync(metaFile, JSON.stringify(meta, null, 2) + '\n');
console.log(`\nMetadata written to src/portfolio/meta.json (${files.length} files)`);
