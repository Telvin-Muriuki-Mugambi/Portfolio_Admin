import { useState } from 'react'
import Addprojects from '../lib/Addprojects'
import { AdminButton, Badge, PageHeading, SectionHeading } from '../components/PageElements'
import '../styles/pages/projects.css'

const projects = [
  ['2026', 'Kestrel Telemetry Pipeline', 'Work Project'],
  ['2025', 'Loomis Editorial CMS', 'Client Project'],
  ['2024', 'Alder Design Tokens', 'Personal Project'],
  ['2021', 'Vireo Accessibility Auditor', 'Pro Bono Project'],
]

export default function Projects({ onNavigate }) {
  const [addingProject, setAddingProject] = useState(false)

  if (addingProject) {
    return <Addprojects onNavigate={onNavigate} onBack={() => setAddingProject(false)} />
  }

  return (
    <div className="projects-page page-content">
      <PageHeading
        eyebrow="PORTFOLIO"
        title="Projects"
        description="Review the projects in your portfolio, or create a new case study."
        action={<AdminButton variant="primary" onClick={() => setAddingProject(true)}>＋ Add Project</AdminButton>}
      />

      <section className="dashboard-section content-manager content-index">
        <SectionHeading title="All projects" detail={`${projects.length} projects`} />
        <div className="content-list">
          {projects.map(([year, title, type]) => (
            <article className="content-row" key={title}>
              <span className="content-date">{year}</span>
              <div className="content-row-title">
                <strong>{title}</strong>
                <span>{type}</span>
              </div>
              <Badge tone="green">Published</Badge>
            </article>
          ))}
        </div>
      </section>
    </div>
  )
}
