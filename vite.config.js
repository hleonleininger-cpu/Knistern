import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import fs from 'fs'
import path from 'path'
import crypto from 'crypto'

// Erzeugt beim Build einen Service Worker, der alle Dateien vorab lädt (Offline-Start).
function offlineServiceWorker() {
  return {
    name: 'knisterabend-sw',
    apply: 'build',
    generateBundle(_opts, bundle) {
      const publicDir = path.resolve('public')
      const pub = fs.readdirSync(publicDir).filter((f) => f !== 'sw.js')
      const built = Object.keys(bundle)
      const files = ['/', ...new Set([...built, ...pub])].map((f) => (f === '/' ? f : '/' + f))
      const hash = crypto.createHash('sha1').update(files.join('|') + built.map((f) => bundle[f].fileName).join()).digest('hex').slice(0, 10)
      const template = fs.readFileSync(path.resolve('src/sw-template.js'), 'utf8')
      const source = template.replace('__CACHE__', `knisterabend-${hash}`).replace('__FILES__', JSON.stringify(files))
      this.emitFile({ type: 'asset', fileName: 'sw.js', source })
    },
  }
}

export default defineConfig({
  plugins: [react(), offlineServiceWorker()],
  build: { target: 'es2020', chunkSizeWarningLimit: 700 },
})
