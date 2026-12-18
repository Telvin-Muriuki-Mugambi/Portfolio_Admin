import { lazy, Suspense, useRef, useState } from 'react'
import '../styles/pages/newsletter.css'
import { AdminButton, Badge, PageHeading, SectionHeading } from '../components/PageElements'
import MarkdownToolbar from '../utils/MarkdownToolbar'

const MarkdownPreview = lazy(() => import('../utils/MarkdownPreview'))

export default function Newsletter() {
  const [subject, setSubject] = useState('')
  const [previewText, setPreviewText] = useState('')
  const [body, setBody] = useState('')
  const [issues, setIssues] = useState([])
  const [notice, setNotice] = useState('')
  const editorRef = useRef(null)

  function saveIssue(status) {
    const issue = {
      id: `${Date.now()}-${Math.random()}`,
      subject: subject.trim(),
      previewText: previewText.trim(),
      body: body.trim(),
      status,
      date: new Date().toISOString().slice(0, 10),
    }

    setIssues((current) => [issue, ...current])
    setSubject('')
    setPreviewText('')
    setBody('')
    setNotice(status === 'Published' ? 'Newsletter published.' : 'Newsletter saved as a draft.')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <div className="newsletter-page page-content">
      <PageHeading
        eyebrow="AUDIENCE"
        title="Newsletter"
        description="Write and publish notes, updates, and ideas for your readers."
      />

      {notice && <p className="inline-notice" role="status">{notice}</p>}

      <form className="newsletter-form" onSubmit={(event) => { event.preventDefault(); saveIssue('Published') }}>
        <section className="panel newsletter-composer">
          <SectionHeading title="Write a newsletter" detail="Compose your next issue" />
          <div className="newsletter-fields">
            <label className="field">
              <span>Email subject</span>
              <input
                value={subject}
                onChange={(event) => setSubject(event.target.value)}
                placeholder="A subject that invites readers in"
                required
              />
            </label>
            <label className="field">
              <span>Preview text</span>
              <input
                value={previewText}
                onChange={(event) => setPreviewText(event.target.value)}
                placeholder="A short summary shown in the inbox"
              />
            </label>
            <div className="field newsletter-body-field">
              <span id="newsletter-copy-label">Newsletter copy <small>Markdown supported</small></span>
              <MarkdownToolbar textareaRef={editorRef} onChange={setBody} />
              <textarea
                ref={editorRef}
                value={body}
                onChange={(event) => setBody(event.target.value)}
                placeholder={'Write your newsletter here...\n\nUse Markdown for **emphasis**, headings, links, and lists.'}
                aria-labelledby="newsletter-copy-label"
                required
              />
            </div>
          </div>
          <section className="newsletter-preview" aria-label="Newsletter preview">
            <h3>Reader preview</h3>
            {subject || previewText ? (
              <header className="newsletter-preview-header">
                <h2>{subject || 'Untitled newsletter'}</h2>
                {previewText && <p>{previewText}</p>}
              </header>
            ) : (
              <p className="newsletter-preview-placeholder">Your subject and inbox preview will appear here.</p>
            )}
            {body.trim() ? (
              <Suspense fallback={<p className="newsletter-preview-placeholder">Rendering preview...</p>}>
                <div className="newsletter-rendered-copy">
                  <MarkdownPreview markdown={body} />
                </div>
              </Suspense>
            ) : (
              <p className="newsletter-preview-placeholder">Your newsletter copy will appear here as you write.</p>
            )}
          </section>
          <div className="editor-actions newsletter-actions">
            <AdminButton variant="primary" type="submit">Publish Newsletter</AdminButton>
            <AdminButton type="button" onClick={() => saveIssue('Draft')}>Save as Draft</AdminButton>
          </div>
        </section>
      </form>

      <section className="dashboard-section content-manager newsletter-issues">
        <SectionHeading title="Your newsletters" detail={`${issues.length} issues`} />
        {issues.length ? (
          <div className="content-list">
            {issues.map((issue) => (
              <article className="content-row newsletter-issue-row" key={issue.id}>
                <span className="content-date">{issue.date}</span>
                <div className="content-row-title">
                  <strong>{issue.subject || 'Untitled newsletter'}</strong>
                  {issue.previewText && <span>{issue.previewText}</span>}
                </div>
                <Badge tone={issue.status === 'Published' ? 'green' : 'gold'}>{issue.status}</Badge>
              </article>
            ))}
          </div>
        ) : (
          <p className="newsletter-empty-state">No newsletters yet. Your published issues and saved drafts will appear here.</p>
        )}
      </section>
    </div>
  )
}
