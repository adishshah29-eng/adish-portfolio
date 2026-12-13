import { Fragment } from 'react'

/* Timeline axis, dates from the resume. [label, start, end, row, isNow, labelOutside] */
const Y0 = 2024, Y1 = 2029
const pc = (y) => (y - Y0) / (Y1 - Y0) * 100
const BARS = [
  ['B.Tech, AI and ML', 2024.0, 2028.45, 0, false, false],
  ['Resunova', 2026.42, 2026.67, 1, false, true],
  ['Parmar Properties', 2026.42, 2026.95, 2, true, true],
]
const YEARS = Array.from({ length: Y1 - Y0 }, (_, i) => Y0 + i)

export default function Timeline() {
  return (
    <div className="axis" id="axis">
      {YEARS.map((y) => (
        <Fragment key={y}>
          <i className="grid" style={{ left: pc(y) + '%' }} />
          <span className="y" style={{ left: pc(y) + '%' }}>{y}</span>
        </Fragment>
      ))}
      {BARS.map(([label, start, end, row, now, outside]) => {
        const top = row * 30 + 4
        return (
          <Fragment key={label}>
            <span className={'bar' + (now ? ' now' : '')} style={{ left: pc(start) + '%', width: (pc(end) - pc(start)) + '%', top }}>{outside ? '' : label}</span>
            {outside && <span className="lbl" style={{ left: pc(end) + '%', top }}>{label}</span>}
          </Fragment>
        )
      })}
    </div>
  )
}
