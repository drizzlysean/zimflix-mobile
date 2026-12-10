/* eslint-disable no-console */
/**
 * Generates Zimflix launcher, adaptive, splash and notification assets from the
 * approved gold Zimbabwe Bird playmark.
 *
 * The bird artwork is never redrawn: every raster is a resample of
 * assets/brand/playmark.png, cropped only by its own transparent bounds.
 *
 * Usage (sharp is resolved from the launch-site workspace to avoid adding a
 * native build dependency to the mobile app):
 *   node scripts/generate-brand-assets.mjs
 */
import { createRequire } from 'node:module';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const sharpCandidates = [
  process.env.SHARP_PATH,
  path.join(root, '..', '..', '..', 'zimflix-site', 'node_modules', 'sharp'),
  'sharp',
].filter(Boolean);

let sharp;
for (const candidate of sharpCandidates) {
  try {
    sharp = require(candidate);
    break;
  } catch {
    // Try the next resolution strategy.
  }
}

if (!sharp) {
  console.error('sharp could not be resolved. Set SHARP_PATH to the sharp module directory.');
  process.exit(1);
}

const brandDir = path.join(root, 'assets', 'brand');
const imagesDir = path.join(root, 'assets', 'images');
const forest = '#063B20';
const forestDeep = '#031F11';

const playmark = await sharp(path.join(brandDir, 'playmark.png'))
  .trim({ threshold: 1 })
  .png()
  .toBuffer();

const playmarkMeta = await sharp(playmark).metadata();
const ratio = (playmarkMeta.width ?? 556) / (playmarkMeta.height ?? 620);

/** A soft radial forest gradient used behind the launcher mark. */
function iconBackground(size) {
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}">
      <defs>
        <radialGradient id="glow" cx="50%" cy="38%" r="68%">
          <stop offset="0%" stop-color="#07502B"/>
          <stop offset="48%" stop-color="${forest}"/>
          <stop offset="100%" stop-color="${forestDeep}"/>
        </radialGradient>
        <linearGradient id="grain" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#ffffff" stop-opacity="0.05"/>
          <stop offset="100%" stop-color="#000000" stop-opacity="0.08"/>
        </linearGradient>
      </defs>
      <rect width="${size}" height="${size}" fill="url(#glow)"/>
      <rect width="${size}" height="${size}" fill="url(#grain)"/>
    </svg>`;
  return sharp(Buffer.from(svg)).png().toBuffer();
}

async function markOnTransparent(size, markHeightRatio) {
  const height = Math.round(size * markHeightRatio);
  const width = Math.round(height * ratio);
  const mark = await sharp(playmark)
    .resize({ height, width, fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png()
    .toBuffer();
  return { mark, width, height };
}

async function writeIcon() {
  const size = 1024;
  const { mark } = await markOnTransparent(size, 0.56);
  const markMeta = await sharp(mark).metadata();
  await sharp(await iconBackground(size))
    .composite([
      {
        input: mark,
        left: Math.round((size - (markMeta.width ?? 0)) / 2),
        top: Math.round((size - (markMeta.height ?? 0)) / 2),
      },
    ])
    .png()
    .toFile(path.join(imagesDir, 'icon.png'));
}

async function writeAdaptive() {
  const size = 1024;
  const { mark } = await markOnTransparent(size, 0.5);
  const markMeta = await sharp(mark).metadata();
  await sharp({
    create: {
      width: size,
      height: size,
      channels: 4,
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    },
  })
    .composite([
      {
        input: mark,
        left: Math.round((size - (markMeta.width ?? 0)) / 2),
        top: Math.round((size - (markMeta.height ?? 0)) / 2),
      },
    ])
    .png()
    .toFile(path.join(imagesDir, 'android-icon-foreground.png'));

  await sharp(await iconBackground(size))
    .png()
    .toFile(path.join(imagesDir, 'android-icon-background.png'));

  const white = await sharp({
    create: { width: 8, height: 8, channels: 4, background: { r: 255, g: 255, b: 255, alpha: 1 } },
  })
    .png()
    .toBuffer();

  const monochromeMark = await sharp(playmark)
    .resize({ height: Math.round(size * 0.5), fit: 'inside' })
    .composite([{ input: white, tile: true, blend: 'in' }])
    .png()
    .toBuffer();
  const monoMeta = await sharp(monochromeMark).metadata();

  await sharp({
    create: {
      width: size,
      height: size,
      channels: 4,
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    },
  })
    .composite([
      {
        input: monochromeMark,
        left: Math.round((size - (monoMeta.width ?? 0)) / 2),
        top: Math.round((size - (monoMeta.height ?? 0)) / 2),
      },
    ])
    .png()
    .toFile(path.join(imagesDir, 'android-icon-monochrome.png'));
}

async function writeSplash() {
  const size = 512;
  const { mark } = await markOnTransparent(size, 0.82);
  const meta = await sharp(mark).metadata();
  await sharp({
    create: {
      width: size,
      height: size,
      channels: 4,
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    },
  })
    .composite([
      {
        input: mark,
        left: Math.round((size - (meta.width ?? 0)) / 2),
        top: Math.round((size - (meta.height ?? 0)) / 2),
      },
    ])
    .png()
    .toFile(path.join(imagesDir, 'splash-icon.png'));
}

async function writeFavicon() {
  await sharp(path.join(imagesDir, 'icon.png'))
    .resize(64, 64)
    .png()
    .toFile(path.join(imagesDir, 'favicon.png'));
}

async function writeNotificationIcon() {
  const size = 96;
  const white = await sharp({
    create: { width: 8, height: 8, channels: 4, background: { r: 255, g: 255, b: 255, alpha: 1 } },
  })
    .png()
    .toBuffer();
  const mark = await sharp(playmark)
    .resize({ height: Math.round(size * 0.86), fit: 'inside' })
    .composite([{ input: white, tile: true, blend: 'in' }])
    .png()
    .toBuffer();
  const meta = await sharp(mark).metadata();
  await sharp({
    create: {
      width: size,
      height: size,
      channels: 4,
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    },
  })
    .composite([
      {
        input: mark,
        left: Math.round((size - (meta.width ?? 0)) / 2),
        top: Math.round((size - (meta.height ?? 0)) / 2),
      },
    ])
    .png()
    .toFile(path.join(imagesDir, 'notification-icon.png'));
}

await mkdir(imagesDir, { recursive: true });
await writeIcon();
await writeAdaptive();
await writeSplash();
await writeFavicon();
await writeNotificationIcon();

const outputs = [
  'icon.png',
  'android-icon-foreground.png',
  'android-icon-background.png',
  'android-icon-monochrome.png',
  'splash-icon.png',
  'favicon.png',
  'notification-icon.png',
];

for (const file of outputs) {
  const meta = await sharp(path.join(imagesDir, file)).metadata();
  console.log(
    `${file.padEnd(30)} ${String(meta.width).padStart(5)}x${String(meta.height).padEnd(5)} alpha=${meta.hasAlpha} channels=${meta.channels}`,
  );
}
