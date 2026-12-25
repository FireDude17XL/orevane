import { shot, shotUrl, type ShotId } from '../data/images'

type Props = { id: ShotId; alt: string; sizes: string; eager?: boolean; className?: string }

export function Picture({ id, alt, sizes, eager, className }: Props) {
  const s = shot(id)
  return (
    <img
      className={className}
      src={shotUrl(id, s.widths[1])}
      srcSet={s.widths.map((w) => `${shotUrl(id, w)} ${w}w`).join(', ')}
      sizes={sizes}
      width={s.width}
      height={s.height}
      alt={alt}
      loading={eager ? 'eager' : 'lazy'}
      fetchPriority={eager ? 'high' : undefined}
      decoding="async"
    />
  )
}
