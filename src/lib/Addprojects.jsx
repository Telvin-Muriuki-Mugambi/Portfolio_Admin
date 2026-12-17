import { useState } from 'react'
import '../styles/lib/addprojects.css'
import { AdminButton, Badge, PageHeading, SectionHeading, Field, TextField } from '../components/PageElements'

const linkedProjects = [
  'Loomis Editorial CMS',
  'Alder Design Tokens',
  'Kestrel Telemetry Pipeline',
  'Vireo Accessibility Auditor',
  'Northwind Query Console',
  'Harbor Report Builder',
]

const linkedBlogs = [
  'Why We Replaced Our Client Cache With Plain SQLite',
  'Designing Calm Interfaces Without Drop Shadows',
  'Zero-Downtime Postgres Partitioning Notes',
  'Notes on Reading Measure and Line Height',
]

export default function Addprojects({ onNavigate, onBack }) {
  const [featured, setFeatured] = useState(true)
  const [notice, setNotice] = useState('')
  const [publishCount, setPublishCount] = useState(0)

  function submitProject(event, status) {
    event.preventDefault()
    setPublishCount((count) => count + 1)
    setNotice(status === 'published' ? 'New Project is now live under Work Project.' : 'Project saved as a draft.')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <div className="projects-page page-content">
      {notice && (
        <div className="publish-banner" role="status">
          <div><Badge tone="green">{publishCount > 1 ? 'Saved' : 'Published'}</Badge> <strong>{notice}</strong></div>
          <a href="/projects">Preview Case Study ↗</a>
          <button type="button" aria-label="Dismiss notification" onClick={() => setNotice('')}>×</button>
        </div>
      )}
      <PageHeading
        eyebrow="PROJECT LAUNCHER"
        title="Launch New Project"
        description="Compose a structured case study for your Projects index and optional Home showcase."
        action={<AdminButton onClick={onBack}>← Back to Projects</AdminButton>}
      />

      <form className="project-editor" onSubmit={(event) => submitProject(event, 'published')}>
        <section className="panel editor-section">
          <SectionHeading title="Identity & Classification" detail="Step 1 of 3" />
          <div className="form-grid">
            <Field label="Project Title" placeholder="e.g. Northwind Query Console" required />
            <Field label="URL Slug" placeholder="northwind-query-console" required />
            <TextField className="field-span" label="1-Sentence Subtitle / Outcome Summary" rows="2" placeholder="A concise summary of the project and its impact..." required />
            <fieldset className="choice-field field-span">
              <legend>Project Type</legend>
              <div className="choice-options">
                {['Client Project', 'Personal Project', 'Work Project', 'Pro Bono Project'].map((type, index) => (
                  <label key={type}><input type="radio" name="project-type" defaultChecked={index === 2} />{type}</label>
                ))}
              </div>
            </fieldset>
            <label className="field">
              <span>Category</span>
              <select defaultValue="Web Apps">
                <option>Web Apps</option><option>Systems</option><option>Tools</option>
              </select>
            </label>
            <Field label="Role" placeholder="Product engineer" />
            <Field label="Timeline" placeholder="Jan 2024 — Jun 2025" />
            <Field label="Year" type="number" placeholder="2026" />
            <Field className="field-span" label="Tech Stack" placeholder="React, TypeScript, PostgreSQL..." />
            <Field label="Live URL" type="url" placeholder="https://" />
            <Field label="Source URL" type="url" placeholder="https://" />
            <label className="checkbox-field field-span">
              <input type="checkbox" checked={featured} onChange={(event) => setFeatured(event.target.checked)} />
              <span>Feature in Selected Projects on the Home page</span>
            </label>
          </div>
        </section>

        <section className="panel editor-section">
          <SectionHeading title="Case Study Narrative" detail="Step 2 of 3 · 68ch prose" />
          <div className="form-grid">
            <TextField className="field-span" label="Context" rows="4" placeholder="Set the scene: what was the project and who was it for?" />
            <TextField className="field-span" label="The Challenge" rows="4" placeholder="What problem needed to be solved?" />
            <TextField className="field-span" label="The Solution" rows="5" placeholder="Describe the approach, key decisions, and implementation." />
            <TextField className="field-span" label="Outcome (Accented Callout)" rows="3" placeholder="Share the measurable result." />
          </div>
        </section>

        <section className="panel editor-section">
          <SectionHeading title="Testimonial" detail="Optional · Client or collaborator feedback" />
          <div className="form-grid">
            <TextField className="field-span" label="Testimonial" rows="4" placeholder="Add the client's or collaborator's words..." />
            <Field label="Person's Name" placeholder="e.g. Alex Morgan" />
            <Field label="Role / Title" placeholder="e.g. Head of Product" />
            <Field className="field-span" label="Company / Organization" placeholder="e.g. Northstar Labs" />
          </div>
        </section>

        <section className="panel editor-section">
          <SectionHeading title="Curated Media Slots" detail="Step 3 of 3 · 820px framed" />
          <div className="media-slots">
            <label className="upload-slot">
              <span className="upload-icon">▧</span>
              <strong>Architecture Diagram / Image</strong>
              <span>Attach SVG, PNG, or diagram asset</span>
              <input type="file" accept=".svg,.png,.jpg,.jpeg,.webp" />
            </label>
            <Field label="16:9 Demo Video Embed" type="url" placeholder="Paste a video embed URL" />
          </div>
        </section>

        <section className="panel editor-section related-section">
          <SectionHeading title="Related Content" detail="3 linked" />
          <div className="related-grid">
            <div className="related-list">
              <h3>Linked Projects</h3>
              {linkedProjects.map((item, index) => (
                <label className="related-option" key={item}>
                  <input type="checkbox" defaultChecked={index < 2} />
                  <span>{item}</span>
                  {index < 2 && <Badge>{index === 0 ? 'Client Project · 2025' : 'Personal Project · 2024'}</Badge>}
                </label>
              ))}
              <button type="button" className="text-link">＋ Link project</button>
            </div>
            <div className="related-list">
              <h3>Linked Blogs</h3>
              {linkedBlogs.map((item, index) => (
                <label className="related-option" key={item}>
                  <input type="checkbox" defaultChecked={index === 0} />
                  <span>{item}</span>
                  {index === 0 && <Badge>Engineering · 7 min read</Badge>}
                </label>
              ))}
              <button type="button" className="text-link" onClick={(event) => onNavigate(event, '/blog')}>＋ Link blog</button>
            </div>
          </div>
        </section>

        <div className="editor-actions">
          <AdminButton variant="primary" type="submit">Publish Project</AdminButton>
          <AdminButton type="button" onClick={(event) => submitProject(event, 'draft')}>Save as Draft</AdminButton>
          <AdminButton type="reset" onClick={() => setNotice('')}>Reset form</AdminButton>
        </div>
      </form>
    </div>
  )
}
