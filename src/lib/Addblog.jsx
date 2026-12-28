import { lazy, Suspense, useRef, useState } from 'react'
import '../styles/lib/addblog.css'
import { AdminButton, PageHeading, SectionHeading, Field, TextField } from '../components/PageElements'
import MarkdownToolbar from '../utils/MarkdownToolbar'
import { createResource, publishResource, updateResource } from '../api/admin'
import { withCurrent } from '../utils/options'

const MarkdownPreview = lazy(() => import('../utils/MarkdownPreview'))

const topics = ['Engineering', 'Design', 'Notes']

// Creates a blog post, or edits the one passed as `post`.
export default function Addblog({ post, onBack, onSaved }) {
  const [title, setTitle] = useState(post?.title || '')
  const [body, setBody] = useState(post?.content || '')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [createdPostId, setCreatedPostId] = useState('')
  const editorRef = useRef(null)
  const formRef = useRef(null)

  const wordCount = body.trim() ? body.trim().split(/\s+/).length : 0
  const readTime = Math.max(1, Math.ceil(wordCount / 220))

  async function saveEssay(event, status) {
    event.preventDefault()
    if (!formRef.current.reportValidity()) return
    const fields = new FormData(formRef.current)
    setError('')
    setSubmitting(true)
    try {
      const values = {
        title: title.trim(),
        slug: fields.get('slug').toString().trim() || title.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
        topic: fields.get('topic'),
        excerpt: fields.get('excerpt').toString().trim(),
      }
      if (!post || body !== post.content) {
        values.content = body
        values.read_time_minutes = readTime
      }

      if (post) {
        await updateResource('blogs', post.id, { ...values, status })
        onSaved(status === post.status ? 'Essay updated.' : status === 'published' ? 'Essay updated and published.' : 'Essay updated and moved to drafts.')
        return
      }

      let postId = createdPostId
      if (postId) {
        await updateResource('blogs', postId, values)
      } else {
        const created = await createResource('blogs', { ...values, status: 'draft' })
        if (!created?.id) throw new Error('The API did not return the created blog post ID.')
        postId = created.id
        setCreatedPostId(postId)
      }
      if (status === 'published') await publishResource('blogs', postId)
      onSaved(status === 'published' ? 'Essay published.' : 'Essay saved as a draft.')
    } catch (requestError) {
      setError(requestError.message || 'Unable to save the essay.')
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="blog-page page-content">
      <PageHeading
        eyebrow="WRITING STUDIO"
        title={post ? 'Edit Essay' : 'Write & Publish Essay'}
        description={post ? `Currently ${post.status}. Update the details and Markdown content.` : 'Draft, preview, and publish Markdown essays.'}
        action={<AdminButton onClick={onBack}>← Back to Blog</AdminButton>}
      />

      {error && <p className="inline-notice" role="alert">{error}</p>}
      <form ref={formRef} className="essay-form" onSubmit={(event) => saveEssay(event, post ? post.status : 'published')}>
        <section className="panel editor-section">
          <SectionHeading title="Article details" />
          <div className="form-grid">
            <Field className="field-span" label="Article Title" value={title} onChange={(event) => setTitle(event.target.value)} placeholder="An essay title that makes readers curious..." required />
            <Field label="URL Slug" name="slug" defaultValue={post?.slug} required={Boolean(post)} placeholder="calm-interfaces" />
            <label className="field">
              <span>Topic</span>
              <select name="topic" defaultValue={post?.topic || 'Engineering'}>
                {withCurrent(topics, post?.topic).map((topic) => <option key={topic}>{topic}</option>)}
              </select>
            </label>
            <TextField className="field-span" label="1–2 Line Excerpt (Blog Index Summary)" name="excerpt" defaultValue={post?.excerpt} rows="2" placeholder="A short summary for your readers..." required />
          </div>
        </section>

        <section className="panel editor-section essay-editor-panel">
          <div className="section-heading">
            <div><h2>Essay</h2><p>Write in a calm, focused space.</p></div>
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
              required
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
            <span>{wordCount} words · {readTime} min read</span>
          </div>
        </section>

        <section className="panel editor-section related-section">
          <SectionHeading title="Related content" detail="Not connected yet" />
          <p className="empty-note">
            Related content links are not included in the create and publish payloads used by this editor.
          </p>
        </section>

        <div className="editor-actions">
          <AdminButton variant="primary" type="submit" disabled={submitting}>
            {submitting ? 'Saving…' : post ? 'Save Changes' : createdPostId ? 'Retry Publish' : 'Publish Essay'}
          </AdminButton>
          {post && post.status !== 'published' && (
            <AdminButton type="button" disabled={submitting} onClick={(event) => saveEssay(event, 'published')}>Save & Publish</AdminButton>
          )}
          {(!post || post.status !== 'draft') && (
            <AdminButton type="button" disabled={submitting} onClick={(event) => saveEssay(event, 'draft')}>{post ? 'Move to Drafts' : 'Save as Draft'}</AdminButton>
          )}
          <AdminButton type="reset" disabled={submitting} onClick={() => { setTitle(post?.title || ''); setBody(post?.content || ''); setCreatedPostId(''); setError('') }}>
            {post ? 'Undo changes' : 'Clear editor'}
          </AdminButton>
        </div>
      </form>

    </div>
  )
}
