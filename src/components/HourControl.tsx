import { clock, phaseName, phaseOf, setHour, useHour } from '../lib/hour'

export function HourControl({ label = 'Set the hour', className = '' }: { label?: string; className?: string }) {
  const minute = useHour()
  const phase = phaseName[phaseOf(minute)]
  return (
    <div className={`hour ${className}`}>
      <label className="hour-label">
        <span>{label}</span>
        <input
          type="range" min={0} max={60} step={1}
          value={Math.round(minute)}
          aria-valuetext={`${clock(minute)}, ${phase}`}
          style={{ '--at': minute / 60 } as React.CSSProperties}
          onChange={(e) => setHour(Number(e.target.value))}
        />
      </label>
      <p className="hour-read" aria-hidden="true">
        <span className="hour-clock">{clock(minute)}</span>
        <span>{phase}</span>
      </p>
    </div>
  )
}
