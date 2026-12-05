// Fotos für eigene Karten: werden im Browser verkleinert und nur auf diesem Gerät gespeichert.
export const MAX_PHOTOS = 12
export const MAX_SIDE = 640

/** Datei -> verkleinertes JPEG als Data-URL. Wirft bei Dateien, die keine Bilder sind. */
export function shrinkImage(file, maxSide = MAX_SIDE, quality = 0.72) {
  return new Promise((resolve, reject) => {
    if (!file || !String(file.type).startsWith('image/')) return reject(new Error('Das ist kein Bild.'))
    const url = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => {
      const k = Math.min(1, maxSide / Math.max(img.width, img.height))
      const c = document.createElement('canvas')
      c.width = Math.max(1, Math.round(img.width * k))
      c.height = Math.max(1, Math.round(img.height * k))
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height)
      URL.revokeObjectURL(url)
      resolve(c.toDataURL('image/jpeg', quality))
    }
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('Das Bild konnte nicht gelesen werden.')) }
    img.src = url
  })
}

export const isPhoto = (s) => typeof s === 'string' && s.startsWith('data:image/')
