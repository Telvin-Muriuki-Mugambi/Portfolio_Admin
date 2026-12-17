import { useState } from 'react'
import '../styles/pages/blog.css'
import { AdminButton, Badge, PageHeading, SectionHeading, Field, TextField } from '../components/PageElements'

const recentPosts = [
  ['2026-10-14', 'Designing Calm Interfaces Without Drop Shadows', 'Design · 5 min read'],
  ['2026-08-03', 'Why We Replaced Our Client Cache With Plain SQLite', 'Engineering · 7 min read'],
]

const relatedEssays = [
  'Designing Calm Interfaces Without Drop Shadows',
  'Why We Replaced Our Client Cache With Plain SQLite',
  'Notes on Reading Measure and Line Height',
  'Zero-Downtime Postgres Partitioning Notes',
  'Composing Accessible Tab Bars in Vanilla JS',
]

export default function Blog({ onNavigate }) {
  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')
  const [notice, setNotice] = useState('')
  const [followers, setFollowers] = useState(true)
  const [rss, setRss] = useState(true)

  function saveEssay(event, isDraft = false) {
    event.preventDefault()
    setNotice(isDraft ? 'Essay saved as a draft.' : `${title.trim() || 'New Essay'} is now live under Engineering.`)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const wordCount = body.trim() ? body.trim().split(/\s+/).length : 0

  return (
    <div className="blog-page page-content">
      {notice && (
        <div className="publish-banner" role="status">
          <div><Badge tone="green">Published</Badge> <strong>{notice}</strong></div>
          <a href="/blog">Preview Article ↗</a>
          <button type="button" aria-label="Dismiss notification" onClick={() => setNotice('')}>×</button>
        </div>
      )}
      <PageHeading
        eyebrow="WRITING STUDIO"
        title="Write & Publish Essay"
        description="Draft distraction-free essays, estimate reading time, and notify your 418 followers on publish."
        action={<AdminButton onClick={(event) => onNavigate(event, '/blog')}>View Blog Index ↗</AdminButton>}
      />

      <form className="essay-form" onSubmit={(event) => saveEssay(event)}>
        <section className="panel editor-section">
          <SectionHeading title="Article details" />
          <div className="form-grid">
            <Field className="field-span" label="Article Title" value={title} onChange={(event) => setTitle(event.target.value)} placeholder="An essay title that makes readers curious..." required />
            <Field label="URL Slug" placeholder="calm-interfaces" />
            <label className="field">
              <span>Topic</span>
              <select defaultValue="Engineering">
                <option>Engineering</option><option>Design</option><option>Notes</option>
              </select>
            </label>
            <Field className="field-span" label="Publish Date" type="date" />
            <TextField className="field-span" label="1–2 Line Excerpt (Blog Index Summary)" rows="2" placeholder="A short summary for your readers..." />
          </div>
        </section>

        <section className="panel editor-section essay-editor-panel">
          <div className="section-heading">
            <div><h2>Essay</h2><p>Write in a calm, focused space.</p></div>
            <span className="editor-status">Autosaved just now</span>
          </div>
          <div className="editor-toolbar" aria-label="Formatting tools">
            {['H2', 'H3', 'B', 'I', '`Code`', 'Code Block', 'Link', 'List', 'Blockquote', '+ Diagram', '+ 16:9 Video'].map((item) => (
              <button type="button" key={item} onClick={() => setBody((current) => current ? `${current} ` : '')}>{item}</button>
            ))}
          </div>
          <textarea
            className="essay-content"
            value={body}
            onChange={(event) => setBody(event.target.value)}
            placeholder="Start writing your essay..."
            aria-label="Essay content"
          />
          <div className="editor-meta">
            <span>{wordCount} words · {Math.max(1, Math.ceil(wordCount / 220))} min read</span>
          </div>
          <div className="publish-options">
            <label className="checkbox-field"><input type="checkbox" checked={followers} onChange={(event) => setFollowers(event.target.checked)} /><span>Notify 418 followers by email</span></label>
            <label className="checkbox-field"><input type="checkbox" checked={rss} onChange={(event) => setRss(event.target.checked)} /><span>Include in RSS feed</span></label>
          </div>
        </section>

        <section className="panel editor-section related-section">
          <SectionHeading title="Related Content" detail="3 linked" />
          <div className="related-grid">
            <div className="related-list">
              <h3>Linked Projects</h3>
              {['Kestrel Telemetry Pipeline', 'Loomis Editorial CMS', 'Alder Design Tokens', 'Vireo Accessibility Auditor', 'Northwind Query Console'].map((item, index) => (
                <label className="related-option" key={item}>
                  <input type="checkbox" defaultChecked={index === 0} />
                  <span>{item}</span>
                  {index === 0 && <Badge>Work Project · 2026</Badge>}
                </label>
              ))}
              <button type="button" className="text-link" onClick={(event) => onNavigate(event, '/projects')}>＋ Link project</button>
            </div>
            <div className="related-list">
              <h3>Linked Blogs</h3>
              {relatedEssays.map((item, index) => (
                <label className="related-option" key={item}>
                  <input type="checkbox" defaultChecked={index < 2} />
                  <span>{item}</span>
                  {index === 0 && <Badge>Design · 5 min read</Badge>}
                  {index === 1 && <Badge>Engineering · 7 min read</Badge>}
                </label>
              ))}
              <button type="button" className="text-link">＋ Link</button>
            </div>
          </div>
        </section>

        <div className="editor-actions">
          <AdminButton variant="primary" type="submit">Publish Essay</AdminButton>
          <AdminButton type="button" onClick={(event) => saveEssay(event, true)}>Save as Draft</AdminButton>
          <AdminButton type="reset" onClick={() => { setTitle(''); setBody(''); setNotice('') }}>Clear editor</AdminButton>
        </div>
      </form>

      <section className="dashboard-section recent-posts">
        <SectionHeading title="Drafts & recent posts" detail="Click a draft to load into editor" />
        <div className="content-list">
          <article className="content-row">
            <Badge tone="gold">Draft</Badge>
            <div className="content-row-title"><strong>Zero-Downtime Postgres Partitioning Notes</strong><span>Engineering</span></div>
            <button type="button" className="inline-action" onClick={() => setTitle('Zero-Downtime Postgres Partitioning Notes')}>Load Draft</button>
          </article>
          {recentPosts.map(([date, post, topic]) => (
            <article className="content-row" key={post}>
              <span className="content-date">{date}</span>
              <div className="content-row-title"><strong>{post}</strong><span>{topic}</span></div>
              <a className="inline-action" href="/blog">Preview ↗</a>
            </article>
          ))}
        </div>
      </section>
    </div>
  )
}
