import { useState } from 'react'
import '../styles/pages/tech.css'
import { AdminButton, PageHeading, SectionHeading, Field } from '../components/PageElements'

const initialStack = {
  Frontend: ['TypeScript', 'React', 'Next.js', 'Tailwind CSS', 'HTML/CSS Accessibility'],
  Backend: ['Node.js', 'Go', 'PostgreSQL', 'SQLite', 'REST & GraphQL APIs'],
  Infrastructure: ['Docker', 'Fly.io', 'AWS', 'GitHub Actions', 'OpenTelemetry'],
  Workflow: ['Figma', 'Vitest', 'Playwright', 'Linear', 'Technical Writing'],
}

const categories = Object.keys(initialStack)

export default function TechStack({ onNavigate }) {
  const [stack, setStack] = useState(initialStack)
  const [technology, setTechnology] = useState('')
  const [category, setCategory] = useState('Frontend')
  const [showOnHome, setShowOnHome] = useState(true)
  const [notice, setNotice] = useState('')

  function addTechnology(event) {
    event.preventDefault()
    const name = technology.trim()
    if (!name) return
    setStack((current) => ({
      ...current,
      [category]: current[category].includes(name) ? current[category] : [...current[category], name],
    }))
    setTechnology('')
    setNotice(`${name} added to your tech stack.`)
  }

  function removeTechnology(group, name) {
    setStack((current) => ({ ...current, [group]: current[group].filter((item) => item !== name) }))
  }

  const count = Object.values(stack).reduce((total, items) => total + items.length, 0)

  return (
    <div className="tech-page page-content">
      <PageHeading
        eyebrow="STACK MANAGER"
        title="Tech Stack"
        description="Add new languages, frameworks, and tools to your public portfolio stack table."
        action={<AdminButton onClick={(event) => onNavigate(event, '/')}>View on Home ↗</AdminButton>}
      />

      <section className="panel tech-form-panel">
        <SectionHeading title="Add new technology" />
        <form className="tech-form" onSubmit={addTechnology}>
          <Field label="Technology or Tool" value={technology} onChange={(event) => setTechnology(event.target.value)} placeholder="e.g. TypeScript" required />
          <label className="field">
            <span>Category</span>
            <select value={category} onChange={(event) => setCategory(event.target.value)}>
              {categories.map((item) => <option key={item}>{item}</option>)}
            </select>
          </label>
          <label className="checkbox-field tech-featured">
            <input type="checkbox" checked={showOnHome} onChange={(event) => setShowOnHome(event.target.checked)} />
            <span>Appears on Home</span>
          </label>
          <div className="form-actions">
            <AdminButton variant="primary" type="submit">＋ Add to Stack</AdminButton>
            <AdminButton type="button" onClick={() => { setTechnology(''); setNotice('') }}>Clear</AdminButton>
          </div>
        </form>
        {notice && <p className="inline-notice" role="status">{notice}</p>}
      </section>

      <section className="dashboard-section stack-section">
        <SectionHeading title="Current tech stack" detail={`${count} technologies`} />
        <div className="stack-categories">
          {categories.map((group) => (
            <section className="stack-category" key={group}>
              <h3>{group}</h3>
              <div className="stack-chips">
                {stack[group].map((item) => (
                  <span className="stack-chip" key={item}>
                    {item}
                    <button type="button" aria-label={`Remove ${item}`} onClick={() => removeTechnology(group, item)}>×</button>
                  </span>
                ))}
                {!stack[group].length && <span className="empty-note">No technologies in this category.</span>}
              </div>
            </section>
          ))}
        </div>
      </section>
    </div>
  )
}
