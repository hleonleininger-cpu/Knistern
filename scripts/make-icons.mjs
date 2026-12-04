// Erzeugt PNG-Icons (Android/iOS brauchen PNG) aus den SVG-Quellen. Aufruf: node scripts/make-icons.mjs
import { createRequire } from 'module'
const require = createRequire(process.env.PW_DIR ? process.env.PW_DIR + '/' : import.meta.url)
const { chromium } = require('playwright')
import fs from 'fs'
const b = await chromium.launch()
const jobs = [
  ['public/icon.svg', 'public/icon-192.png', 192],
  ['public/icon.svg', 'public/icon-512.png', 512],
  ['public/icon-maskable.svg', 'public/icon-maskable-512.png', 512],
  ['public/icon-maskable.svg', 'public/apple-touch-icon.png', 180],
]
for (const [src, out, size] of jobs) {
  const p = await b.newPage({ viewport: { width: size, height: size } })
  const svg = fs.readFileSync(src, 'utf8')
  await p.setContent(`<style>html,body{margin:0}svg{display:block;width:${size}px;height:${size}px}</style>${svg}`)
  await p.screenshot({ path: out })
  await p.close()
}
await b.close()
