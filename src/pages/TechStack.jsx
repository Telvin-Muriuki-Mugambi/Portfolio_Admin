import { useEffect, useState } from 'react'
import '../styles/pages/tech.css'
import { AdminButton, PageHeading, SectionHeading, Field } from '../components/PageElements'
import { createResource, deleteResource, listResource } from '../api/admin'

const categories = ['Frontend', 'Backend', 'Infrastructure', 'Workflow']

export default function TechStack({ onNavigate }) {
  const [stack, setStack] = useState(Object.fromEntries(categories.map((item) => [item, []])))
  const [technology, setTechnology] = useState('')
  const [category, setCategory] = useState('Frontend')
  const [showOnHome, setShowOnHome] = useState(true)
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    listResource('tech-stack')
      .then((grouped) => {
        if (active) {
          setStack(Object.fromEntries(categories.map((group) => [group, grouped[group] || []])))
          setError('')
        }
      })
      .catch((requestError) => {
        if (active) setError(requestError.message || 'Unable to load the tech stack.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => { active = false }
  }, [])

  async function addTechnology(event) {
    event.preventDefault()
    const name = technology.trim()
    if (!name) return
    setError('')
    try {
      const created = await createResource('tech-stack', { name, category, appear: showOnHome })
      setStack((current) => ({ ...current, [category]: [...current[category], created] }))
      setTechnology('')
      setNotice(`${name} added to your tech stack.`)
    } catch (requestError) {
      setError(requestError.message || 'Unable to add this technology.')
    }
  }

  async function removeTechnology(group, item) {
    setError('')
    try {
      await deleteResource('tech-stack', item.id)
      setStack((current) => ({ ...current, [group]: current[group].filter((technologyItem) => technologyItem.id !== item.id) }))
    } catch (requestError) {
      setError(requestError.message || `Unable to remove ${item.name}.`)
    }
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
        {error && <p className="inline-notice" role="alert">{error}</p>}
      </section>

      <section className="dashboard-section stack-section">
        <SectionHeading title="Current tech stack" detail={`${count} technologies`} />
        {loading && <p role="status">Loading technologies…</p>}
        <div className="stack-categories">
          {categories.map((group) => (
            <section className="stack-category" key={group}>
              <h3>{group}</h3>
              <div className="stack-chips">
                {stack[group].map((item) => (
                  <span className="stack-chip" key={item.id}>
                    {item.name}
                    <button type="button" aria-label={`Remove ${item.name}`} onClick={() => removeTechnology(group, item)}>×</button>
                  </span>
                ))}
                {!loading && !stack[group].length && <span className="empty-note">No technologies in this category.</span>}
              </div>
            </section>
          ))}
        </div>
      </section>
    </div>
  )
}
