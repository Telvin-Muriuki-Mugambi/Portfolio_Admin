import { useState } from 'react'
import '../styles/pages/experience.css'
import { AdminButton, PageHeading, SectionHeading, Field, TextField } from '../components/PageElements'

const startingRoles = [
  {
    period: '2023—Now',
    role: 'Staff Product Engineer',
    company: 'Northwind Labs',
    impact: 'Leading frontend architecture and design system tooling for an observability platform serving 18,000 engineers.',
  },
  {
    period: '2020—2023',
    role: 'Senior Software Engineer',
    company: 'Harbor Analytics',
    impact: 'Owned the core reporting workspace and query builder, cutting p95 dashboard load times from 2.4s to 480ms.',
  },
  {
    period: '2017—2020',
    role: 'Product Engineer',
    company: 'Fieldwork Studio',
    impact: 'Partnered with seed-stage founders to ship MVPs, customer portals, and accessible marketing sites.',
  },
]

const blankRole = { role: '', company: '', start: '', end: '', impact: '', current: false }

export default function Experience({ onNavigate }) {
  const [roles, setRoles] = useState(startingRoles)
  const [form, setForm] = useState(blankRole)
  const [notice, setNotice] = useState('')
  const [editingRole, setEditingRole] = useState(null)

  function updateField(event) {
    const { name, value, checked, type } = event.target
    setForm((current) => ({ ...current, [name]: type === 'checkbox' ? checked : value }))
  }

  function addRole(event) {
    event.preventDefault()
    const period = `${form.start}—${form.current ? 'Now' : form.end}`
    const updatedRole = { period, role: form.role, company: form.company, impact: form.impact }
    if (editingRole) {
      setRoles((current) => current.map((item) => item.company === editingRole ? updatedRole : item))
    } else {
      setRoles((current) => [updatedRole, ...current])
    }
    setForm(blankRole)
    setNotice(editingRole ? 'Experience entry updated.' : 'Experience entry added to your timeline.')
    setEditingRole(null)
  }

  function editRole(item) {
    const [start, end] = item.period.split('—')
    setEditingRole(item.company)
    setForm({
      role: item.role,
      company: item.company,
      start,
      end: end === 'Now' || end === 'Present' ? '' : end,
      impact: item.impact,
      current: end === 'Now',
    })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <div className="experience-page page-content">
      <PageHeading
        eyebrow="EXPERIENCE MANAGER"
        title="Professional Experience"
        description="Add, reorder, or refine the roles displayed in your public Home timeline."
        action={<AdminButton onClick={(event) => onNavigate(event, '/')}>Preview on Home ↗</AdminButton>}
      />

      <section className="panel experience-form-panel">
        <SectionHeading title={editingRole ? 'Edit Experience Entry' : 'Add Experience Entry'} detail={editingRole ? 'Update timeline item' : 'New timeline item'} />
        <form className="form-grid" onSubmit={addRole}>
          <Field label="Role / Title" name="role" value={form.role} onChange={updateField} required placeholder="e.g. Product Engineer" />
          <Field label="Company / Organization" name="company" value={form.company} onChange={updateField} required placeholder="e.g. Northwind Labs" />
          <Field label="Start Year" name="start" type="number" min="1900" max="2100" value={form.start} onChange={updateField} placeholder="2024" required />
          <Field label="End Year" name="end" type="number" min="1900" max="2100" value={form.end} onChange={updateField} placeholder="2026" disabled={form.current} required={!form.current} />
          <label className="checkbox-field">
            <input type="checkbox" name="current" checked={form.current} onChange={updateField} />
            <span>Current role (—Now)</span>
          </label>
          <TextField className="field-span" label="Impact Statement (1–2 lines)" name="impact" value={form.impact} onChange={updateField} required rows="3" placeholder="Describe the work and its impact..." />
          <div className="form-actions field-span">
            <AdminButton variant="primary" type="submit">{editingRole ? 'Update Timeline Entry' : 'Add to Timeline'}</AdminButton>
            <AdminButton type="button" onClick={() => { setForm(blankRole); setEditingRole(null); setNotice('') }}>Clear</AdminButton>
          </div>
        </form>
        {notice && <p className="inline-notice" role="status">{notice}</p>}
      </section>

      <section className="dashboard-section timeline-section">
        <SectionHeading title="Published timeline" detail={`${roles.length} roles`} />
        <div className="timeline-list">
          {roles.map((item, index) => (
            <article className="timeline-item" key={`${item.company}-${item.period}`}>
              <span className="timeline-marker" aria-hidden="true" />
              <div className="timeline-date">{item.period}</div>
              <div className="timeline-card">
                <div className="timeline-card-header">
                  <div>
                    <h3>{item.role} <span>· {item.company}</span></h3>
                    {index === 0 && item.period.endsWith('Now') && <span className="current-label">Current</span>}
                  </div>
                  <div className="row-actions">
                    <AdminButton onClick={() => editRole(item)}>Edit</AdminButton>
                    <AdminButton onClick={() => {
                      setRoles((current) => current.filter((role) => role !== item))
                      if (editingRole === item.company) {
                        setEditingRole(null)
                        setForm(blankRole)
                      }
                    }}>Remove</AdminButton>
                  </div>
                </div>
                <p>{item.impact}</p>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  )
}
