import { useState } from 'react'
import Addblog from '../lib/Addblog'
import { AdminButton, Badge, PageHeading, SectionHeading } from '../components/PageElements'
import '../styles/pages/blog.css'

const posts = [
  ['Draft', 'Zero-Downtime Postgres Partitioning Notes', 'Engineering'],
  ['2026-10-14', 'Designing Calm Interfaces Without Drop Shadows', 'Design · 5 min read'],
  ['2026-08-03', 'Why We Replaced Our Client Cache With Plain SQLite', 'Engineering · 7 min read'],
]

export default function Blog({ onNavigate }) {
  const [addingPost, setAddingPost] = useState(false)

  if (addingPost) {
    return <Addblog onNavigate={onNavigate} onBack={() => setAddingPost(false)} />
  }

  return (
    <div className="blog-page page-content">
      <PageHeading
        eyebrow="WRITING STUDIO"
        title="Blog"
        description="Review your drafts and published posts, or start a new essay."
        action={<AdminButton variant="primary" onClick={() => setAddingPost(true)}>＋ Add Blog</AdminButton>}
      />

      <section className="dashboard-section content-manager content-index">
        <SectionHeading title="All posts" detail={`${posts.length} posts`} />
        <div className="content-list">
          {posts.map(([date, title, topic]) => (
            <article className="content-row" key={title}>
              <span className="content-date">{date}</span>
              <div className="content-row-title">
                <strong>{title}</strong>
                <span>{topic}</span>
              </div>
              <Badge tone={date === 'Draft' ? 'gold' : 'green'}>
                {date === 'Draft' ? 'Draft' : 'Published'}
              </Badge>
            </article>
          ))}
        </div>
      </section>
    </div>
  )
}
