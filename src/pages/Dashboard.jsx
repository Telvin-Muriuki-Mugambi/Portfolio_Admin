import { useCallback, useEffect, useState } from 'react'
import '../styles/pages/dashboard.css'
import { AdminButton, Badge, PageHeading, SectionHeading } from '../components/PageElements'
import { apiPatch } from '../api/client'
import { inquiryTypeLabel, isUnread } from '../utils/inquiries'
import { getDashboard, notifyInquiriesChanged } from '../api/admin'

export default function Dashboard({ onNavigate }) {
  const [dashboard, setDashboard] = useState(null)
  const [contentTab, setContentTab] = useState('Projects')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  const loadDashboard = useCallback(async () => {
    try {
      setDashboard(await getDashboard())
      setError('')
    } catch (requestError) {
      setError(requestError.message || 'Unable to load the dashboard.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    let active = true
    getDashboard()
      .then((data) => {
        if (active) {
          setDashboard(data)
          setError('')
        }
      })
      .catch((requestError) => {
        if (active) setError(requestError.message || 'Unable to load the dashboard.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => { active = false }
  }, [])

  async function markInquiryRead(inquiry) {
    try {
      await apiPatch(`/admin/inquiries/${encodeURIComponent(inquiry.id)}`, { status: 'read' })
      notifyInquiriesChanged()
      await loadDashboard()
    } catch (requestError) {
      setError(requestError.message || 'Unable to mark the inquiry as read.')
    }
  }

  const counts = dashboard?.counts || {}
  const messages = dashboard?.recentInquiries || []
  const projects = dashboard?.recentProjects || []
  const writing = dashboard?.recentBlogs || []
  const content = contentTab === 'Projects' ? projects : writing

  return (
    <div className="dashboard-page page-content">
      <PageHeading
        eyebrow="STUDIO OVERVIEW"
        title="Welcome back, Muriuki"
        action={
          <div className="heading-actions">
            <AdminButton onClick={(event) => onNavigate(event, '/blog')}>＋ New Essay</AdminButton>
            <AdminButton variant="primary" onClick={(event) => onNavigate(event, '/projects')}>＋ New Project</AdminButton>
          </div>
        }
      />

      {error && <p className="inline-notice" role="alert">{error}</p>}
      {loading && <p role="status">Loading dashboard…</p>}
      <p className="page-description">Availability controls are not exposed by the current backend API.</p>

      <section className="stat-grid" aria-label="Portfolio statistics">
        <article className="stat-card">
          <span className="stat-label">PROJECTS</span>
          <strong>{counts.projects ?? '—'}</strong>
          <span>Portfolio projects</span>
        </article>
        <article className="stat-card">
          <span className="stat-label">BLOG POSTS</span>
          <strong>{counts.blogs ?? '—'}</strong>
          <span>Published and draft posts</span>
        </article>
        <article className="stat-card">
          <span className="stat-label">UNREAD INQUIRIES</span>
          <strong>{counts.unreadInquiries ?? '—'}</strong>
          <span>{counts.inquiries ?? '—'} total inquiries</span>
        </article>
        <article className="stat-card">
          <span className="stat-label">FOLLOWERS</span>
          <strong>{counts.followers ?? '—'}</strong>
          <span>{counts.activeFollowers ?? '—'} active</span>
        </article>
      </section>

      <section className="dashboard-section">
        <SectionHeading
          title="Recent inquiries"
          detail="Response target: 1–2 business days"
          action={<a className="text-link" href="/inquiries" onClick={(event) => onNavigate(event, '/inquiries')}>View inbox →</a>}
        />
        <div className="inquiry-preview-list">
          {messages.map((message) => {
            const isRead = !isUnread(message)
            return (
              <article className={`inquiry-preview${isRead ? ' is-read' : ''}`} key={message.id}>
                <div className="inquiry-preview-top">
                  <div>
                    <strong>{message.name}</strong>
                    <Badge tone={isRead ? 'default' : 'blue'}>{inquiryTypeLabel(message)}</Badge>
                  </div>
                  <time>{message.created_at?.slice(0, 10)}</time>
                </div>
                <p>{message.message}</p>
                {!isRead && <button type="button" className="inline-action" onClick={() => markInquiryRead(message)}>Mark Read</button>}
              </article>
            )
          })}
          {!loading && !error && !messages.length && <p>No recent inquiries.</p>}
        </div>
      </section>

      <section className="dashboard-section content-manager">
        <SectionHeading
          title="Content manager"
          detail="Quickly review and edit your published work."
          action={<span className="year-label">2026</span>}
        />
        <div className="content-tabs" role="tablist" aria-label="Content type">
          {['Projects', 'Writing'].map((tab) => (
            <button
              type="button"
              role="tab"
              aria-selected={contentTab === tab}
              className={contentTab === tab ? 'selected' : ''}
              key={tab}
              onClick={() => setContentTab(tab)}
            >
              {tab} <span>({tab === 'Projects' ? counts.projects ?? 0 : counts.blogs ?? 0})</span>
            </button>
          ))}
        </div>
        <div className="content-list">
          {content.map((item) => {
            const isProject = contentTab === 'Projects'
            return <article className="content-row" key={item.id}>
              <span className="content-date">{isProject ? item.timeline || item.created_at?.slice(0, 4) : item.published_at?.slice(0, 10) || 'Draft'}</span>
              <div className="content-row-title">
                <strong>{item.title}</strong>
                <span>{isProject ? item.project_type || item.category : item.topic}</span>
              </div>
              <Badge tone={item.status === 'published' ? 'green' : 'gold'}>{item.status}</Badge>
              <button type="button" className="inline-action" onClick={(event) => onNavigate(event, isProject ? '/projects' : '/blog')}>View</button>
            </article>
          })}
          {!loading && !error && !content.length && <p>No recent content.</p>}
        </div>
      </section>
    </div>
  )
}
