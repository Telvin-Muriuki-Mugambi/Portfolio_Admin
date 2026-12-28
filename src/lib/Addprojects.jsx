import { useEffect, useRef, useState } from 'react'
import '../styles/lib/addprojects.css'
import { AdminButton, Badge, PageHeading, SectionHeading, Field, TextField } from '../components/PageElements'
import { createResource, listResource, publishResource, updateResource } from '../api/admin'
import { isCompleteNarrative, isSameNarrative, narrativeFromForm, narrativeFromProject, narrativeToContent } from '../utils/narrative'
import { withCurrent } from '../utils/options'

const projectTypes = ['Client Project', 'Personal Project', 'Work Project', 'Pro Bono Project']
const categories = ['Web Apps', 'Systems', 'Tools']

// Creates a project, or edits the one passed as `project`.
export default function Addprojects({ project, onBack, onSaved }) {
  const savedNarrative = narrativeFromProject(project)
  const [featured, setFeatured] = useState(project ? project.is_featured : true)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [createdProjectId, setCreatedProjectId] = useState('')
  const [testimonials, setTestimonials] = useState([])
  const [testimonialsLoading, setTestimonialsLoading] = useState(true)
  const [testimonialsError, setTestimonialsError] = useState('')
  const formRef = useRef(null)

  useEffect(() => {
    let active = true
    listResource('testimonials')
      .then((items) => {
        if (active) setTestimonials(items)
      })
      .catch((requestError) => {
        if (active) setTestimonialsError(requestError.message || 'Unable to load testimonials.')
      })
      .finally(() => {
        if (active) setTestimonialsLoading(false)
      })
    return () => { active = false }
  }, [])

  async function submitProject(event, status) {
    event.preventDefault()
    if (!formRef.current.reportValidity()) return
    const fields = new FormData(formRef.current)
    const text = (name) => fields.get(name)?.toString().trim() || ''
    setError('')
    setSubmitting(true)
    try {
      const timeline = text('timeline') || text('year')
      if (!timeline) throw new Error(project ? 'Add a timeline.' : 'Add a timeline or a year.')
      const narrative = narrativeFromForm(fields)
      const isCaseStudy = isCompleteNarrative(narrative)
      if (project?.case_study && !isCaseStudy) throw new Error('A saved case study needs all four sections.')

      const values = {
        title: text('title'),
        slug: text('slug'),
        summary: text('summary'),
        timeline,
        project_type: fields.get('project_type'),
        category: fields.get('category'),
        live_url: text('live_url') || null,
        repo_url: text('repo_url') || null,
        is_featured: featured,
      }
      // The API only accepts a case study with all four sections; a partial one is kept as Markdown content.
      if (!project || !isSameNarrative(narrative, savedNarrative)) {
        if (isCaseStudy) values.narrative = narrative
        if (!project?.case_study) values.content = isCaseStudy ? null : narrativeToContent(narrative) || null
      }

      let projectId = project?.id || createdProjectId
      if (project) {
        await updateResource('projects', projectId, { ...values, status })
      } else if (projectId) {
        await updateResource('projects', projectId, values)
      } else {
        const created = await createResource('projects', { ...values, status: 'draft' })
        if (!created?.id) throw new Error('The API did not return the created project ID.')
        projectId = created.id
        setCreatedProjectId(projectId)
      }

      // The link lives on the testimonial, so it can only be saved once the project exists.
      const selectedIds = fields.getAll('testimonial_ids')
      const linkChanges = testimonials.filter((item) => selectedIds.includes(item.id) !== (item.project_id === projectId))
      try {
        await Promise.all(linkChanges.map((item) => updateResource('testimonials', item.id, {
          project_id: selectedIds.includes(item.id) ? projectId : null,
        })))
      } catch (linkError) {
        throw new Error(`The project was saved${project ? '' : ' as a draft'}, but updating its testimonials failed: ${linkError.message}`, { cause: linkError })
      }

      if (!project && status === 'published') await publishResource('projects', projectId)
      if (project) {
        onSaved(status === project.status ? 'Project updated.' : status === 'published' ? 'Project updated and published.' : 'Project updated and moved to drafts.')
      } else {
        onSaved(status === 'published' ? 'Project published.' : 'Project saved as a draft.')
      }
    } catch (requestError) {
      setError(requestError.message || 'Unable to save the project.')
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="projects-page page-content">
      <PageHeading
        eyebrow={project ? 'PROJECT EDITOR' : 'PROJECT LAUNCHER'}
        title={project ? 'Edit Project' : 'Launch New Project'}
        description={project ? `Currently ${project.status}. Update the details, case study and linked testimonials.` : 'Compose a structured case study for your Projects index and optional Home showcase.'}
        action={<AdminButton onClick={onBack}>← Back to Projects</AdminButton>}
      />

      {error && <p className="inline-notice" role="alert">{error}</p>}
      <form ref={formRef} className="project-editor" onSubmit={(event) => submitProject(event, project ? project.status : 'published')}>
        <section className="panel editor-section">
          <SectionHeading title="Identity & Classification" detail="Step 1 of 2" />
          <div className="form-grid">
            <Field label="Project Title" name="title" defaultValue={project?.title} placeholder="e.g. Northwind Query Console" required />
            <Field label="URL Slug" name="slug" defaultValue={project?.slug} placeholder="northwind-query-console" required />
            <TextField className="field-span" label="1-Sentence Subtitle / Outcome Summary" name="summary" defaultValue={project?.summary} rows="2" placeholder="A concise summary of the project and its impact..." required />
            <fieldset className="choice-field field-span">
              <legend>Project Type</legend>
              <div className="choice-options">
                {withCurrent(projectTypes, project?.project_type).map((type) => (
                  <label key={type}><input type="radio" name="project_type" value={type} defaultChecked={type === (project?.project_type || 'Work Project')} />{type}</label>
                ))}
              </div>
            </fieldset>
            <label className="field">
              <span>Category</span>
              <select name="category" defaultValue={project?.category || 'Web Apps'}>
                {withCurrent(categories, project?.category).map((category) => <option key={category}>{category}</option>)}
              </select>
            </label>
            <Field label="Timeline" name="timeline" defaultValue={project?.timeline} required={Boolean(project)} placeholder="Jan 2024 — Jun 2025" />
            {!project && <Field label="Year" name="year" type="number" placeholder="2026" />}
            <Field label="Live URL" name="live_url" defaultValue={project?.live_url ?? undefined} type="url" placeholder="https://" />
            <Field label="Source URL" name="repo_url" defaultValue={project?.repo_url ?? undefined} type="url" placeholder="https://" />
            <label className="checkbox-field field-span">
              <input type="checkbox" checked={featured} onChange={(event) => setFeatured(event.target.checked)} />
              <span>Feature in Selected Projects on the Home page</span>
            </label>
          </div>
        </section>

        <section className="panel editor-section">
          <SectionHeading title="Case Study Narrative" detail="Step 2 of 3 · 68ch prose" />
          <p className="empty-note">{project?.case_study
            ? 'This project has a case study, so all four sections are required.'
            : 'Fill in all four sections to show them as a case study on your site. Otherwise they are saved together as one text block.'}</p>
          <div className="form-grid">
            <TextField className="field-span" label="Context" name="context" defaultValue={savedNarrative.context} required={Boolean(project?.case_study)} rows="4" placeholder="Set the scene: what was the project and who was it for?" />
            <TextField className="field-span" label="The Challenge" name="challenge" defaultValue={savedNarrative.challenge} required={Boolean(project?.case_study)} rows="4" placeholder="What problem needed to be solved?" />
            <TextField className="field-span" label="The Solution" name="solution" defaultValue={savedNarrative.solution} required={Boolean(project?.case_study)} rows="5" placeholder="Describe the approach, key decisions, and implementation." />
            <TextField className="field-span" label="Outcome (Accented Callout)" name="outcome" defaultValue={savedNarrative.outcome} required={Boolean(project?.case_study)} rows="3" placeholder="Share the measurable result." />
          </div>
        </section>

        <section className="panel editor-section">
          <SectionHeading title="Testimonials" detail="Step 3 of 3 · Optional" />
          {testimonialsLoading && <p role="status">Loading testimonials…</p>}
          {testimonialsError && <p className="inline-notice" role="alert">{testimonialsError}</p>}
          {!testimonialsLoading && !testimonialsError && !testimonials.length && (
            <p>No testimonials yet. You can add one on the Testimonials page later and link it to this project there.</p>
          )}
          {testimonials.map((item) => (
            <label className="related-option" key={item.id}>
              <input type="checkbox" name="testimonial_ids" value={item.id} defaultChecked={Boolean(project) && item.project_id === project.id} />
              <span>
                <strong>{item.author_name}</strong>
                {item.organization && ` · ${item.organization}`} — {item.quote.length > 90 ? `${item.quote.slice(0, 90)}…` : item.quote}
              </span>
              {item.project && item.project.id !== (project?.id || createdProjectId) && <Badge tone="gold">Moves from {item.project.title}</Badge>}
            </label>
          ))}
        </section>

        <section className="panel editor-section">
          <SectionHeading title="Media & related content" detail="Not connected yet" />
          <p className="empty-note">
            The backend contract does not include the create or upload payloads for these fields. They are omitted so the form does not
            report unsaved details as successful.
          </p>
        </section>

        <div className="editor-actions">
          <AdminButton variant="primary" type="submit" disabled={submitting}>
            {submitting ? 'Saving…' : project ? 'Save Changes' : createdProjectId ? 'Retry Publish' : 'Publish Project'}
          </AdminButton>
          {project && project.status !== 'published' && (
            <AdminButton type="button" disabled={submitting} onClick={(event) => submitProject(event, 'published')}>Save & Publish</AdminButton>
          )}
          {(!project || project.status !== 'draft') && (
            <AdminButton type="button" disabled={submitting} onClick={(event) => submitProject(event, 'draft')}>{project ? 'Move to Drafts' : 'Save as Draft'}</AdminButton>
          )}
          <AdminButton type="reset" disabled={submitting} onClick={() => { setCreatedProjectId(''); setFeatured(project ? project.is_featured : true); setError('') }}>
            {project ? 'Undo changes' : 'Reset form'}
          </AdminButton>
        </div>
      </form>
    </div>
  )
}
