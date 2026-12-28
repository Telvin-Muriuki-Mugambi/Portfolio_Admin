import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react'
import '../styles/pages/newsletter.css'
import { AdminButton, Badge, PageHeading, SectionHeading } from '../components/PageElements'
import MarkdownToolbar from '../utils/MarkdownToolbar'
import { createResource, listResource, publishResource } from '../api/admin'

const MarkdownPreview = lazy(() => import('../utils/MarkdownPreview'))

export default function Newsletter() {
  const [subject, setSubject] = useState('')
  const [previewText, setPreviewText] = useState('')
  const [body, setBody] = useState('')
  const [issues, setIssues] = useState([])
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const editorRef = useRef(null)

  const loadIssues = useCallback(async () => {
    try {
      setIssues(await listResource('newsletters'))
      setError('')
    } catch (requestError) {
      setError(requestError.message || 'Unable to load newsletters.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    let active = true
    listResource('newsletters')
      .then((items) => {
        if (active) {
          setIssues(items)
          setError('')
        }
      })
      .catch((requestError) => {
        if (active) setError(requestError.message || 'Unable to load newsletters.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => { active = false }
  }, [])

  async function saveIssue(status) {
    setSaving(true)
    setError('')
    setNotice('')
    try {
      const issue = await createResource('newsletters', {
        subject: subject.trim(),
        preview_text: previewText.trim(),
        content: body.trim(),
        status: 'draft',
      })
      if (!issue?.id) throw new Error('The API did not return the created newsletter ID.')
      if (status === 'published') {
        try {
          await publishResource('newsletters', issue.id)
          setNotice('Newsletter published.')
        } catch (publishError) {
          setNotice(`Newsletter saved as a draft. It could not be published: ${publishError.message}`)
        }
      } else {
        setNotice('Newsletter saved as a draft.')
      }
      setSubject('')
      setPreviewText('')
      setBody('')
      await loadIssues()
    } catch (requestError) {
      setError(requestError.message || 'Unable to save the newsletter.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="newsletter-page page-content">
      <PageHeading
        eyebrow="AUDIENCE"
        title="Newsletter"
        description="Write and publish notes, updates, and ideas for your readers."
      />

      {notice && <p className="inline-notice" role="status">{notice}</p>}
      {error && <p className="inline-notice" role="alert">{error}</p>}

      <form className="newsletter-form" onSubmit={(event) => { event.preventDefault(); saveIssue('published') }}>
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
                required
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
            <AdminButton variant="primary" type="submit" disabled={saving}>{saving ? 'Saving…' : 'Publish Newsletter'}</AdminButton>
            <AdminButton type="button" disabled={saving} onClick={() => saveIssue('draft')}>Save as Draft</AdminButton>
          </div>
        </section>
      </form>

      <section className="dashboard-section content-manager newsletter-issues">
        <SectionHeading title="Your newsletters" detail={`${issues.length} issues`} />
        {loading && <p role="status">Loading newsletters…</p>}
        {issues.length ? (
          <div className="content-list">
            {issues.map((issue) => (
              <article className="content-row newsletter-issue-row" key={issue.id}>
                <span className="content-date">{issue.sent_at?.slice(0, 10) || issue.created_at?.slice(0, 10) || '—'}</span>
                <div className="content-row-title">
                  <strong>{issue.subject || 'Untitled newsletter'}</strong>
                  {issue.preview_text && <span>{issue.preview_text}</span>}
                </div>
                <Badge tone={issue.status === 'sent' ? 'green' : 'gold'}>{issue.status}</Badge>
              </article>
            ))}
          </div>
        ) : !loading && !error ? (
          <p className="newsletter-empty-state">No newsletters yet. Your published issues and saved drafts will appear here.</p>
        ) : null}
      </section>
    </div>
  )
}
