import { lazy, Suspense, useRef, useState } from 'react'
import '../styles/lib/addblog.css'
import { AdminButton, PageHeading, SectionHeading, Field, TextField } from '../components/PageElements'
import MarkdownToolbar from '../utils/MarkdownToolbar'
import { createResource, publishResource } from '../api/admin'

const MarkdownPreview = lazy(() => import('../utils/MarkdownPreview'))

export default function Addblog({ onBack, onSaved }) {
  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [createdPostId, setCreatedPostId] = useState('')
  const editorRef = useRef(null)
  const formRef = useRef(null)

  async function saveEssay(event, isDraft = false) {
    event.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      let postId = createdPostId
      if (!postId) {
        const fields = new FormData(formRef.current)
        const post = await createResource('blogs', {
          title: title.trim(),
          slug: fields.get('slug')?.toString().trim() || title.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
          topic: fields.get('topic'),
          excerpt: fields.get('excerpt')?.toString().trim() || '',
          content: body,
          status: 'draft',
        })
        if (!post?.id) throw new Error('The API did not return the created blog post ID.')
        postId = post.id
        setCreatedPostId(postId)
      }

      if (!isDraft) await publishResource('blogs', postId)
      onSaved(isDraft ? 'Essay saved as a draft.' : 'Essay published.')
    } catch (requestError) {
      setError(requestError.message || 'Unable to save the essay.')
    } finally {
      setSubmitting(false)
    }
  }

  const wordCount = body.trim() ? body.trim().split(/\s+/).length : 0

  return (
    <div className="blog-page page-content">
      <PageHeading
        eyebrow="WRITING STUDIO"
        title="Write & Publish Essay"
        description="Draft, preview, and publish Markdown essays."
        action={<AdminButton onClick={onBack}>← Back to Blog</AdminButton>}
      />

      {error && <p className="inline-notice" role="alert">{error}</p>}
      <form ref={formRef} className="essay-form" onSubmit={(event) => saveEssay(event)}>
        <section className="panel editor-section">
          <SectionHeading title="Article details" />
          <div className="form-grid">
            <Field className="field-span" label="Article Title" value={title} onChange={(event) => setTitle(event.target.value)} placeholder="An essay title that makes readers curious..." required />
            <Field label="URL Slug" name="slug" placeholder="calm-interfaces" />
            <label className="field">
              <span>Topic</span>
              <select name="topic" defaultValue="Engineering">
                <option>Engineering</option><option>Design</option><option>Notes</option>
              </select>
            </label>
            <TextField className="field-span" label="1–2 Line Excerpt (Blog Index Summary)" name="excerpt" rows="2" placeholder="A short summary for your readers..." />
          </div>
        </section>

        <section className="panel editor-section essay-editor-panel">
          <div className="section-heading">
            <div><h2>Essay</h2><p>Write in a calm, focused space.</p></div>
            <span className="editor-status">Autosaved just now</span>
          </div>
          <MarkdownToolbar textareaRef={editorRef} onChange={setBody} />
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
        </section>

        <section className="panel editor-section related-section">
          <SectionHeading title="Related content" detail="Not connected yet" />
          <p className="empty-note">
            Related content links are not included in the create and publish payloads used by this editor.
          </p>
        </section>

        <div className="editor-actions">
          <AdminButton variant="primary" type="submit" disabled={submitting}>{submitting ? 'Saving…' : createdPostId ? 'Retry Publish' : 'Publish Essay'}</AdminButton>
          <AdminButton type="button" disabled={submitting} onClick={(event) => saveEssay(event, true)}>Save as Draft</AdminButton>
          <AdminButton type="reset" onClick={() => { setTitle(''); setBody(''); setCreatedPostId('') }}>Clear editor</AdminButton>
        </div>
      </form>

    </div>
  )
}
