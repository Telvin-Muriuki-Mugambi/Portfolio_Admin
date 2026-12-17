import { useMemo, useState } from 'react'
import '../styles/pages/inquiries.css'
import { AdminButton, Badge, PageHeading, SectionHeading } from '../components/PageElements'

const initialInquiries = [
  {
    name: 'Elena Rostova',
    category: 'Freelance',
    type: 'Freelance Project',
    date: '2026-12-14',
    email: 'elena@kestrel-telemetry.io',
    message: 'Looking for a staff-level engineer to audit our PostgreSQL telemetry pipeline and query UI in Q1. Happy to share our current schema and latency targets.',
    unread: true,
  },
  {
    name: 'Marcus Vance',
    category: 'Hiring',
    type: 'Hiring / Full-Time',
    date: '2026-12-12',
    email: 'mvance@northstar-obs.com',
    message: 'Staff Frontend Architect role on our developer observability team in Seattle—would love to chat about how you approach design systems and query editors.',
    unread: true,
  },
  {
    name: 'Priya Nair',
    category: 'General',
    type: 'General / Hello',
    date: '2026-12-09',
    email: 'priya.nair@fastmail.com',
    message: 'Loved your essay on replacing client caches with plain SQLite—quick question on WAL checkpoints when multiple tabs read concurrently.',
    unread: true,
  },
  {
    name: 'Tomasz Kowalski',
    category: 'Freelance',
    type: 'Freelance Project',
    date: '2026-11-28',
    email: 'tomasz@loomis-press.org',
    message: 'Following up on the Loomis Editorial CMS handoff—could we book a 2-day sprint in January to add keyboard shortcuts to the table block?',
    unread: false,
    replied: true,
  },
  {
    name: 'Hannah Chen',
    category: 'General',
    type: 'General / Hello',
    date: '2026-11-19',
    email: 'hannah@civic-a11y.org',
    message: 'Thank you for open-sourcing the Vireo Accessibility Auditor ruleset. Our volunteer team is using it across three municipal sites.',
    unread: false,
    replied: true,
  },
]

const filters = ['All', 'Unread', 'Freelance', 'Hiring', 'General']

export default function Inquiries() {
  const [items, setItems] = useState(initialInquiries)
  const [filter, setFilter] = useState('All')
  const [replying, setReplying] = useState(null)
  const [notice, setNotice] = useState('')

  const visibleItems = useMemo(
    () => items.filter((item) => {
      if (item.archived) return false
      if (filter === 'Unread') return item.unread
      if (filter === 'All') return true
      return item.category === filter
    }),
    [items, filter],
  )

  function updateInquiry(email, update) {
    setItems((current) => current.map((item) => item.email === email ? { ...item, ...update } : item))
  }

  function markAllRead() {
    setItems((current) => current.map((item) => ({ ...item, unread: false })))
  }

  function sendReply(event, email) {
    event.preventDefault()
    updateInquiry(email, { unread: false, replied: true })
    setReplying(null)
    setNotice('Reply sent.')
  }

  const unreadCount = items.filter((item) => item.unread && !item.archived).length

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
        <div className="inquiry-cards">
          {visibleItems.map((item) => (
            <article className={`inquiry-card${item.unread ? ' unread' : ''}`} key={item.email}>
              <div className="inquiry-card-header">
                <div className="inquiry-person">
                  <span className="avatar">{item.name.split(' ').map((part) => part[0]).join('')}</span>
                  <div><h3>{item.name}</h3><span>{item.email}</span></div>
                </div>
                <div className="inquiry-meta">
                  <Badge tone={item.category === 'Freelance' ? 'blue' : item.category === 'Hiring' ? 'gold' : 'default'}>{item.type}</Badge>
                  <time>{item.date}</time>
                </div>
              </div>
              <p className="inquiry-message">{item.message}</p>
              {item.replied && <span className="reply-status">Replied ✓</span>}
              <div className="inquiry-actions">
                <AdminButton variant="primary" onClick={() => setReplying(replying === item.email ? null : item.email)}>Reply</AdminButton>
                <AdminButton onClick={() => updateInquiry(item.email, { unread: !item.unread })}>{item.unread ? 'Mark Read' : 'Mark Unread'}</AdminButton>
                <AdminButton onClick={() => updateInquiry(item.email, { archived: true })}>Archive</AdminButton>
              </div>
              {replying === item.email && (
                <form className="reply-form" onSubmit={(event) => sendReply(event, item.email)}>
                  <label htmlFor={`reply-${item.email}`}>Direct reply</label>
                  <span>To: {item.email}</span>
                  <textarea id={`reply-${item.email}`} rows="4" required placeholder="Write your reply..." />
                  <div className="form-actions">
                    <AdminButton variant="primary" type="submit">Send Reply</AdminButton>
                    <AdminButton type="button" onClick={() => setReplying(null)}>Cancel</AdminButton>
                  </div>
                </form>
              )}
            </article>
          ))}
          {!visibleItems.length && <div className="empty-inbox"><strong>All caught up</strong><p>No inquiries match this filter right now.</p></div>}
        </div>
      </section>
    </div>
  )
}
