import { Fragment, useEffect, useRef, useState } from 'react'

const V = {
  agent: {
    flow: ['Planner', 'Executor', 'Critic', 'Synthesizer'],
    points: ['Turns any CSV into cleaned data, charts and a written summary', 'You approve the plan before any code runs', 'Code runs isolated, with timeouts and a cost cap', '38 automated tests across 3 datasets'],
    tags: ['Python', 'pandas', 'Streamlit', 'MCP'],
  },
  crm: {
    flow: ['Ad form', 'Webhook', 'Supabase', 'WhatsApp bot'],
    points: ['Saves every lead from 5 ad accounts the moment a form is submitted', 'Gemini bot stops on a reply, on STOP, or after 3 ignored messages', 'Unanswered questions go to staff', 'Daily emailed report of new leads'],
    tags: ['Next.js', 'Supabase', 'WhatsApp Cloud API', 'Meta Graph API'],
  },
  epoch: {
    flow: ['Talking-head video', 'Key lines', 'Licensed B-roll'],
    points: ['Finds licensed B-roll for the key lines of a talking-head video', '5th of 20 teams at EPOCH 1.0 Hackathon'],
    tags: ['Python', 'FastAPI', 'Gemini'],
  },
}
const TABS = [['agent', 'Agent'], ['crm', 'CRM'], ['epoch', 'Epoch']]

/* The "Selected work" card: Agent / CRM / Epoch switch with a short fade between them. */
export default function ProjectSwitch() {
  const [shown, setShown] = useState('agent')
  const [active, setActive] = useState('agent')
  const [fading, setFading] = useState(false)
  const timer = useRef(0)
  useEffect(() => () => clearTimeout(timer.current), [])
  const pick = (k) => {
    setActive(k); setFading(true)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => { setShown(k); setFading(false) }, 140)
  }
  const v = V[shown]
  return (
    <div className="card" data-i="4">
      <h3>Selected work <span className="seg" role="group" aria-label="Project">
        {TABS.map(([k, label]) => (
          <button key={k} type="button" aria-pressed={active === k} onClick={() => pick(k)}>{label}</button>
        ))}
      </span></h3>
      <div className="proj" id="view" style={{ opacity: fading ? 0 : 1 }}>
        <div className="flow">
          {v.flow.map((s, i) => (<Fragment key={s}>{i > 0 && <i>→</i>}<span>{s}</span></Fragment>))}
        </div>
        <ul>{v.points.map((t) => <li key={t}>{t}</li>)}</ul>
        <div className="tags">{v.tags.map((t) => <span key={t} className="chip">{t}</span>)}</div>
      </div>
    </div>
  )
}
