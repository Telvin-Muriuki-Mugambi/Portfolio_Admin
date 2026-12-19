# Portfolio Admin Routes

This document catalogs the routes used by the admin frontend and the API routes
the backend will need to support its current screens. The frontend is a Vite
single-page app; the page paths below are client-side routes, not API endpoints.

## Conventions

- API prefix: `/api`
- Send and receive JSON unless a route explicitly handles a file upload.
- Admin API routes require an authenticated session. The frontend sends
  same-origin cookies with `credentials: 'include'`.
- Authentication endpoints currently return `{ "user": { ... } }`. For other
  endpoints, return the resource directly (or a list for collection requests).
- Errors should use a non-2xx status and a JSON body such as
  `{ "message": "A useful explanation." }`.
- Resource IDs are opaque strings. Use ISO 8601 dates/timestamps in API
  responses; the UI can format them for display.

## Admin page routes

| Method | Path | Screen | Access |
| --- | --- | --- | --- |
| GET | `/login` | Sign in / create the initial admin account | Public |
| GET | `/` | Dashboard | Admin |
| GET | `/experience` | Professional experience manager | Admin |
| GET | `/tech-stack` | Technology stack manager | Admin |
| GET | `/projects` | Project list and project editor | Admin |
| GET | `/blog` | Blog list and essay editor | Admin |
| GET | `/newsletter` | Newsletter composer and issue list | Admin |
| GET | `/socials` | Social links manager | Admin |
| GET | `/inquiries` | Contact inquiries inbox | Admin |

Unauthenticated visitors are redirected to `/login`. After successful
authentication, the frontend navigates to `/`.

## Authentication API (implemented by the frontend)

| Method | Path | Purpose | Request body |
| --- | --- | --- | --- |
| GET | `/api/auth/session` | Check the current session | None |
| POST | `/api/auth/login` | Sign in | `{ "email": "admin@example.com", "password": "…" }` |
| POST | `/api/auth/signup` | Create the initial admin account | `{ "name": "Admin Name", "email": "admin@example.com", "password": "…" }` |
| POST | `/api/auth/logout` | End the current session | None |

Successful session, login, and signup responses must include a `user` property,
for example `{ "user": { "id": "…", "name": "Admin Name", "email": "admin@example.com" } }`.
Return `401 Unauthorized` when there is no valid session. Login should also
return `401` for invalid credentials. The frontend treats other session-check
errors as service errors. Signup should be restricted to the initial account
setup (or otherwise protected against unrestricted public account creation).

## Admin content API (to implement)

These are proposed backend routes derived from the current admin screens; aside
from the authentication routes above, the frontend currently uses local sample
data and does not call these endpoints yet.

### Dashboard

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/api/admin/dashboard` | Return summary counts, recent inquiries, recent projects/posts, and follower totals for the overview |
| PATCH | `/api/admin/settings/availability` | Update the public availability status |

Availability request: `{ "available": true }`.

### Projects

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/api/admin/projects` | List projects; support optional `status`, `type`, `page`, and `limit` query parameters |
| POST | `/api/admin/projects` | Create a project |
| GET | `/api/admin/projects/:projectId` | Get a project for editing |
| PATCH | `/api/admin/projects/:projectId` | Update a project |
| DELETE | `/api/admin/projects/:projectId` | Delete a project |

Project fields used by the editor: `title`, `slug`, `summary`, `type`
(`Client Project`, `Personal Project`, `Work Project`, or `Pro Bono Project`),
`category`, `role`, `timeline`, `year`, `techStack`, `liveUrl`, `sourceUrl`,
`featured`, `narrative` (`context`, `challenge`, `solution`, `outcome`),
`testimonial` (`quote`, `name`, `role`, `company`), `media` (image/diagram and
video embed URL), `relatedProjectIds`, `relatedBlogIds`, and `status` (`draft`
or `published`).

