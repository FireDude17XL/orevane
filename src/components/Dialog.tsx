import { useEffect, useRef, type ReactNode } from 'react'

type Props = { open: boolean; onClose: () => void; label: string; className?: string; children: ReactNode }

/** Native modal dialog: focus trap, Escape and focus return come from the platform. */
export function Dialog({ open, onClose, label, className = '', children }: Props) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const d = ref.current
    if (!d) return
    if (open && !d.open) d.showModal()
    if (!open && d.open) d.close()
    document.documentElement.classList.toggle('is-locked', !!document.querySelector('dialog[open]'))
  }, [open])
  return (
    <dialog ref={ref} className={`drawer ${className}`} aria-label={label} onClose={onClose}
      onClick={(e) => { if (e.target === e.currentTarget) onClose() }}>
      <div className="drawer-body">{children}</div>
    </dialog>
  )
}
