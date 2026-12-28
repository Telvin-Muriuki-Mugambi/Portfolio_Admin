import { useCallback, useEffect, useState } from 'react'
import '../styles/pages/experience.css'
import { AdminButton, PageHeading, SectionHeading, Field, TextField } from '../components/PageElements'
import { createResource, deleteResource, listResource, updateResource } from '../api/admin'

const blankRole = { role: '', company: '', start: '', end: '', impact: '', current: false }

export default function Experience({ onNavigate }) {
  const [roles, setRoles] = useState([])
  const [form, setForm] = useState(blankRole)
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const [editingRole, setEditingRole] = useState(null)

  const loadRoles = useCallback(async () => {
    try {
      setRoles(await listResource('experiences'))
      setError('')
    } catch (requestError) {
      setError(requestError.message || 'Unable to load experience entries.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    let active = true
    listResource('experiences')
      .then((items) => {
        if (active) {
          setRoles(items)
          setError('')
        }
      })
      .catch((requestError) => {
        if (active) setError(requestError.message || 'Unable to load experience entries.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => { active = false }
  }, [])

  function updateField(event) {
    const { name, value, checked, type } = event.target
    setForm((current) => ({ ...current, [name]: type === 'checkbox' ? checked : value }))
  }

  async function addRole(event) {
    event.preventDefault()
    setError('')
    const values = {
      role_title: form.role,
      organization: form.company,
      start_year: Number(form.start),
      end_year: form.current ? null : Number(form.end),
      impact_statement: form.impact,
    }
    try {
      if (editingRole) {
        await updateResource('experiences', editingRole, values)
      } else {
        await createResource('experiences', values)
      }
      await loadRoles()
      setForm(blankRole)
      setNotice(editingRole ? 'Experience entry updated.' : 'Experience entry added to your timeline.')
      setEditingRole(null)
    } catch (requestError) {
      setError(requestError.message || 'Unable to save the experience entry.')
    }
  }

  function editRole(item) {
    setEditingRole(item.id)
    setForm({
      role: item.role_title,
      company: item.organization,
      start: item.start_year,
      end: item.end_year ?? '',
      impact: item.impact_statement,
      current: item.end_year == null,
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
        {error && <p className="inline-notice" role="alert">{error}</p>}
      </section>

      <section className="dashboard-section timeline-section">
        <SectionHeading title="Published timeline" detail={`${roles.length} roles`} />
        {loading && <p role="status">Loading experience entries…</p>}
        <div className="timeline-list">
          {roles.map((item) => (
            <article className="timeline-item" key={item.id}>
              <span className="timeline-marker" aria-hidden="true" />
              <div className="timeline-date">{item.start_year}—{item.end_year == null ? 'Now' : item.end_year}</div>
              <div className="timeline-card">
                <div className="timeline-card-header">
                  <div>
                    <h3>{item.role_title} <span>· {item.organization}</span></h3>
                    {item.end_year == null && <span className="current-label">Current</span>}
                  </div>
                  <div className="row-actions">
                    <AdminButton onClick={() => editRole(item)}>Edit</AdminButton>
                    <AdminButton onClick={async () => {
                      setError('')
                      try {
                        await deleteResource('experiences', item.id)
                        setRoles((current) => current.filter((role) => role.id !== item.id))
                        if (editingRole === item.id) {
                          setEditingRole(null)
                          setForm(blankRole)
                        }
                      } catch (requestError) {
                        setError(requestError.message || 'Unable to remove the experience entry.')
                      }
                    }}>Remove</AdminButton>
                  </div>
                </div>
                <p>{item.impact_statement}</p>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  )
}