### Blog posts

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/api/admin/blog` | List posts; support optional `status`, `topic`, `page`, and `limit` query parameters |
| POST | `/api/admin/blog` | Create a post or draft |
| GET | `/api/admin/blog/:postId` | Get a post for editing |
| PATCH | `/api/admin/blog/:postId` | Update a post |
| DELETE | `/api/admin/blog/:postId` | Delete a post |

Post fields used by the editor: `title`, `slug`, `topic` (`Engineering`,
`Design`, or `Notes`), `publishDate`, `excerpt`, Markdown `body`,
`notifyFollowers`, `includeInRss`, `relatedProjectIds`, `relatedPostIds`, and
`status` (`draft` or `published`). Derive reading time from the body or return
it as `readingTimeMinutes`.

### Experience

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/api/admin/experience` | List timeline entries |
| POST | `/api/admin/experience` | Add a timeline entry |
| PATCH | `/api/admin/experience/:experienceId` | Update a timeline entry |
| DELETE | `/api/admin/experience/:experienceId` | Remove a timeline entry |
| PATCH | `/api/admin/experience/order` | Save the timeline order |

Entry fields: `role`, `company`, `startYear`, `endYear` (null for a current
role), `current`, and `impact`. The UI displays the year range and impact in
the public portfolio.

### Tech stack

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/api/admin/tech-stack` | List technologies grouped by category |
| POST | `/api/admin/tech-stack` | Add a technology |
| PATCH | `/api/admin/tech-stack/:technologyId` | Update a technology or its category |
| DELETE | `/api/admin/tech-stack/:technologyId` | Remove a technology |

Technology fields: `name`, `category` (`Frontend`, `Backend`,
`Infrastructure`, or `Workflow`), and `showOnHome`.

### Social links

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/api/admin/social-links` | List social links |
| POST | `/api/admin/social-links` | Add a social link |
| PATCH | `/api/admin/social-links/:socialLinkId` | Update a social link |
| DELETE | `/api/admin/social-links/:socialLinkId` | Remove a social link |

Social link fields: `label`, `description`, and `href`.

### Newsletter

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/api/admin/newsletters` | List newsletter issues; support optional `status`, `page`, and `limit` |
| POST | `/api/admin/newsletters` | Create and publish an issue or save it as a draft |
| GET | `/api/admin/newsletters/:newsletterId` | Get an issue |
| PATCH | `/api/admin/newsletters/:newsletterId` | Update an issue |
| DELETE | `/api/admin/newsletters/:newsletterId` | Delete an issue |

Issue fields: `subject`, `previewText`, Markdown `body`, and `status` (`draft`
or `published`). Set the publication date on publish. If the backend handles
delivery, return an explicit delivery result and surface failures rather than
reporting a failed send as published.

### Inquiries

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/api/admin/inquiries` | List inquiries; support optional `status`, `category`, `page`, and `limit` |
| GET | `/api/admin/inquiries/:inquiryId` | Get an inquiry |
| PATCH | `/api/admin/inquiries/:inquiryId` | Update read or archive status |
| POST | `/api/admin/inquiries/:inquiryId/replies` | Send a reply and record it |
| POST | `/api/admin/inquiries/mark-all-read` | Mark all inquiries as read |

Inquiry fields: `name`, `email`, `category` (`Freelance`, `Hiring`, or
`General`), `type`, `message`, `createdAt`, `readAt` (null when unread),
`archivedAt` (null when active), and reply history. A status update can use
`{ "read": true }` or `{ "archived": true }`. A reply request can use
`{ "body": "…" }`.

## Public portfolio API (for the portfolio site)

These read routes separate public data from admin-only management routes. They
are recommendations for integration with the public portfolio, not routes
currently called by this admin app.

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/api/public/projects` | List published projects |
| GET | `/api/public/projects/:slug` | Get a published project |
| GET | `/api/public/blog` | List published posts |
| GET | `/api/public/blog/:slug` | Get a published post |
| GET | `/api/public/experience` | Get published experience entries |
| GET | `/api/public/tech-stack` | Get technologies configured to appear publicly |
| GET | `/api/public/social-links` | Get public social links |
| POST | `/api/public/inquiries` | Submit a contact form inquiry |
| POST | `/api/public/newsletter/subscriptions` | Subscribe an email address |

Public submissions should validate input and apply suitable abuse prevention.
Only published content should be returned from public read routes.

## Media upload

The project editor accepts image and diagram files. If uploads are stored by the
backend, provide an authenticated multipart endpoint such as
`POST /api/admin/uploads` with a `file` field. Return the stored asset URL and
metadata, and validate allowed file types and size.