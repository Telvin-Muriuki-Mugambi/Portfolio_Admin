import { useCallback, useEffect, useState } from 'react'
import Addprojects from '../lib/Addprojects'
import { AdminButton, Badge, PageHeading, SectionHeading } from '../components/PageElements'
import { listResource } from '../api/admin'
import '../styles/pages/projects.css'

export default function Projects() {
  const [addingProject, setAddingProject] = useState(false)
  const [projects, setProjects] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const loadProjects = useCallback(async () => {
    try {
      setProjects(await listResource('projects'))
      setError('')
    } catch (requestError) {
      setError(requestError.message || 'Unable to load projects.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    let active = true
    listResource('projects')
      .then((items) => {
        if (active) {
          setProjects(items)
          setError('')
        }
      })
      .catch((requestError) => {
        if (active) setError(requestError.message || 'Unable to load projects.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => { active = false }
  }, [])

  if (addingProject) {
    return <Addprojects
      onBack={() => setAddingProject(false)}
      onSaved={(message) => {
        setAddingProject(false)
        setNotice(message)
        loadProjects()
      }}
    />
  }

  return (
    <div className="projects-page page-content">
      <PageHeading
        eyebrow="PORTFOLIO"
        title="Projects"
        description="Review the projects in your portfolio, or create a new case study."
        action={<AdminButton variant="primary" onClick={() => { setNotice(''); setAddingProject(true) }}>＋ Add Project</AdminButton>}
      />

      <section className="dashboard-section content-manager content-index">
        <SectionHeading title="All projects" detail={`${projects.length} projects`} />
        {notice && <p className="inline-notice" role="status">{notice}</p>}
        {loading && <p role="status">Loading projects…</p>}
        {error && <p className="inline-notice" role="alert">{error}</p>}
        {!loading && !error && <div className="content-list">
          {projects.map((project) => (
            <article className="content-row" key={project.id}>
              <span className="content-date">{project.timeline || project.created_at?.slice(0, 4) || '—'}</span>
              <div className="content-row-title">
                <strong>{project.title}</strong>
                <span>{project.project_type || project.category}</span>
              </div>
              <Badge tone={project.status === 'published' ? 'green' : 'gold'}>{project.status}</Badge>
            </article>
          ))}
          {!projects.length && <p>No projects have been created yet.</p>}
        </div>}
      </section>
    </div>
  )
}
