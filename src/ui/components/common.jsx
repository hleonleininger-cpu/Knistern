import { useId } from 'react'

export function Switch({ checked, onChange, label, hint }) {
  const id = useId()
  return (
    <label className="row switch-row" htmlFor={id}>
      <span className="row-text">
        <span className="row-title">{label}</span>
        {hint && <span className="row-hint">{hint}</span>}
      </span>
      <input id={id} type="checkbox" role="switch" className="switch" checked={checked} onChange={(e) => onChange(e.target.checked)} />
    </label>
  )
}

export function Segmented({ options, value, onChange, label }) {
  return (
    <div className="segmented" role="tablist" aria-label={label}>
      {options.map((o) => (
        <button key={o.id} role="tab" aria-selected={value === o.id} className={value === o.id ? 'on' : ''} onClick={() => onChange(o.id)}>
          {o.label}
        </button>
      ))}
    </div>
  )
}

export function Section({ title, children, hint }) {
  return (
    <section className="section">
      {title && <h3 className="section-title">{title}</h3>}
      {hint && <p className="muted small">{hint}</p>}
      {children}
    </section>
  )
}

export function Chip({ on, onClick, children, ...rest }) {
  return (
    <button className={'chip' + (on ? ' on' : '')} aria-pressed={on} onClick={onClick} {...rest}>
      {children}
    </button>
  )
}
