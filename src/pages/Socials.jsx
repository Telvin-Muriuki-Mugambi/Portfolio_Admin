import { useEffect, useState } from 'react'
import '../styles/pages/socials.css'
import { AdminButton, PageHeading, SectionHeading } from '../components/PageElements'
import { createResource, deleteResource, listResource } from '../api/admin'

const defaultDescriptions = {
  GitHub: 'Code repositories and open-source work',
  LinkedIn: 'Professional experience and career background',
  X: 'Short-form notes and conversations',
}

export default function Socials() {
  const [links, setLinks] = useState([])
  const [addingLink, setAddingLink] = useState(false)
  const [label, setLabel] = useState('')
  const [description, setDescription] = useState('')
  const [href, setHref] = useState('')
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    listResource('socials')
      .then((items) => {
        if (active) {
          setLinks(items)
          setError('')
        }
      })
      .catch((requestError) => {
        if (active) setError(requestError.message || 'Unable to load social links.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => { active = false }
  }, [])

  function updateLabel(value) {
    setLabel(value)
    if (defaultDescriptions[value] && !description) {
      setDescription(defaultDescriptions[value])
    }
  }

  async function addSocialLink(event) {
    event.preventDefault()
    const newLink = { label: label.trim(), description: description.trim(), href: href.trim() }
    if (links.some((link) => link.label.toLowerCase() === newLink.label.toLowerCase())) {
      setNotice(`${newLink.label} is already in your social links.`)
      return
    }

    setError('')
    try {
      const created = await createResource('socials', newLink)
      setLinks((current) => [...current, created])
      setLabel('')
      setDescription('')
      setHref('')
      setAddingLink(false)
      setNotice(`${newLink.label} added to your social links.`)
    } catch (requestError) {
      setError(requestError.message || 'Unable to add this social link.')
    }
  }

  async function removeSocialLink(link) {
    setError('')
    try {
      await deleteResource('socials', link.id)
      setLinks((current) => current.filter((item) => item.id !== link.id))
      setNotice(`${link.label} removed from your social links.`)
    } catch (requestError) {
      setError(requestError.message || `Unable to remove ${link.label}.`)
    }
  }

  return (
    <div className="socials-page page-content">
      <PageHeading
        eyebrow="PROFILE"
        title="Socials"
        description="Manage the text links visitors use to find you around the web."
        action={
          <AdminButton variant="primary" onClick={() => { setAddingLink(true); setNotice('') }}>
            ＋ Add Social Link
          </AdminButton>
        }
      />

      <section className="dashboard-section content-manager socials-manager">
        <SectionHeading title="Social links" detail={`${links.length} links`} />
        {notice && <p className="inline-notice" role="status">{notice}</p>}
        {error && <p className="inline-notice" role="alert">{error}</p>}
        {loading && <p role="status">Loading social links…</p>}
        {links.length ? (
          <div className="social-link-list">
            {links.map((link) => (
              <article className="social-link-row" key={link.id}>
                <div className="social-link-copy">
                  <a href={link.href || link.url} target="_blank" rel="noreferrer">{link.label}</a>
                  <p>{link.description}</p>
                  <span>{link.href || link.url}</span>
                </div>
                <AdminButton
                  className="social-remove-button"
                  aria-label={`Remove ${link.label}`}
                  onClick={() => removeSocialLink(link)}
                >
                  Remove
                </AdminButton>
              </article>
            ))}
          </div>
        ) : !loading && !error ? (
          <p className="social-empty-state">No social links yet. Add one to show it on your profile.</p>
        ) : null}
      </section>

      {addingLink && (
        <section className="dashboard-section panel social-add-panel">
          <SectionHeading title="Add social link" />
          <form className="social-add-form" onSubmit={addSocialLink}>
            <label className="field">
              <span>Social network</span>
              <input
                list="social-network-options"
                value={label}
                onChange={(event) => updateLabel(event.target.value)}
                placeholder="e.g. Mastodon"
                required
              />
              <datalist id="social-network-options">
                <option value="GitHub" />
                <option value="LinkedIn" />
                <option value="X" />
              </datalist>
            </label>
            <label className="field">
              <span>Link URL</span>
              <input
                type="url"
                value={href}
                onChange={(event) => setHref(event.target.value)}
                placeholder="https://"
                required
              />
            </label>
            <label className="field social-description-field">
              <span>Description</span>
              <input
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                placeholder="What visitors can find there"
                required
              />
            </label>
            <div className="form-actions social-form-actions">
              <AdminButton variant="primary" type="submit">Add Link</AdminButton>
              <AdminButton type="button" onClick={() => setAddingLink(false)}>Cancel</AdminButton>
            </div>
          </form>
        </section>
      )}
    </div>
  )
}
