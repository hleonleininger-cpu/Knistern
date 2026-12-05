// Eigene Vektor-Grafiken für die Startseiten-Kacheln. Farben kommen über --a und --b der Kachel.
const G = ({ id, x2 = 1, y2 = 1 }) => (
  <linearGradient id={id} x1="0" y1="0" x2={x2} y2={y2}>
    <stop offset="0" style={{ stopColor: 'var(--a)' }} />
    <stop offset="1" style={{ stopColor: 'var(--b)' }} />
  </linearGradient>
)
const heart = 'M0 -16c-9-14-30-6-30 10 0 14 18 24 30 36 12-12 30-22 30-36 0-16-21-24-30-10z'
const stroke = { stroke: 'rgba(255,255,255,.35)', strokeWidth: 1.5 }

const ART = {
  karten: (id) => (
    <>
      <defs><G id={id} /></defs>
      <g transform="rotate(-12 60 80)"><rect x="22" y="38" width="62" height="86" rx="10" fill="#5b8cff" opacity=".95" {...stroke} /><text x="53" y="98" textAnchor="middle" fontSize="44" fontWeight="800" fill="#fff" fontFamily="Georgia,serif">?</text></g>
      <g transform="rotate(10 110 80)"><rect x="82" y="30" width="62" height="86" rx="10" fill={`url(#${id})`} {...stroke} /><text x="113" y="90" textAnchor="middle" fontSize="44" fontWeight="800" fill="#fff" fontFamily="Georgia,serif">!</text></g>
    </>
  ),
  slots: (id) => (
    <>
      <defs><G id={id} /></defs>
      <rect x="14" y="40" width="132" height="76" rx="14" fill="#1b0f1f" stroke="var(--a)" strokeWidth="3" />
      {[0, 1, 2].map((i) => (
        <g key={i}><rect x={24 + i * 41} y="50" width="36" height="56" rx="8" fill="#fff" opacity=".95" />
          {i === 1 ? <path transform={`translate(${42 + i * 41} 82) scale(.45)`} d={heart} fill={`url(#${id})`} /> : <text x={42 + i * 41} y="90" textAnchor="middle" fontSize="34" fontWeight="800" fill={i === 0 ? '#c4264f' : '#d99a2b'} fontFamily="Georgia,serif">7</text>}</g>
      ))}
    </>
  ),
  flirt: (id) => (
    <>
      <defs><G id={id} y2={0} /></defs>
      <path d="M20 78c14-22 36-22 60-8 24-14 46-14 60 8-12 28-34 42-60 42S32 106 20 78z" fill={`url(#${id})`} {...stroke} />
      <path d="M26 80c18 6 36 6 54 0 18 6 36 6 54 0" fill="none" stroke="#fff" strokeOpacity=".7" strokeWidth="3" strokeLinecap="round" />
      <ellipse cx="62" cy="62" rx="16" ry="5" fill="#fff" opacity=".28" transform="rotate(-12 62 62)" />
    </>
  ),
  romantic: (id) => (
    <>
      <defs><G id={id} /></defs>
      <rect x="62" y="62" width="36" height="58" rx="6" fill="#f7ecd9" {...stroke} /><rect x="62" y="62" width="36" height="12" rx="6" fill="#e8d3ad" />
      <path d="M80 28c10 12 14 20 14 27a14 14 0 0 1-28 0c0-7 4-15 14-27z" fill={`url(#${id})`} />
      <path d="M80 42c5 6 7 10 7 14a7 7 0 0 1-14 0c0-4 2-8 7-14z" fill="#fff6c8" />
      <g transform="translate(36 56) scale(.42)"><path d={heart} fill="var(--b)" /></g>
      <g transform="translate(126 76) scale(.3)"><path d={heart} fill="var(--a)" /></g>
    </>
  ),
  bold: (id) => (
    <>
      <defs><G id={id} /></defs>
      <path d="M16 62c20-18 44-14 64 0 20-14 44-18 64 0-4 34-26 52-64 52S20 96 16 62z" fill="#0d0816" stroke="var(--a)" strokeWidth="3" />
      <path d="M36 74c8-8 20-8 28 0-8 8-20 8-28 0zM96 74c8-8 20-8 28 0-8 8-20 8-28 0z" fill={`url(#${id})`} />
      <circle cx="50" cy="74" r="4" fill="#0d0816" /><circle cx="110" cy="74" r="4" fill="#0d0816" />
      <path d="M70 40l-8 20h14l-6 22 20-28H78l8-14z" fill="var(--a)" opacity=".9" transform="translate(-4 -18) scale(.9)" />
    </>
  ),
  runde: (id) => (
    <>
      <defs><G id={id} y2={0} /></defs>
      <path d="M80 112V70" stroke="#3f9a63" strokeWidth="5" strokeLinecap="round" /><path d="M80 94c-16-2-24-10-26-20 14 0 24 6 26 20z" fill="#3f9a63" />
      <circle cx="80" cy="52" r="32" fill={`url(#${id})`} {...stroke} />
      <path d="M80 52m-6 0a6 6 0 1 0 12 0a12 12 0 1 0-24 0a18 18 0 1 0 36 0a24 24 0 1 0-48 0" fill="none" stroke="#fff" strokeOpacity=".55" strokeWidth="3" strokeLinecap="round" />
    </>
  ),
  dirty: (id) => (
    <>
      <defs><G id={id} /></defs>
      <circle cx="80" cy="76" r="46" fill={`url(#${id})`} {...stroke} />
      <path d="M52 56l22-6" stroke="#2a0a1c" strokeWidth="5" strokeLinecap="round" /><path d="M92 50l20 4" stroke="#2a0a1c" strokeWidth="5" strokeLinecap="round" />
      <circle cx="62" cy="70" r="6" fill="#2a0a1c" /><path d="M96 70q8-8 16 0" fill="none" stroke="#2a0a1c" strokeWidth="5" strokeLinecap="round" />
      <path d="M52 92q28 22 58 0" fill="none" stroke="#2a0a1c" strokeWidth="5" strokeLinecap="round" />
    </>
  ),
  mission: (id) => (
    <>
      <defs><G id={id} /></defs>
      <rect x="22" y="48" width="116" height="72" rx="10" fill="#e9dcc3" {...stroke} /><path d="M22 54l58 38 58-38" fill="none" stroke="#a7977a" strokeWidth="3" />
      <circle cx="80" cy="88" r="15" fill={`url(#${id})`} stroke="#fff" strokeOpacity=".6" strokeWidth="2" /><text x="80" y="95" textAnchor="middle" fontSize="20" fontWeight="800" fill="#fff" fontFamily="Georgia,serif">?</text>
      <g transform="translate(112 30) rotate(20)"><circle cx="0" cy="0" r="13" fill="none" stroke="var(--a)" strokeWidth="5" /><path d="M9 9l16 16" stroke="var(--a)" strokeWidth="6" strokeLinecap="round" /></g>
    </>
  ),
  chemie: (id) => (
    <>
      <defs><G id={id} /></defs>
      <circle cx="58" cy="78" r="38" fill="#5b8cff" opacity=".85" /><circle cx="102" cy="78" r="38" fill="#ff4da6" opacity=".8" />
      <path d="M86 40l-14 30h14l-8 34 26-42H88l10-22z" fill="#fff6c8" stroke="#f0c26a" strokeWidth="2" strokeLinejoin="round" />
    </>
  ),
  poker: (id) => (
    <>
      <defs><G id={id} /></defs>
      {[-16, 0, 16].map((r, i) => (
        <g key={r} transform={`rotate(${r} 80 126)`}><rect x="50" y="34" width="60" height="86" rx="9" fill={i === 1 ? '#fff' : '#f3e9ef'} stroke="rgba(0,0,0,.25)" />
          {i === 1 && <><text x="58" y="56" fontSize="18" fontWeight="800" fill="#c4264f" fontFamily="Georgia,serif">A</text><path transform="translate(80 84) scale(.55)" d={heart} fill={`url(#${id})`} /></>}</g>
      ))}
    </>
  ),
  mix: (id) => (
    <>
      <defs><G id={id} /></defs>
      <g transform="rotate(-14 46 86)"><rect x="18" y="52" width="52" height="70" rx="9" fill="#fff" opacity=".92" /><path transform="translate(44 88) scale(.4)" d={heart} fill="#c4264f" /></g>
      <g transform="rotate(8 110 80)"><rect x="82" y="44" width="46" height="46" rx="9" fill={`url(#${id})`} {...stroke} />{[[95, 57], [115, 77], [105, 67]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="4" fill="#fff" />)}</g>
    </>
  ),
  wer: (id) => (
    <>
      <defs><G id={id} /></defs>
      <circle cx="46" cy="92" r="24" fill={`url(#${id})`} {...stroke} /><circle cx="114" cy="92" r="24" fill="#a15bff" opacity=".9" {...stroke} />
      <path d="M36 96q10 8 20 0M104 96q10 8 20 0" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" /><circle cx="40" cy="86" r="3" fill="#fff" /><circle cx="52" cy="86" r="3" fill="#fff" /><circle cx="108" cy="86" r="3" fill="#fff" /><circle cx="120" cy="86" r="3" fill="#fff" />
      <path d="M70 52l20 0m-8-9l9 9-9 9" fill="none" stroke="var(--a)" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
  noch: (id) => (
    <>
      <defs><G id={id} /></defs>
      <path d="M20 40h82a10 10 0 0 1 10 10v34a10 10 0 0 1-10 10H60l-18 16V94H20a10 10 0 0 1-10-10V50a10 10 0 0 1 10-10z" fill={`url(#${id})`} {...stroke} transform="translate(8 0)" />
      <text x="62" y="82" textAnchor="middle" fontSize="38" fontWeight="800" fill="#fff" fontFamily="Georgia,serif">Nie!</text>
      <circle cx="132" cy="48" r="16" fill="#fff" opacity=".9" /><path d="M126 48l5 5 9-10" fill="none" stroke="var(--b)" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
  wuerfel: (id) => (
    <>
      <defs><G id={id} /></defs>
      <g transform="rotate(-12 50 90)"><rect x="18" y="56" width="58" height="58" rx="13" fill="#8f5cff" {...stroke} />{[[34, 72], [60, 98], [47, 85]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="5.5" fill="#fff" />)}</g>
      <g transform="rotate(14 108 80)"><rect x="82" y="42" width="58" height="58" rx="13" fill={`url(#${id})`} {...stroke} />{[[98, 58], [124, 58], [98, 84], [124, 84]].map(([x, y]) => <circle key={x + y} cx={x} cy={y} r="5.5" fill="#fff" />)}</g>
    </>
  ),
  stell: (id) => (
    <>
      <defs><G id={id} /></defs>
      <g transform="rotate(-10 60 90)"><rect x="20" y="52" width="62" height="62" rx="14" fill={`url(#${id})`} {...stroke} />{[[38, 70], [64, 70], [51, 83], [38, 96], [64, 96]].map(([x, y]) => <circle key={x + y} cx={x} cy={y} r="5.5" fill="#fff" />)}</g>
      <circle cx="116" cy="82" r="30" fill="#1b0f1f" stroke="#fff" strokeOpacity=".7" strokeWidth="4" /><path d="M116 82V62M116 82l14 8" stroke="#fff" strokeWidth="4" strokeLinecap="round" /><rect x="108" y="44" width="16" height="7" rx="3" fill="#fff" opacity=".8" />
    </>
  ),
  wir: (id) => (
    <>
      <defs><G id={id} /></defs>
      <g transform="translate(58 78) scale(.95)"><path d={heart} fill={`url(#${id})`} {...stroke} /></g>
      <g transform="translate(104 70) scale(.7)"><path d={heart} fill="#fff" opacity=".9" /></g>
      <rect x="64" y="86" width="32" height="26" rx="6" fill="#1b0f1f" stroke="#fff" strokeOpacity=".6" strokeWidth="2" /><path d="M70 86v-7a10 10 0 0 1 20 0v7" fill="none" stroke="#fff" strokeOpacity=".7" strokeWidth="3" /><circle cx="80" cy="99" r="3.5" fill="#fff" />
    </>
  ),
  eigene: (id) => (
    <>
      <defs><G id={id} /></defs>
      <rect x="22" y="40" width="70" height="84" rx="11" fill="#fff" opacity=".93" /><path d="M36 64h42M36 80h42M36 96h26" stroke="#b9a7b3" strokeWidth="4" strokeLinecap="round" />
      <path d="M86 118l6-22 40-46a9 9 0 0 1 13 13l-46 40z" fill={`url(#${id})`} {...stroke} /><path d="M126 58l12 12" stroke="#fff" strokeOpacity=".6" strokeWidth="3" />
    </>
  ),
}

export default function TileArt({ name }) {
  const id = 'g-' + name
  return (
    <svg className="tile-art" viewBox="0 0 160 130" role="img" aria-hidden="true" preserveAspectRatio="xMidYMax meet">
      {ART[name]?.(id)}
    </svg>
  )
}
