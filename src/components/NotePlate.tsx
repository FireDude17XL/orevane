import type { ReactNode } from 'react'

const P = Math.PI * 2
const polar = (r: number, a: number) => `${(50 + r * Math.cos(a)).toFixed(1)} ${(50 + r * Math.sin(a)).toFixed(1)}`
const range = (n: number) => Array.from({ length: n }, (_, i) => i)
const ring = (r: number, wobble: number, seed: number) =>
  `M${range(48).map((i) => { const a = (i / 48) * P; return polar(r + wobble * (Math.sin(a * 3 + seed) + 0.5 * Math.sin(a * 5 + seed * 2)), a) }).join('L')}Z`

/** One drawing per scent note, in the same hairline as the hour control. */
const drawings: Record<string, ReactNode> = {
  Bergamot: <>
    <circle cx="50" cy="50" r="34" /><circle cx="50" cy="50" r="30" />
    {range(9).map((i) => { const a = (i / 9) * P, b = ((i + 1) / 9) * P, m = (a + b) / 2; return <path key={i} d={`M${polar(5, m)}L${polar(26, a + 0.07)}Q${polar(30, m)} ${polar(26, b - 0.07)}Z`} /> })}
  </>,
  'Sea salt': <>{range(6).map((i) => { const r = 34 - i * 5.6; return <path key={i} d={`M${50 - r} ${50 - r + i * 1.6}H${50 + r}V${50 + r}H${50 - r}Z`} /> })}<path d="m16 16 28 34M84 16 56 50M16 84l28-30M84 84 56 54" /></>,
  Cedar: <>{range(7).map((i) => <path key={i} d={ring(4 + i * 5.2, 0.35 + i * 0.28, 1.3)} />)}<path d="M50 50 82 62" /></>,
  Juniper: <>
    {[[50, 58, 13], [32, 46, 10], [68, 44, 11], [50, 32, 9]].map(([x, y, r]) => <g key={`${x}${y}`}><circle cx={x} cy={y} r={r} /><path d={`M${x - 3} ${y}l3-3 3 3M${x} ${y - 3}v6`} /></g>)}
    {range(7).map((i) => <path key={i} d={`M50 86 ${22 + i * 9.4} ${76 - Math.abs(i - 3) * 3}`} />)}
  </>,
  Mint: <><path d="M50 14c25 16 25 48 0 72-25-24-25-56 0-72ZM50 14v72" />{range(6).map((i) => <path key={i} d={`M50 ${76 - i * 9}q${11 - i * 0.7}-3 ${17 - Math.abs(i - 2) * 2.4}-${11 - i * 0.4}M50 ${76 - i * 9}q-${11 - i * 0.7}-3-${17 - Math.abs(i - 2) * 2.4}-${11 - i * 0.4}`} />)}</>,
  'White musk': <>{range(6).map((i) => <circle key={i} cx="50" cy="50" r={6 + i * 5.6} strokeDasharray={`${0.4 + (5 - i) * 0.9} ${2.2 + i * 0.7}`} strokeLinecap="round" strokeWidth={1.5 - i * 0.12} />)}</>,
  'Black amber': <><path d="M50 14 78 32l6 30-24 24H36L16 58l8-30ZM50 14 46 42 24 28M46 42l32-10M46 42l14 16 24 4M60 58v28M60 58 36 86M46 42 36 86M46 42 16 58" /></>,
  Vetiver: <>{range(9).map((i) => { const x = 50 + (i - 4) * 2.2, e = 50 + (i - 4) * 8.6; return <path key={i} d={`M${x} 14C${x + (i - 4)} 40 ${e + (i % 2 ? 6 : -6)} 56 ${e} ${86 - Math.abs(i - 4) * 4}M${(x + e) / 2} 52q${i < 4 ? -7 : 7} 6 ${i < 4 ? -9 : 9} 16`} /> })}</>,
  Leather: <>{range(6).flatMap((r) => range(6).map((c) => {
    const x = 17 + c * 12 + (r % 2) * 6, y = 20 + r * 11.4
    const points = range(6).map((k) => { const a = (k / 6) * P + P / 12; const d = 5.6 + Math.sin(r * 5 + c * 3 + k * 2) * 0.7; return `${(x + d * Math.cos(a)).toFixed(1)},${(y + d * Math.sin(a)).toFixed(1)}` })
    return x > 84 ? null : <polygon key={`${r}${c}`} points={points.join(' ')} />
  }))}</>,
}

export function NotePlate({ note }: { note: string }) {
  return <svg className="note-plate" viewBox="8 8 84 84" fill="none" stroke="currentColor" strokeWidth=".8" strokeLinejoin="round" aria-hidden="true">{drawings[note]}</svg>
}
