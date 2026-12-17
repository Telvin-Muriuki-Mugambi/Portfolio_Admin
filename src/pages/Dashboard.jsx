import { useState } from 'react'
import '../styles/pages/dashboard.css'
import { AdminButton, Badge, PageHeading, SectionHeading } from '../components/PageElements'

const initialMessages = [
  {
    name: 'Elena Rostova',
    type: 'Freelance Project',
    date: '2026-12-14',
    text: 'Looking for a staff-level engineer to audit our PostgreSQL telemetry pipeline and query UI in Q1.',
  },
  {
    name: 'Marcus Vance',
    type: 'Hiring / Full-Time',
    date: '2026-12-12',
    text: 'Staff Frontend Architect role on our developer observability team in Seattle—would love to chat.',
  },
  {
    name: 'Priya Nair',
    type: 'General / Hello',
    date: '2026-12-09',
    text: 'Loved your essay on replacing client caches with plain SQLite—quick question on WAL checkpoints.',
  },
]

const projects = [
  ['2026', 'Kestrel Telemetry Pipeline', 'Work Project'],
  ['2025', 'Loomis Editorial CMS', 'Client Project'],
  ['2024', 'Alder Design Tokens', 'Personal Project'],
  ['2021', 'Vireo Accessibility Auditor', 'Pro Bono Project'],
]

const writing = [
  ['Draft', 'Zero-Downtime Postgres Partitioning Notes', 'Draft'],
  ['2026-10-14', 'Designing Calm Interfaces Without Drop Shadows', 'Published'],
  ['2026-08-03', 'Why We Replaced Our Client Cache With Plain SQLite', 'Published'],
]

export default function Dashboard({ onNavigate }) {
  const [available, setAvailable] = useState(true)
  const [readMessages, setReadMessages] = useState([])
  const [contentTab, setContentTab] = useState('Projects')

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

      <section className={`availability-banner${available ? '' : ' unavailable'}`}>
        <div className="availability-copy">
          <span className={`status-dot${available ? '' : ' muted'}`} />
          <div>
            <strong>Public status</strong>
            <p>{available ? 'Available for select freelance projects & engineering roles' : 'Not currently available for new opportunities'}</p>
          </div>
        </div>
        <AdminButton onClick={() => setAvailable((value) => !value)}>
          {available ? 'Pause availability' : 'Resume availability'}
        </AdminButton>
      </section>

      <section className="stat-grid" aria-label="Portfolio statistics">
        <article className="stat-card">
          <span className="stat-label">PROJECTS</span>
          <strong>6</strong>
          <span>4 Work · 1 Client · 1 Tool</span>
        </article>
        <article className="stat-card">
          <span className="stat-label">PUBLISHED ESSAYS</span>
          <strong>6</strong>
          <span>2 drafts in progress</span>
        </article>
        <article className="stat-card">
          <span className="stat-label">UNREAD INQUIRIES</span>
          <strong>3</strong>
          <span>2 Freelance · 1 Hiring</span>
        </article>
        <article className="stat-card">
          <span className="stat-label">FOLLOWERS</span>
          <strong>418</strong>
          <span className="positive">+19 this month</span>
        </article>
      </section>

      <section className="dashboard-section">
        <SectionHeading
          title="Recent inquiries"
          detail="Response target: 1–2 business days"
          action={<a className="text-link" href="/inquiries" onClick={(event) => onNavigate(event, '/inquiries')}>View inbox →</a>}
        />
        <div className="inquiry-preview-list">
          {initialMessages.map((message, index) => {
            const isRead = readMessages.includes(index)
            return (
              <article className={`inquiry-preview${isRead ? ' is-read' : ''}`} key={message.name}>
                <div className="inquiry-preview-top">
                  <div>
                    <strong>{message.name}</strong>
                    <Badge tone={isRead ? 'default' : 'blue'}>{message.type}</Badge>
                  </div>
                  <time>{message.date}</time>
                </div>
                <p>{message.text}</p>
                <button
                  type="button"
                  className="inline-action"
                  onClick={() => setReadMessages((current) => isRead ? current.filter((item) => item !== index) : [...current, index])}
                >
                  {isRead ? 'Mark Unread' : 'Mark Read'}
                </button>
              </article>
            )
          })}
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
              {tab} <span>({tab === 'Projects' ? 6 : 8})</span>
            </button>
          ))}
        </div>
        <div className="content-list">
          {(contentTab === 'Projects' ? projects : writing).map(([date, title, type]) => (
            <article className="content-row" key={title}>
              <span className="content-date">{date}</span>
              <div className="content-row-title">
                <strong>{title}</strong>
                <span>{type}</span>
              </div>
              <Badge tone={type === 'Draft' ? 'gold' : 'green'}>{type === 'Draft' ? 'Draft' : 'Published'}</Badge>
              <button type="button" className="inline-action">{type === 'Draft' ? 'Edit' : 'Preview ↗'}</button>
            </article>
          ))}
        </div>
      </section>
    </div>
  )
}
