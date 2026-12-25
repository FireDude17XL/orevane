type MarkProps = { className?: string; title?: string }

/** Jewel-cut O: two tapered halves whose negative space is a sharp V. */
export function Emblem({ className, title }: MarkProps) {
  return (
    <svg className={className} viewBox="0 0 60 100" fill="currentColor" role={title ? 'img' : undefined} aria-label={title} aria-hidden={title ? undefined : true}>
      <path d="M29.3 0 2 27v44l27.3 29V88.500L12 24.500l17.300 34z" />
      <path d="M30.700 0 58 27v44l-27.300 29V88.500L48 24.500l-17.300 34z" />
    </svg>
  )
}

/** Hand-drawn high-contrast capitals. Cap height is 100 units; hairlines are 2.6. */
export function Wordmark({ className, title }: MarkProps) {
  return (
    <svg className={className} viewBox="0 -7 848 116" fill="currentColor" role={title ? 'img' : undefined} aria-label={title} aria-hidden={title ? undefined : true}>
      {/* O */}
      <path fillRule="evenodd" d="M50-1.500C78-1.500 99 20 99 50s-21 51.500-49 51.500S1 80 1 50 22-1.500 50-1.500Zm0 2.600C29 1.100 18.500 22 18.500 50S29 98.900 50 98.900 81.500 78 81.500 50 71 1.100 50 1.100Z" />
      {/* R */}
      <path fillRule="evenodd" d="M139 0h45c23 0 36 9 36 26 0 14-9.500 23.500-26 25.700L226 97.400h9V100h-24.500L178 52.600h-12v44.800h13V100h-40v-2.600h11V2.600h-11Zm27 2.600V50h15c15 0 22-8 22-24S196 2.600 181 2.600Z" />
      {/* E */}
      <path d="M272 0h71v25h-2.200C339 10 333 2.600 318 2.600h-19v45.600h13c10 0 14-4 15-14h2.200v31H327c-1-10-5-14.400-15-14.400h-13v46.600h21c15 0 22-8 24.500-24h2.200V100H272v-2.600h11V2.600h-11Z" />
      {/* V: the sculpted letter, cut as two facets that meet below the baseline */}
      <path d="M376 0h41v2.600h-12.600l29.800 77.400-7.400 26L387 2.600h-11Z" />
      <path d="M446 0h33v2.600h-11.600L428.300 107l7.700-26.500L464.500 2.600H446Z" />
      {/* A */}
      <path fillRule="evenodd" d="M541-6 582 97.400h11V100h-41v-2.600h12.500l-13-33.400h-33.300l-12.700 33.400H518V100h-33v-2.600h17.500L541-6Zm-6 27.500L519.200 61.400h31.300Z" />
      {/* N */}
      <path d="M626 0h28l60 76V2.600h-12V0h27v2.600h-12.400V106L641 10.500v86.900h12.500V100H626v-2.600h12.400V7.200L634.800 2.600H626Z" />
      {/* E */}
      <path d="M772 0h71v25h-2.200C839 10 833 2.600 818 2.600h-19v45.600h13c10 0 14-4 15-14h2.200v31H827c-1-10-5-14.400-15-14.400h-13v46.600h21c15 0 22-8 24.500-24h2.200V100H772v-2.600h11V2.600h-11Z" />
    </svg>
  )
}
