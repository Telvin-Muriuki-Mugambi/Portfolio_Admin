import { useCallback, useEffect, useMemo, useState } from 'react'
import '../styles/pages/inquiries.css'
import { AdminButton, Badge, PageHeading, SectionHeading } from '../components/PageElements'
import { apiPatch, apiPost } from '../api/client'
import { inquiryTypeLabel, isUnread } from '../utils/inquiries'
import { listResource, notifyInquiriesChanged, updateResource } from '../api/admin'

const filters = ['All', 'Unread', 'Freelance', 'Hiring', 'General']

export default function Inquiries() {
  const [items, setItems] = useState([])
  const [filter, setFilter] = useState('All')
  const [replying, setReplying] = useState(null)
  const [replyBody, setReplyBody] = useState('')
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  const loadInquiries = useCallback(async () => {
    try {
      setItems(await listResource('inquiries', { limit: 100 }))
      setError('')
    } catch (requestError) {
      setError(requestError.message || 'Unable to load inquiries.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    let active = true
    listResource('inquiries', { limit: 100 })
      .then((data) => {
        if (active) {
          setItems(data)
          setError('')
        }
      })
      .catch((requestError) => {
        if (active) setError(requestError.message || 'Unable to load inquiries.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => { active = false }
  }, [])

  const visibleItems = useMemo(
    () => items.filter((item) => {
      if (item.status === 'archived') return false
      if (filter === 'Unread') return isUnread(item)
      if (filter === 'All') return true
      return item.inquiry_type === filter.toLowerCase()
    }),
    [items, filter],
  )

  async function updateInquiry(item, update) {
    setError('')
    try {
      await updateResource('inquiries', item.id, update)
      notifyInquiriesChanged()
      await loadInquiries()
    } catch (requestError) {
      setError(requestError.message || 'Unable to update the inquiry.')
    }
  }

  async function markAllRead() {
    setError('')
    try {
      await apiPatch('/admin/inquiries/mark-all-read', {})
      notifyInquiriesChanged()
      await loadInquiries()
    } catch (requestError) {
      setError(requestError.message || 'Unable to mark inquiries as read.')
    }
  }

  async function sendReply(event, item) {
    event.preventDefault()
    setError('')
    try {
      await apiPost(`/admin/inquiries/${encodeURIComponent(item.id)}/replies`, { body: replyBody.trim() })
      notifyInquiriesChanged()
      setReplying(null)
      setReplyBody('')
      setNotice('Reply sent.')
      await loadInquiries()
    } catch (requestError) {
      setError(requestError.message || 'Unable to send the reply.')
    }
  }

  const unreadCount = items.filter(isUnread).length

  return (
    <div className="inquiries-page page-content">
      <PageHeading
        eyebrow="INBOX"
        title="Inquiries"
        description="Review incoming freelance, hiring, and reader messages, track status, and reply directly."
        action={<AdminButton>View Contact Page ↗</AdminButton>}
      />

      <section className="inbox-stats">
        <article className="inbox-stat"><span className="stat-label">UNREAD</span><strong>{unreadCount}</strong></article>
        <article className="inbox-stat"><span className="stat-label">RESPONSE TARGET</span><strong>1–2 days</strong></article>
        <article className="inbox-stat"><span className="stat-label">PUBLIC STATUS</span><strong className="status-available">Available for Q1</strong></article>
      </section>

      <section className="dashboard-section inbox-section">
        <SectionHeading
          title="Messages"
          detail={`${visibleItems.length} shown`}
          action={<AdminButton onClick={markAllRead}>Mark all read</AdminButton>}
        />
        <div className="inbox-filters" role="tablist" aria-label="Filter inquiries">
          {filters.map((item) => (
            <button type="button" role="tab" aria-selected={filter === item} className={filter === item ? 'selected' : ''} key={item} onClick={() => setFilter(item)}>
              {item}{item === 'Unread' && <span>{unreadCount}</span>}
            </button>
          ))}
        </div>
        {notice && <p className="inline-notice" role="status">{notice}</p>}
        {error && <p className="inline-notice" role="alert">{error}</p>}
        {loading && <p role="status">Loading inquiries…</p>}
        <div className="inquiry-cards">
          {visibleItems.map((item) => (
            <article className={`inquiry-card${isUnread(item) ? ' unread' : ''}`} key={item.id}>
              <div className="inquiry-card-header">
                <div className="inquiry-person">
                  <span className="avatar">{item.name.split(' ').map((part) => part[0]).join('')}</span>
                  <div><h3>{item.name}</h3><span>{item.email}</span></div>
                </div>
                <div className="inquiry-meta">
                  <Badge tone={item.inquiry_type === 'freelance' ? 'blue' : item.inquiry_type === 'hiring' ? 'gold' : 'default'}>{inquiryTypeLabel(item)}</Badge>
                  <time>{item.created_at?.slice(0, 10)}</time>
                </div>
              </div>
              <p className="inquiry-message">{item.message}</p>
              {item.status === 'replied' && <span className="reply-status">Replied ✓</span>}
              <div className="inquiry-actions">
                <AdminButton variant="primary" onClick={() => { setReplying(replying === item.id ? null : item.id); setReplyBody('') }}>Reply</AdminButton>
                <AdminButton onClick={() => updateInquiry(item, { status: isUnread(item) ? 'read' : 'unread' })}>{isUnread(item) ? 'Mark Read' : 'Mark Unread'}</AdminButton>
                <AdminButton onClick={() => updateInquiry(item, { status: 'archived' })}>Archive</AdminButton>
              </div>
              {replying === item.id && (
                <form className="reply-form" onSubmit={(event) => sendReply(event, item)}>
                  <label htmlFor={`reply-${item.id}`}>Direct reply</label>
                  <span>To: {item.email}</span>
                  <textarea id={`reply-${item.id}`} rows="4" value={replyBody} onChange={(event) => setReplyBody(event.target.value)} required placeholder="Write your reply..." />
                  <div className="form-actions">
                    <AdminButton variant="primary" type="submit">Send Reply</AdminButton>
                    <AdminButton type="button" onClick={() => { setReplying(null); setReplyBody('') }}>Cancel</AdminButton>
                  </div>
                </form>
              )}
            </article>
          ))}
          {!loading && !error && !visibleItems.length && <div className="empty-inbox"><strong>All caught up</strong><p>No inquiries match this filter right now.</p></div>}
        </div>
      </section>
    </div>
  )
}
