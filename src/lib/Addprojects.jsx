import { useRef, useState } from 'react'
import '../styles/lib/addprojects.css'
import { AdminButton, PageHeading, SectionHeading, Field, TextField } from '../components/PageElements'
import { createResource, publishResource } from '../api/admin'

export default function Addprojects({ onBack, onSaved }) {
  const [featured, setFeatured] = useState(true)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [createdProjectId, setCreatedProjectId] = useState('')
  const formRef = useRef(null)

  async function submitProject(event, status) {
    event.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      let projectId = createdProjectId
      if (!projectId) {
        const fields = new FormData(formRef.current)
        const content = ['context', 'challenge', 'solution', 'outcome']
          .map((key) => {
            const value = fields.get(key)?.toString().trim()
            return value ? `## ${key[0].toUpperCase()}${key.slice(1)}\n\n${value}` : ''
          })
          .filter(Boolean)
          .join('\n\n')
        const project = await createResource('projects', {
          title: fields.get('title').toString().trim(),
          slug: fields.get('slug').toString().trim(),
          summary: fields.get('summary').toString().trim(),
          timeline: fields.get('timeline').toString().trim() || fields.get('year').toString().trim(),
          content,
          project_type: fields.get('project_type'),
          category: fields.get('category'),
          live_url: fields.get('live_url') || null,
          repo_url: fields.get('repo_url') || null,
          is_featured: featured,
          status: 'draft',
        })
        if (!project?.id) throw new Error('The API did not return the created project ID.')
        projectId = project.id
        setCreatedProjectId(projectId)
      }

      if (status === 'published') {
        await publishResource('projects', projectId)
      }
      onSaved(status === 'published' ? 'Project published.' : 'Project saved as a draft.')
    } catch (requestError) {
      setError(requestError.message || 'Unable to save the project.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="projects-page page-content">
      <PageHeading
        eyebrow="PROJECT LAUNCHER"
        title="Launch New Project"
        description="Compose a structured case study for your Projects index and optional Home showcase."
        action={<AdminButton onClick={onBack}>← Back to Projects</AdminButton>}
      />

      {error && <p className="inline-notice" role="alert">{error}</p>}
      <form ref={formRef} className="project-editor" onSubmit={(event) => submitProject(event, 'published')}>
        <section className="panel editor-section">
          <SectionHeading title="Identity & Classification" detail="Step 1 of 2" />
          <div className="form-grid">
            <Field label="Project Title" name="title" placeholder="e.g. Northwind Query Console" required />
            <Field label="URL Slug" name="slug" placeholder="northwind-query-console" required />
            <TextField className="field-span" label="1-Sentence Subtitle / Outcome Summary" name="summary" rows="2" placeholder="A concise summary of the project and its impact..." required />
            <fieldset className="choice-field field-span">
              <legend>Project Type</legend>
              <div className="choice-options">
                {['Client Project', 'Personal Project', 'Work Project', 'Pro Bono Project'].map((type, index) => (
                  <label key={type}><input type="radio" name="project_type" value={type} defaultChecked={index === 2} />{type}</label>
                ))}
              </div>
            </fieldset>
            <label className="field">
              <span>Category</span>
              <select name="category" defaultValue="Web Apps">
                <option>Web Apps</option><option>Systems</option><option>Tools</option>
              </select>
            </label>
            <Field label="Timeline" name="timeline" placeholder="Jan 2024 — Jun 2025" />
            <Field label="Year" name="year" type="number" placeholder="2026" />
            <Field label="Live URL" name="live_url" type="url" placeholder="https://" />
            <Field label="Source URL" name="repo_url" type="url" placeholder="https://" />
            <label className="checkbox-field field-span">
              <input type="checkbox" checked={featured} onChange={(event) => setFeatured(event.target.checked)} />
              <span>Feature in Selected Projects on the Home page</span>
            </label>
          </div>
        </section>

        <section className="panel editor-section">
          <SectionHeading title="Case Study Narrative" detail="Step 2 of 2 · 68ch prose" />
          <div className="form-grid">
            <TextField className="field-span" label="Context" name="context" rows="4" placeholder="Set the scene: what was the project and who was it for?" />
            <TextField className="field-span" label="The Challenge" name="challenge" rows="4" placeholder="What problem needed to be solved?" />
            <TextField className="field-span" label="The Solution" name="solution" rows="5" placeholder="Describe the approach, key decisions, and implementation." />
            <TextField className="field-span" label="Outcome (Accented Callout)" name="outcome" rows="3" placeholder="Share the measurable result." />
          </div>
        </section>

        <section className="panel editor-section">
          <SectionHeading title="Media, testimonials & related content" detail="Not connected yet" />
          <p className="empty-note">
            The backend contract does not include the create or upload payloads for these fields. They are omitted so the form does not
            report unsaved details as successful.
          </p>
        </section>

        <div className="editor-actions">
          <AdminButton variant="primary" type="submit" disabled={submitting}>{submitting ? 'Saving…' : createdProjectId ? 'Retry Publish' : 'Publish Project'}</AdminButton>
          <AdminButton type="button" disabled={submitting} onClick={(event) => submitProject(event, 'draft')}>Save as Draft</AdminButton>
          <AdminButton type="reset" onClick={() => { setCreatedProjectId(''); setFeatured(true) }}>Reset form</AdminButton>
        </div>
      </form>
    </div>
  )
}
