import { useCallback, useEffect, useState } from 'react'
import Addblog from '../lib/Addblog'
import { AdminButton, Badge, PageHeading, SectionHeading } from '../components/PageElements'
import { listResource } from '../api/admin'
import '../styles/pages/blog.css'

export default function Blog() {
  const [addingPost, setAddingPost] = useState(false)
  const [posts, setPosts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const loadPosts = useCallback(async () => {
    try {
      setPosts(await listResource('blogs'))
      setError('')
    } catch (requestError) {
      setError(requestError.message || 'Unable to load blog posts.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    let active = true
    listResource('blogs')
      .then((items) => {
        if (active) {
          setPosts(items)
          setError('')
        }
      })
      .catch((requestError) => {
        if (active) setError(requestError.message || 'Unable to load blog posts.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => { active = false }
  }, [])

  if (addingPost) {
    return <Addblog
      onBack={() => setAddingPost(false)}
      onSaved={(message) => {
        setAddingPost(false)
        setNotice(message)
        loadPosts()
      }}
    />
  }

  return (
    <div className="blog-page page-content">
      <PageHeading
        eyebrow="WRITING STUDIO"
        title="Blog"
        description="Review your drafts and published posts, or start a new essay."
        action={<AdminButton variant="primary" onClick={() => { setNotice(''); setAddingPost(true) }}>＋ Add Blog</AdminButton>}
      />

      <section className="dashboard-section content-manager content-index">
        <SectionHeading title="All posts" detail={`${posts.length} posts`} />
        {notice && <p className="inline-notice" role="status">{notice}</p>}
        {loading && <p role="status">Loading blog posts…</p>}
        {error && <p className="inline-notice" role="alert">{error}</p>}
        {!loading && !error && <div className="content-list">
          {posts.map((post) => (
            <article className="content-row" key={post.id}>
              <span className="content-date">{post.published_at?.slice(0, 10) || 'Draft'}</span>
              <div className="content-row-title">
                <strong>{post.title}</strong>
                <span>{post.topic}{post.read_time_minutes ? ` · ${post.read_time_minutes} min read` : ''}</span>
              </div>
              <Badge tone={post.status === 'published' ? 'green' : 'gold'}>
                {post.status}
              </Badge>
            </article>
          ))}
          {!posts.length && <p>No blog posts have been created yet.</p>}
        </div>}
      </section>
    </div>
  )
}
