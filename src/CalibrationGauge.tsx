type Props = { requested: boolean; value: number | null; busy: boolean }

const ticks = Array.from({ length: 20 }, (_, index) => index + 1)

/** Inspector readout for the resolution signal: a 20-step calibration scale. */
export function CalibrationGauge({ requested, value, busy }: Props) {
  const state = requested ? 'requested' : value ? 'settled' : 'idle'
  const caption = requested ? 'Calibration requested' : busy && value ? 'Applying signal' : value ? 'Last signal' : 'No signal yet'
  return (
    <div className={`gauge gauge--${state}`} role="group" aria-label="Calibration signal">
      <div className="gauge-readout">
        <output aria-live="polite">{requested ? '--' : value ? String(value).padStart(2, '0') : '··'}</output>
        <span>{caption}</span>
      </div>
      <div className="gauge-scale" aria-hidden="true">
        {ticks.map((tick) => <i key={tick} className={value && !requested && tick <= value ? 'on' : ''} style={{ animationDelay: `${tick * 45}ms` }} />)}
      </div>
      <div className="gauge-axis" aria-hidden="true"><span>1</span><span>10</span><span>20</span></div>
    </div>
  )
}
