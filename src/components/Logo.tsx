type MarkProps = { className?: string; title?: string }

const a11y = (title?: string) => (title ? { role: 'img', 'aria-label': title } : { 'aria-hidden': true as const })

/** The house monogram: a V drawn inside an O, redrawn as vectors from the brand reference. */
export function Emblem({ className, title }: MarkProps) {
  return (
    <svg className={className} viewBox="0 0 338 338" fill="currentColor" {...a11y(title)}>
      <path fillRule="evenodd" d="M169 0a169 169 0 1 1 0 338 169 169 0 0 1 0-338Zm0 5.500C96 5.500 37 78 37 169s59 163.500 132 163.500S301 260 301 169 242 5.500 169 5.500Z" />
      <path d="M57 83.500C96 93 116 138 169.500 252 223 138 243 93 282 83.500l3 5C262 96 246 128 231 171.500L174.500 326q-5 8-10 0L108 171.500C93 128 77 96 54 88.500Z" />
    </svg>
  )
}

const E_PATH = 'M372 2h94l1 27h-2.200C462 14 452 5 434 5h-28v57.500h22c12 0 18-5.500 19-16.500h2v38.500h-2c-1-12-7-19-19-19h-22V133h30c22 0 34-12 41-33h2.200l-7.200 36H372v-2c10 0 14-4 14-16V20c0-12-4-16-14-16Z'

export function Wordmark({ className, title }: MarkProps) {
  return (
    <svg className={className} viewBox="0 -1 1140 141" fill="currentColor" {...a11y(title)}>
      <path fillRule="evenodd" d="M73.500 0c41 0 73.500 30 73.500 69s-32.500 69-73.500 69S0 108 0 69 32.500 0 73.500 0Zm0 2.600C44 2.600 22 31 22 69s22 66.400 51.500 66.400S125 107 125 69 103 2.600 73.500 2.600Z" />
      <path fillRule="evenodd" d="M200 2h62c30 0 44 14 44 34 0 19-12 30-35 33l42 52c8 10 13 13 19 13v2h-33l-47-64.500h-18V118c0 12 5 16 15 16v2h-49v-2c10 0 14-4 14-16V20c0-12-4-16-14-16Zm34 3v63.500h16c23 0 34-11.500 34-32.500S273 5 254 5Z" />
      <path d={E_PATH} />
      <path d="M517 2h49v2c-10 0-14 4-10 14l40.500 92L636 18c4-10 0-14-14-14V2h35v2c-9 0-14 5-18 14l-51 119h-3L534 20c-5-11-9-16-17-16Z" />
      <path fillRule="evenodd" d="m737 0 54 118c5 11 9 16 15 16v2h-49v-2c11 0 15-4 11-14l-13.500-31.500H702.500L689 120c-4 10 0 14 13 14v2h-38v-2c10 0 15-5 20-15L735 0Zm-9 27-24.500 58.500H753Z" />
      <path d="M845 2h29l86.500 104V18c0-10-4-14-15.500-14V2h36v2c-12 0-17 4-17 14v119h-2L865 20.500V118c0 12 4 16 15 16v2h-35v-2c12 0 16.500-4 16.500-16V17C857 9 852 4 845 4Z" />
      <path d={E_PATH} transform="translate(659)" />
    </svg>
  )
}
