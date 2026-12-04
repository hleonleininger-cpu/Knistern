// Töne (WebAudio, ohne Dateien) und Haptik (navigator.vibrate). Beides lässt sich abschalten.
let settings = { sound: true, vibrate: true }
let ctx = null

export function setFeedbackSettings(s) {
  settings = { ...settings, ...s }
  if (!settings.vibrate) buzzStop()
}

export function prefersReducedMotion() {
  return typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
}

function audio() {
  if (!settings.sound) return null
  try {
    if (!ctx) {
      const C = window.AudioContext || window.webkitAudioContext
      if (!C) return null
      ctx = new C()
    }
    if (ctx.state === 'suspended') ctx.resume()
    return ctx
  } catch {
    return null
  }
}

function tone(freq, dur, { type = 'sine', gain = 0.05, at = 0, to = null } = {}) {
  const c = audio()
  if (!c) return
  const t0 = c.currentTime + at
  const o = c.createOscillator()
  const g = c.createGain()
  o.type = type
  o.frequency.setValueAtTime(freq, t0)
  if (to) o.frequency.exponentialRampToValueAtTime(to, t0 + dur)
  g.gain.setValueAtTime(0.0001, t0)
  g.gain.exponentialRampToValueAtTime(gain, t0 + 0.01)
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur)
  o.connect(g).connect(c.destination)
  o.start(t0)
  o.stop(t0 + dur + 0.02)
}

export const sound = {
  tick: () => tone(900 + Math.random() * 200, 0.04, { type: 'square', gain: 0.02 }),
  flip: () => tone(300, 0.14, { type: 'triangle', gain: 0.05, to: 620 }),
  stop3: () => tone(520, 0.1, { type: 'triangle', gain: 0.06 }),
  win: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.22, { type: 'triangle', gain: 0.05, at: i * 0.09 })),
  joker: () => [784, 988, 1175, 1568, 1175, 1568].forEach((f, i) => tone(f, 0.16, { type: 'sine', gain: 0.05, at: i * 0.07 })),
  done: () => tone(660, 0.12, { type: 'sine', gain: 0.05 }) || tone(880, 0.16, { type: 'sine', gain: 0.05, at: 0.1 }),
  stop: () => tone(220, 0.25, { type: 'sine', gain: 0.07, to: 110 }),
  pop: () => tone(480, 0.07, { type: 'sine', gain: 0.04, to: 700 }),
}

export function buzz(pattern) {
  if (!settings.vibrate) return
  try {
    navigator.vibrate?.(pattern)
  } catch {
    /* nicht unterstützt */
  }
}

export function buzzStop() {
  try {
    navigator.vibrate?.(0)
  } catch {
    /* nicht unterstützt */
  }
}
