// Renders the eco_ launcher icons and splash screens from assets/eco-mark.svg:
// legacy square/round icons, the adaptive-icon foreground (mipmap-*) and the
// splash.png set (drawable*). The adaptive background is the vector gradient in
// res/drawable/ic_launcher_background.xml.
// Run: npm i --no-save sharp && node scripts/generate-icons.mjs
import { readFile, writeFile } from 'fs/promises'
import { dirname, join } from 'path'
import { fileURLToPath } from 'url'
import sharp from 'sharp'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const res = join(root, 'android/app/src/main/res')
const markSvg = await readFile(join(root, 'assets/eco-mark.svg'), 'utf8')
const inner = markSvg.replace(/^[\s\S]*?<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '')

const GRADIENT = '<defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#6366F1"/><stop offset="1" stop-color="#A855F7"/></linearGradient></defs>'
// mark of `size` units centred in a `box` viewBox
const mark = (box, size) => `<g transform="translate(${(box - size) / 2} ${(box - size) / 2}) scale(${size / 100})">${inner}</g>`

const square = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">${GRADIENT}<rect x="4" y="4" width="92" height="92" rx="21" fill="url(#bg)"/>${mark(100, 64)}</svg>`
const round = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">${GRADIENT}<circle cx="50" cy="50" r="46" fill="url(#bg)"/>${mark(100, 56)}</svg>`
// adaptive foreground: 108dp canvas, the safe zone is the central 66dp circle
const foreground = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 108 108">${mark(108, 52)}</svg>`

const render = (svg, w, h = w) => sharp(Buffer.from(svg), { density: 600 }).resize(w, h).png().toBuffer()

const densities = { mdpi: 1, hdpi: 1.5, xhdpi: 2, xxhdpi: 3, xxxhdpi: 4 }
for (const [d, k] of Object.entries(densities)) {
  await writeFile(join(res, `mipmap-${d}/ic_launcher.png`), await render(square, 48 * k))
  await writeFile(join(res, `mipmap-${d}/ic_launcher_round.png`), await render(round, 48 * k))
  await writeFile(join(res, `mipmap-${d}/ic_launcher_foreground.png`), await render(foreground, 108 * k))
}

// splash: the icon tile centred on the app's dark background
const splash = (w, h) => {
  const s = Math.round(Math.min(w, h) * 0.28)
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}"><rect width="${w}" height="${h}" fill="#0C0D16"/><svg x="${(w - s) / 2}" y="${(h - s) / 2}" width="${s}" height="${s}" viewBox="0 0 100 100">${square.replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '')}</svg></svg>`
}
const splashes = {
  drawable: [480, 320],
  'drawable-port-mdpi': [320, 480], 'drawable-port-hdpi': [480, 800], 'drawable-port-xhdpi': [720, 1280],
  'drawable-port-xxhdpi': [960, 1600], 'drawable-port-xxxhdpi': [1280, 1920],
  'drawable-land-mdpi': [480, 320], 'drawable-land-hdpi': [800, 480], 'drawable-land-xhdpi': [1280, 720],
  'drawable-land-xxhdpi': [1600, 960], 'drawable-land-xxxhdpi': [1920, 1280]
}
for (const [dir, [w, h]] of Object.entries(splashes)) {
  await writeFile(join(res, dir, 'splash.png'), await sharp(Buffer.from(splash(w, h)), { density: 72 }).png().toBuffer())
}
console.log('OK: launcher icons and splash screens')
