import { lazy, Suspense, useRef, useState } from 'react'
import '../styles/lib/addblog.css'
import { AdminButton, Badge, PageHeading, SectionHeading, Field, TextField } from '../components/PageElements'

const MarkdownPreview = lazy(() => import('./MarkdownPreview'))

const markdownTools = [
  { label: 'H2', before: '## ', after: '\n', placeholder: 'Heading' },
  { label: 'H3', before: '### ', after: '\n', placeholder: 'Subheading' },
  { label: 'B', before: '**', after: '**', placeholder: 'bold text' },
  { label: 'I', before: '*', after: '*', placeholder: 'italic text' },
  { label: '`Code`', before: '`', after: '`', placeholder: 'code' },
  { label: 'Code Block', before: '```\n', after: '\n```\n', placeholder: 'code' },
  { label: 'Link', before: '[', after: '](https://example.com)', placeholder: 'link text' },
  { label: 'List', linePrefix: '- ', placeholder: 'List item' },
  { label: 'Blockquote', before: '> ', after: '\n', placeholder: 'Quote' },
  { label: '+ Diagram', before: '```mermaid\n', after: '\n```\n', placeholder: 'flowchart TD\n  A[Start] --> B[End]' },
  { label: '+ 16:9 Video', before: '[', after: '](https://www.youtube-nocookie.com/embed/VIDEO_ID)', placeholder: 'Video title' },
]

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

export default function Addblog({ onNavigate, onBack }) {
  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')
  const [notice, setNotice] = useState('')
  const [followers, setFollowers] = useState(true)
  const [rss, setRss] = useState(true)
  const editorRef = useRef(null)

  function saveEssay(event, isDraft = false) {
    event.preventDefault()
    setNotice(isDraft ? 'Essay saved as a draft.' : `${title.trim() || 'New Essay'} is now live under Engineering.`)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function insertMarkdown(tool) {
    const editor = editorRef.current
    if (!editor) return

    const start = editor.selectionStart
    const end = editor.selectionEnd
    const selectedText = editor.value.slice(start, end)
    const content = selectedText || tool.placeholder
    const formattedContent = tool.linePrefix
      ? content.split('\n').map((line) => `${tool.linePrefix}${line}`).join('\n')
      : `${tool.before}${content}${tool.after}`
    const nextBody = `${editor.value.slice(0, start)}${formattedContent}${editor.value.slice(end)}`
    const selectionStart = start + (tool.linePrefix ? 0 : tool.before.length)
    const selectionEnd = selectionStart + (tool.linePrefix ? formattedContent.length : content.length)

    setBody(nextBody)
    window.requestAnimationFrame(() => {
      editor.focus()
      editor.setSelectionRange(selectionStart, selectionEnd)
    })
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
        action={<AdminButton onClick={onBack}>← Back to Blog</AdminButton>}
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
            {markdownTools.map((tool) => (
              <button
                type="button"
                key={tool.label}
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => insertMarkdown(tool)}
              >
                {tool.label}
              </button>
            ))}
          </div>
          <div className="essay-workspace">
            <textarea
              ref={editorRef}
              className="essay-content"
              value={body}
              onChange={(event) => setBody(event.target.value)}
              placeholder="Start writing your essay in Markdown..."
              aria-label="Essay content in Markdown"
            />
            <section className="essay-preview" aria-label="Markdown preview">
              <h3 className="preview-title">Preview</h3>
              {body.trim() ? (
                <Suspense fallback={<p className="preview-placeholder">Rendering preview...</p>}>
                  <MarkdownPreview markdown={body} />
                </Suspense>
              ) : (
                <p className="preview-placeholder">Your formatted essay will appear here as you write.</p>
              )}
            </section>
          </div>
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
