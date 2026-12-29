#!/usr/bin/env node
/**
 * Genera CSS con la fuente de slick inline (base64) para eliminar su petición de red.
 * Ejecutar antes del build: node scripts/generate-fonts-inline.js
 */
const fs = require('fs');
const path = require('path');

const FONTS_DIR = path.join(__dirname, '../src/assets/fonts');
const OUTPUT_SLICK = path.join(__dirname, '../src/slick-font-inline.generated.css');

const SLICK_FONT = { family: 'slick', file: 'slick.woff', weight: 'normal', style: 'normal', format: 'woff' };

const mimeTypes = { ttf: 'font/ttf', woff: 'font/woff', woff2: 'font/woff2' };

function toBase64Font(font, fontsDir) {
  const fontPath = path.join(fontsDir, font.file);
  if (!fs.existsSync(fontPath)) {
    console.warn(`No existe: ${fontPath}`);
    return null;
  }
  const ext = path.extname(font.file).slice(1);
  const mime = mimeTypes[ext] || 'font/octet-stream';
  const base64 = fs.readFileSync(fontPath).toString('base64');
  return `@font-face {
  font-family: '${font.family}';
  font-weight: ${font.weight};
  font-style: ${font.style};
  font-display: swap;
  src: url(data:${mime};base64,${base64}) format('${font.format}');
}`;
}

const slickRule = toBase64Font(SLICK_FONT, FONTS_DIR);
const slickCss = slickRule
  ? `/**
 * Slick font inline - se carga después de slick.css para sobrescribir la url() externa.
 */
${slickRule}
`
  : '';

fs.writeFileSync(OUTPUT_SLICK, slickCss.trim() ? slickCss.trim() + '\n' : '/* slick.woff no encontrado */\n', 'utf8');
console.log('✓ Fuente inline generada: slick-font-inline.generated.css');
