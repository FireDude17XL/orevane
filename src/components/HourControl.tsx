import { clock, phaseName, phaseOf, setHour, useHour } from '../lib/hour'

const stops = [{ minute: 0, name: 'Last light' }, { minute: 40, name: 'Blue hour' }, { minute: 60, name: 'After dark' }]

export function HourControl({ className = '' }: { className?: string }) {
  const minute = useHour()
  const nearest = stops.reduce((a, b) => (Math.abs(b.minute - minute) < Math.abs(a.minute - minute) ? b : a))
  return (
    <div className={`hour ${className}`}>
      <label className="hour-label">
        <span className="hour-top"><span>Set the hour</span><span className="hour-clock" aria-hidden="true">{clock(minute)}</span></span>
        <input
          type="range" min={0} max={60} step={1}
          value={Math.round(minute)}
          aria-label="Set the hour"
          aria-valuetext={`${clock(minute)}, ${phaseName[phaseOf(minute)]}`}
          style={{ '--at': minute / 60 } as React.CSSProperties}
          onChange={(e) => setHour(Number(e.target.value))}
        />
      </label>
      <div className="hour-stops" role="group" aria-label="Jump to">
        {stops.map((s) => (
          <button key={s.name} aria-pressed={s === nearest} style={{ '--stop': s.minute / 60 } as React.CSSProperties} onClick={() => setHour(s.minute)}>{s.name}</button>
        ))}
      </div>
    </div>
  )
}
