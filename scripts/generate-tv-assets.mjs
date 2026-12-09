// Renders every launcher / store image the app needs from code-defined SVGs.
// Run with `npm run assets`; outputs land in assets/generated and are committed.
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { Resvg } from '@resvg/resvg-js';

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outputDirectory = path.join(projectRoot, 'assets', 'generated');

const APP_TITLE = 'Chaturbate TV';
const BACKGROUND_TOP = '#1A1530';
const BACKGROUND_BOTTOM = '#0B0B12';
const ACCENT_START = '#7C5CFF';
const ACCENT_END = '#E0457B';
const LIVE_RED = '#FF3B5C';
const FONT_STACK = "'Segoe UI', 'Helvetica Neue', Arial, sans-serif";

/** The glyph lives in a 100x100 box: a TV screen with a play triangle and a "live" dot. */
const createGlyph = (offsetX, offsetY, size) => {
  const scale = size / 100;

  return `
    <g transform="translate(${offsetX} ${offsetY}) scale(${scale})">
      <rect x="10" y="20" width="80" height="56" rx="11" fill="url(#accent)" />
      <rect x="16" y="26" width="68" height="44" rx="7" fill="${BACKGROUND_BOTTOM}" />
      <path d="M43 36 L63 48 L43 60 Z" fill="#FFFFFF" />
      <rect x="40" y="80" width="20" height="6" rx="3" fill="url(#accent)" />
      <circle cx="84" cy="22" r="9" fill="${LIVE_RED}" stroke="${BACKGROUND_BOTTOM}" stroke-width="4" />
    </g>`;
};

const createDefinitions = () => {
  return `
    <defs>
      <linearGradient id="background" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="${BACKGROUND_TOP}" />
        <stop offset="1" stop-color="${BACKGROUND_BOTTOM}" />
      </linearGradient>
      <linearGradient id="accent" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="${ACCENT_START}" />
        <stop offset="1" stop-color="${ACCENT_END}" />
      </linearGradient>
    </defs>`;
};

const createSquareIconSvg = (size, { withBackground, glyphRatio }) => {
  const glyphSize = size * glyphRatio;
  const glyphOffset = (size - glyphSize) / 2;
  const background = withBackground
    ? `<rect width="${size}" height="${size}" fill="url(#background)" />`
    : '';

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
    ${createDefinitions()}
    ${background}
    ${createGlyph(glyphOffset, glyphOffset, glyphSize)}
  </svg>`;
};

/** Wide artwork (TV banner, Apple TV icons and top shelf): glyph + title, centred. */
const createWideArtworkSvg = (width, height) => {
  const naturalGlyphSize = height * 0.62;
  const naturalFontSize = height * 0.2;
  const naturalGap = height * 0.08;
  const naturalGroupWidth =
    naturalGlyphSize + naturalGap + naturalFontSize * 0.56 * APP_TITLE.length;
  // Shrink the whole group when it would not fit inside 90% of the canvas (e.g. the 16:9 banner).
  const fitScale = Math.min(1, (width * 0.9) / naturalGroupWidth);
  const glyphSize = naturalGlyphSize * fitScale;
  const fontSize = naturalFontSize * fitScale;
  const gap = naturalGap * fitScale;
  const estimatedTitleWidth = fontSize * 0.56 * APP_TITLE.length;
  const groupWidth = glyphSize + gap + estimatedTitleWidth;
  const groupStartX = (width - groupWidth) / 2;
  const glyphOffsetY = (height - glyphSize) / 2;
  const titleBaselineY = height / 2 + fontSize * 0.36;
  const titleStartX = groupStartX + glyphSize + gap;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
    ${createDefinitions()}
    <rect width="${width}" height="${height}" fill="url(#background)" />
    ${createGlyph(groupStartX, glyphOffsetY, glyphSize)}
    <text x="${titleStartX}" y="${titleBaselineY}" font-family="${FONT_STACK}" font-size="${fontSize}"
      font-weight="700" fill="#FFFFFF">${APP_TITLE}</text>
  </svg>`;
};

const renderPng = async (fileName, svgMarkup) => {
  const renderer = new Resvg(svgMarkup, {
    font: { loadSystemFonts: true, defaultFontFamily: 'Arial' },
  });
  const pngBuffer = renderer.render().asPng();

  await writeFile(path.join(outputDirectory, fileName), pngBuffer);
  console.warn(`generated ${fileName}`);
};

const squareOutputs = [
  { fileName: 'icon.png', size: 1024, withBackground: true, glyphRatio: 0.78 },
  { fileName: 'tv-icon.png', size: 512, withBackground: true, glyphRatio: 0.78 },
  // Adaptive icon foreground must keep the glyph inside the central 66% safe zone.
  { fileName: 'adaptive-icon-foreground.png', size: 1024, withBackground: false, glyphRatio: 0.5 },
];

const wideOutputs = [
  // Android TV banner: 320x180 dp, rendered at xhdpi.
  { fileName: 'tv-banner.png', width: 640, height: 360 },
  { fileName: 'appletv-icon-1280x768.png', width: 1280, height: 768 },
  { fileName: 'appletv-icon-400x240.png', width: 400, height: 240 },
  { fileName: 'appletv-icon-800x480.png', width: 800, height: 480 },
  { fileName: 'appletv-topshelf-1920x720.png', width: 1920, height: 720 },
  { fileName: 'appletv-topshelf-3840x1440.png', width: 3840, height: 1440 },
  { fileName: 'appletv-topshelf-wide-2320x720.png', width: 2320, height: 720 },
  { fileName: 'appletv-topshelf-wide-4640x1440.png', width: 4640, height: 1440 },
];

await mkdir(outputDirectory, { recursive: true });

for (const output of squareOutputs) {
  await renderPng(output.fileName, createSquareIconSvg(output.size, output));
}

for (const output of wideOutputs) {
  await renderPng(output.fileName, createWideArtworkSvg(output.width, output.height));
}
