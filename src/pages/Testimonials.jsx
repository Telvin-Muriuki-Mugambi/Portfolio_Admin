import { useCallback, useEffect, useState } from 'react'
import '../styles/pages/testimonials.css'
import { AdminButton, Badge, PageHeading, SectionHeading, Field, TextField } from '../components/PageElements'
import { createResource, deleteResource, listResource, updateResource } from '../api/admin'

const blankTestimonial = {
  author_name: '',
  author_role: '',
  organization: '',
  quote: '',
  project_id: '',
  display_order: '0',
  is_visible: true,
}

export default function Testimonials() {
  const [testimonials, setTestimonials] = useState([])
  const [projects, setProjects] = useState([])
  const [form, setForm] = useState(blankTestimonial)
  const [editing, setEditing] = useState(null)
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')
  const [projectsError, setProjectsError] = useState('')
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)

  const loadTestimonials = useCallback(async () => {
    try {
      setTestimonials(await listResource('testimonials'))
    } catch (requestError) {
      setError(requestError.message || 'Unable to load testimonials.')
    }
  }, [])

  useEffect(() => {
    let active = true
    listResource('testimonials')
      .then((items) => {
        if (active) setTestimonials(items)
      })
      .catch((requestError) => {
        if (active) setError(requestError.message || 'Unable to load testimonials.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    listResource('projects')
      .then((items) => {
        if (active) setProjects(items)
      })
      .catch((requestError) => {
        if (active) setProjectsError(requestError.message || 'Unable to load projects.')
      })
    return () => { active = false }
  }, [])

  // Keeps the current link selectable even when its project is not in the loaded list.
  const projectOptions = editing?.project && !projects.some((project) => project.id === editing.project.id)
    ? [editing.project, ...projects]
    : projects

  function updateField(event) {
    const { name, value, checked, type } = event.target
    setForm((current) => ({ ...current, [name]: type === 'checkbox' ? checked : value }))
  }

  function resetForm() {
    setForm(blankTestimonial)
    setEditing(null)
  }

  async function saveTestimonial(event) {
    event.preventDefault()
    setError('')
    setNotice('')
    setSubmitting(true)
    const values = {
      author_name: form.author_name.trim(),
      author_role: form.author_role.trim() || null,
      organization: form.organization.trim() || null,
      quote: form.quote.trim(),
      project_id: form.project_id || null,
      display_order: Number(form.display_order),
      is_visible: form.is_visible,
    }
    try {
      if (editing) {
        await updateResource('testimonials', editing.id, values)
      } else {
        await createResource('testimonials', values)
      }
      setNotice(editing ? 'Testimonial updated.' : 'Testimonial added.')
      resetForm()
      await loadTestimonials()
    } catch (requestError) {
      setError(requestError.message || 'Unable to save the testimonial.')
    } finally {
      setSubmitting(false)
    }
  }

  function editTestimonial(item) {
    setEditing(item)
    setNotice('')
    setError('')
    setForm({
      author_name: item.author_name,
      author_role: item.author_role ?? '',
      organization: item.organization ?? '',
      quote: item.quote,
      project_id: item.project_id ?? '',
      display_order: String(item.display_order),
      is_visible: item.is_visible,
    })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  async function removeTestimonial(item) {
    if (!window.confirm(`Remove the testimonial from ${item.author_name}? This cannot be undone.`)) return
    setError('')
    setNotice('')
    try {
      await deleteResource('testimonials', item.id)
      setTestimonials((current) => current.filter((testimonial) => testimonial.id !== item.id))
      if (editing?.id === item.id) resetForm()
      setNotice('Testimonial removed.')
    } catch (requestError) {
      setError(requestError.message || 'Unable to remove the testimonial.')
    }
  }

  return (
    <div className="testimonials-page page-content">
      <PageHeading
        eyebrow="SOCIAL PROOF"
        title="Testimonials"
        description="Add client and colleague quotes, choose which are public, and link them to projects."
      />

      <section className="panel">
        <SectionHeading title={editing ? 'Edit Testimonial' : 'Add Testimonial'} />
        <form className="form-grid" onSubmit={saveTestimonial}>
          <Field label="Author Name" name="author_name" value={form.author_name} onChange={updateField} pattern=".*\S.*" title="Enter the author's name" required placeholder="e.g. Jane Wanjiru" />
          <Field label="Author Role (optional)" name="author_role" value={form.author_role} onChange={updateField} placeholder="e.g. Engineering Director" />
          <Field label="Organization (optional)" name="organization" value={form.organization} onChange={updateField} placeholder="e.g. Northwind Labs" />
          <Field label="Display Order (lowest first)" name="display_order" type="number" min="0" step="1" value={form.display_order} onChange={updateField} required />
          <TextField className="field-span" label="Quote" name="quote" value={form.quote} onChange={updateField} required rows="4" placeholder="What did they say about your work?" />
          <label className="field field-span">
            <span>Linked Project (optional)</span>
            <select name="project_id" value={form.project_id} onChange={updateField}>
              <option value="">No linked project</option>
              {projectOptions.map((project) => (
                <option key={project.id} value={project.id}>{project.title}</option>
              ))}
            </select>
          </label>
          <label className="checkbox-field field-span">
            <input type="checkbox" name="is_visible" checked={form.is_visible} onChange={updateField} />
            <span>Visible on the public site</span>
          </label>
          <div className="form-actions field-span">
            <AdminButton variant="primary" type="submit" disabled={submitting}>
              {submitting ? 'Saving…' : editing ? 'Update Testimonial' : 'Add Testimonial'}
            </AdminButton>
            <AdminButton type="button" disabled={submitting} onClick={() => { resetForm(); setNotice(''); setError('') }}>
              {editing ? 'Cancel' : 'Clear'}
            </AdminButton>
          </div>
        </form>
        {projectsError && <p className="inline-notice" role="alert">Projects could not be loaded: {projectsError}</p>}
        {notice && <p className="inline-notice" role="status">{notice}</p>}
        {error && <p className="inline-notice" role="alert">{error}</p>}
      </section>

      <section className="dashboard-section">
        <SectionHeading title="All testimonials" detail={`${testimonials.length} testimonials`} />
        {loading && <p role="status">Loading testimonials…</p>}
        <div className="testimonial-list">
          {testimonials.map((item) => (
            <article className="panel testimonial-card" key={item.id}>
              <div className="testimonial-card-header">
                <div>
                  <h3>{item.author_name}</h3>
                  <p>{[item.author_role, item.organization].filter(Boolean).join(' · ')}</p>
                </div>
                <div className="row-actions">
                  <AdminButton disabled={submitting} aria-label={`Edit testimonial from ${item.author_name}`} onClick={() => editTestimonial(item)}>Edit</AdminButton>
                  <AdminButton disabled={submitting} aria-label={`Remove testimonial from ${item.author_name}`} onClick={() => removeTestimonial(item)}>Remove</AdminButton>
                </div>
              </div>
              <blockquote>{item.quote}</blockquote>
              <div className="testimonial-meta">
                <Badge tone={item.is_visible ? 'green' : 'gold'}>{item.is_visible ? 'Visible' : 'Hidden'}</Badge>
                <Badge>Order {item.display_order}</Badge>
                {item.project && <Badge tone="blue">{item.project.title}</Badge>}
              </div>
            </article>
          ))}
        </div>
        {!loading && !error && !testimonials.length && <p>No testimonials have been added yet.</p>}
      </section>
    </div>
  )
}
