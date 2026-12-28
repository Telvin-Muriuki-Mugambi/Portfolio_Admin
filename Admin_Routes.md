# Portfolio Admin API

This document describes the Flask backend contract used by the Admin frontend.
The backend runs at `http://127.0.0.1:5001` during local development. Vite
proxies `/api` requests to it, so browser requests remain same-origin locally.

Set `VITE_API_BASE_URL` to the backend API root (including `/api`) when hosting
the frontend without that development proxy. For example:

```text
VITE_API_BASE_URL=https://api.example.com/api
```

## Authentication

- `POST /api/auth/login` accepts `{ "email": "...", "password": "..." }`.
- A successful response contains `{ "access_token": "..." }`.
- Admin requests send `Authorization: Bearer <access_token>`.
- The token is saved in browser local storage. A dashboard request checks
  stored tokens when the app starts; a `401` clears the token and returns to
  the sign-in screen.
- There are no session, signup, or logout endpoints. Create the initial admin
  by running `pipenv run python scripts/seed_initial_data.py` in the backend
  repository. Signing out clears the token in the frontend.

## Admin resources

All resource endpoints require the bearer token and use the `/api/admin`
prefix. The API serializes resource fields as `snake_case`.

| Resource | Collection endpoint |
| --- | --- |
| Projects | `/projects` |
| Blog posts | `/blogs` (also `/blog`) |
| Case studies | `/case-studies` |
| Experience | `/experiences` (also `/experience`) |
| Technology stack | `/tech-stack` |
| Social links | `/socials` (also `/social-links`) |
| Testimonials | `/testimonials` |
| Media | `/media` |
| Inquiries | `/inquiries` |
| Followers | `/followers` |
| Newsletters | `/newsletters` |

Each resource supports `GET` collection, `POST` create, `GET` by ID, `PATCH`
partial update, `PUT` full update, and `DELETE` by ID. Collection requests
accept `page` and `limit` (default 1 and 50; maximum 100), and applicable
`status`, `category`, `topic`, and `type` filters. Collection responses are
JSON arrays, except `/tech-stack`, which groups technology objects by category.
Successful deletes return `204 No Content`.

### Additional endpoints

| Method | Endpoint | Purpose |
| --- | --- | --- |
| GET | `/api/admin/dashboard` | Dashboard counts and recent activity |
| PATCH | `/api/admin/experiences/order` | Save experience order using `{ "ids": [...] }` |
| PATCH | `/api/admin/inquiries/mark-all-read` | Mark all inquiries as read |
| POST | `/api/admin/inquiries/:id/replies` | Send a reply |
| POST | `/api/admin/projects/:id/publish` | Publish a project |
| POST | `/api/admin/blogs/:id/publish` (also `/blog/:id/publish`) | Publish a blog post |
| POST | `/api/admin/newsletters/:id/publish` | Publish a newsletter |

| Method | Endpoint | Purpose |
| --- | --- | --- |
| PUT / DELETE | `/api/admin/projects/:id/blogs/:blogId` | Link or unlink a blog |
| PUT / DELETE | `/api/admin/projects/:id/tech-stack/:technologyId` | Link or unlink a technology |
| PUT / DELETE | `/api/admin/projects/:id/media/:mediaId` | Link or unlink project media |
| PATCH | `/api/admin/projects/:id/media/:mediaId` | Set media `display_order` |
| PUT / DELETE | `/api/admin/blogs/:id/media/:mediaId` | Link or unlink blog media |
| PATCH | `/api/admin/blogs/:id/media/:mediaId` | Set media `display_order` |

A testimonial belongs to at most one project. Link it by sending `project_id` to
`PATCH /api/admin/testimonials/:id`, or `null` to unlink it.

Newsletter and inquiry-reply delivery are not configured; those operations
return `501 Not Implemented` rather than reporting false success.

## Response examples

Login:

```json
{ "access_token": "<JWT>" }
```

Project:

```json
{
  "id": "<uuid>",
  "title": "Portfolio API",
  "slug": "portfolio-api",
  "summary": "...",
  "timeline": "2026",
  "content": "...",
  "project_type": "Personal Project",
  "category": "Backend",
  "live_url": null,
  "repo_url": null,
  "status": "draft",
  "is_featured": false,
  "published_at": null,
  "created_at": "<ISO-8601>",
  "updated_at": "<ISO-8601>",
  "tech_stack": [],
  "case_study": null,
  "media": [],
  "blogs": [],
  "testimonials": []
}
```

Blog post:

```json
{
  "id": "<uuid>",
  "title": "Example",
  "slug": "example",
  "excerpt": "...",
  "content": "Markdown body",
  "topic": "Engineering",
  "read_time_minutes": 5,
  "status": "draft",
  "published_at": null,
  "created_at": "<ISO-8601>",
  "updated_at": "<ISO-8601>",
  "projects": [],
  "media": []
}
```

Dashboard responses contain `counts`, `recentInquiries`, `recentProjects`, and
`recentBlogs`. Error responses use an envelope such as
`{ "error": { "code": "UNAUTHORIZED", "message": "Authentication is required." } }`.

## Frontend routes

These are client-side Admin screens, not backend endpoints:

`/login`, `/`, `/experience`, `/tech-stack`, `/projects`, `/testimonials`, `/blog`,
`/newsletter`, `/socials`, and `/inquiries`.
