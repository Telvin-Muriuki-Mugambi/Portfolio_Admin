import '../styles/components/sidenav.css'
import ViewWeekOutlinedIcon from '@mui/icons-material/ViewWeekOutlined';
import WorkHistoryOutlinedIcon from '@mui/icons-material/WorkHistoryOutlined';
import CodeOutlinedIcon from '@mui/icons-material/CodeOutlined';
import FolderCopyOutlinedIcon from '@mui/icons-material/FolderCopyOutlined';
import FormatQuoteOutlinedIcon from '@mui/icons-material/FormatQuoteOutlined';
import AssignmentOutlinedIcon from '@mui/icons-material/AssignmentOutlined';
import CampaignOutlinedIcon from '@mui/icons-material/CampaignOutlined';
import ShareOutlinedIcon from '@mui/icons-material/ShareOutlined';
import MailOutlinedIcon from '@mui/icons-material/MailOutlined';

const links = [
  { label: 'Overview', path: '/', id: 'dashboard', Icon: ViewWeekOutlinedIcon },
  { label: 'Experience', path: '/experience', id: 'experience', Icon: WorkHistoryOutlinedIcon },
  { label: 'Tech Stack', path: '/tech-stack', id: 'tech-stack', Icon: CodeOutlinedIcon },
  { label: 'Projects', path: '/projects', id: 'projects', Icon: FolderCopyOutlinedIcon },
  { label: 'Testimonials', path: '/testimonials', id: 'testimonials', Icon: FormatQuoteOutlinedIcon },
  { label: 'Blog', path: '/blog', id: 'blog', Icon: AssignmentOutlinedIcon },
  { label: 'Newsletter', path: '/newsletter', id: 'newsletter', Icon: CampaignOutlinedIcon },
  { label: 'Socials', path: '/socials', id: 'socials', Icon: ShareOutlinedIcon },
  { label: 'Inquiries', path: '/inquiries', id: 'inquiries', Icon: MailOutlinedIcon },
]

export default function SideNav({
  activePage,
  mobileOpen,
  onNavigate,
  onClose,
  onLogout,
  logoutError,
  unreadInquiryCount,
  inquiryCountError,
}) {
  return (
    <aside className={`side-nav${mobileOpen ? ' side-nav-open' : ''}`}>
      <div className="side-nav-brand">
        <a href="/" className="brand-name" onClick={(event) => onNavigate(event, '/')}>
          Telvin Muriuki
        </a>
        <span className="brand-label">ADMIN</span>
        <button className="icon-button side-nav-close" type="button" aria-label="Close navigation" onClick={onClose}>
          <span className="material-symbols-outlined">close</span>
        </button>
      </div>
      <nav className="side-nav-links" aria-label="Admin navigation">
        {links.map(({ label, path, id, Icon }) => (
          <a
            key={id}
            href={path}
            className={`side-nav-link${activePage === id ? ' active' : ''}`}
            aria-current={activePage === id ? 'page' : undefined}
            onClick={(event) => onNavigate(event, path)}
          >
            <Icon aria-hidden="true" />
            <span>{label}</span>
            {id === 'inquiries' && unreadInquiryCount !== null && (
              <span className="nav-count" aria-label={`${unreadInquiryCount} unread inquiries`}>
                {unreadInquiryCount}
              </span>
            )}
          </a>
        ))}
      </nav>
      <a className="view-site-link" href="https://telvin-muriuki-mugambi.github.io/Muriuki_Telvin_Davis_Mugambi_Portfolio/">
        <span>View Site</span>
        <span aria-hidden="true">↗</span>
      </a>
      {logoutError && <p className="side-nav-error" role="alert">{logoutError}</p>}
      {inquiryCountError && <p className="side-nav-error" role="alert">{inquiryCountError}</p>}
      <button className="side-nav-logout" type="button" onClick={onLogout}>Sign out</button>
    </aside>
  )
}