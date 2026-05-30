# Simple CRM — System Specification

| Field   | Value              |
|---------|--------------------|
| Version | 1.0                |
| Date    | 2026-05-30         |
| Status  | Draft              |
| Author  | Engineering Team   |

---

## Table of Contents

1. [Overview](#1-overview)
2. [System Architecture](#2-system-architecture)
3. [User Roles & Permissions](#3-user-roles--permissions)
4. [Functional Requirements](#4-functional-requirements)
5. [Data Model](#5-data-model)
6. [API Specification](#6-api-specification)
7. [Non-Functional Requirements](#7-non-functional-requirements)

---

## 1. Overview

### Purpose

Simple CRM is a lightweight customer relationship management tool designed for small sales and support teams. It provides a single place to track contacts, companies, sales deals, and interaction history without the complexity of enterprise CRM platforms.

### Target Users

Teams of 2–10 people who need shared visibility into the sales pipeline and customer interactions.

### Goals

- Centralize contact and company records
- Visualize and manage the sales pipeline via a Kanban board
- Log all customer interactions (calls, emails, meetings, notes)
- Provide a quick-glance dashboard of pipeline health

### Out of Scope (v1)

- Email or calendar sync
- Mobile applications
- Custom fields or workflows
- Integrations with third-party services (Slack, HubSpot, Salesforce, etc.)
- Reporting or analytics beyond the dashboard stats

---

## 2. System Architecture

### Component Overview

```
┌─────────────────────┐        ┌──────────────────────┐        ┌───────────────────┐
│   Browser Client    │──────▶ │    API Server        │──────▶ │   PostgreSQL DB   │
│                     │        │                      │        │   (via Supabase)  │
│  React 18 + Vite    │  HTTP  │  Node.js + Express   │  SQL   │                   │
│  Tailwind CSS       │◀────── │  JWT Auth Middleware  │◀────── │  Row-Level        │
│  TanStack Query     │        │  REST Endpoints      │        │  Security (RLS)   │
│  dnd-kit            │        │                      │        │                   │
└─────────────────────┘        └──────────────────────┘        └───────────────────┘
     Port 5173                       Port 3001                      Port 5432
```

In development, Vite proxies all `/api` requests to the Express server, so the browser only communicates with one origin.

### Tech Stack

| Layer        | Technology                                                    |
|--------------|---------------------------------------------------------------|
| Frontend     | React 18, Vite, Tailwind CSS, TanStack React Query, dnd-kit  |
| Backend      | Node.js, Express                                              |
| Auth         | JWT access token (15 min TTL) + refresh token (7 day TTL, httpOnly cookie) |
| Database     | PostgreSQL via Supabase (RLS enabled)                         |
| API Proxy    | Vite dev proxy (`/api` → `http://localhost:3001`)             |

### Environment Variables

| Variable                   | Description                                  | Example                                           |
|----------------------------|----------------------------------------------|---------------------------------------------------|
| `NODE_ENV`                 | Runtime environment                          | `development`                                     |
| `PORT`                     | Express server port                          | `3001`                                            |
| `DATABASE_URL`             | PostgreSQL connection string                 | `postgresql://crm:crm_secret@localhost:5432/simple_crm` |
| `JWT_SECRET`               | Secret for signing access tokens             | (random 256-bit string)                           |
| `JWT_EXPIRES_IN`           | Access token TTL                             | `15m`                                             |
| `REFRESH_TOKEN_SECRET`     | Secret for signing refresh tokens            | (random 256-bit string, different from above)     |
| `REFRESH_TOKEN_EXPIRES_IN` | Refresh token TTL                            | `7d`                                              |
| `CLIENT_ORIGIN`            | Allowed CORS origin                          | `http://localhost:5173`                           |

### Local Development Setup

```bash
# 1. Start PostgreSQL
docker compose up -d

# 2. Run database migrations
cd server && npx prisma migrate dev

# 3. Start the API server
cd server && npm run dev        # http://localhost:3001

# 4. Start the frontend dev server
cd client && npm run dev        # http://localhost:5173
```

---

## 3. User Roles & Permissions

| Capability                          | ADMIN | MEMBER |
|-------------------------------------|-------|--------|
| Read any contact / company / deal   | ✓     | ✓      |
| Create contacts / companies / deals | ✓     | ✓      |
| Edit own records                    | ✓     | ✓      |
| Edit others' records                | ✓     | ✗      |
| Delete own records                  | ✓     | ✓      |
| Delete others' records              | ✓     | ✗      |
| Manage user accounts                | ✓     | ✗      |

Ownership is determined by the `owner_id` (contacts, companies, deals) or `user_id` (activities) column. Permissions are enforced both at the API layer and via Supabase row-level security policies at the database layer.

---

## 4. Functional Requirements

### 4.1 Authentication

| # | Requirement |
|---|-------------|
| AUTH-1 | A visitor can register with name, email, and password. On success, a profile is created and tokens are issued. |
| AUTH-2 | A registered user can log in with email and password. On success, an access token is returned in the response body and a refresh token is set in an httpOnly cookie. |
| AUTH-3 | A logged-in user can log out. The refresh token cookie is cleared and the token is invalidated server-side. |
| AUTH-4 | When an access token expires, the client automatically requests a new one using the refresh token cookie (silent re-auth). |
| AUTH-5 | All API routes except `/api/auth/login`, `/api/auth/register`, and `/api/auth/refresh` require a valid access token. |

### 4.2 Contacts

| # | Requirement |
|---|-------------|
| CON-1 | Users can view a paginated list of all contacts (default 20 per page). |
| CON-2 | The contacts list supports full-text search by first name, last name, or email. |
| CON-3 | Users can create a contact with: first name (required), last name (required), email (required, unique), phone, title, and optional company association. |
| CON-4 | Users can view a contact detail page showing all fields, linked deals, and a chronological activity timeline. |
| CON-5 | The contact's owner or any ADMIN can edit all contact fields. |
| CON-6 | The contact's owner or any ADMIN can delete a contact. Deletion nulls `contact_id` on linked deals; owned activities are cascade-deleted. |

### 4.3 Companies

| # | Requirement |
|---|-------------|
| COM-1 | Users can view a paginated list of companies with contact count and deal count displayed per row. |
| COM-2 | The companies list supports search by company name. |
| COM-3 | Users can create a company with: name (required), website, industry, phone, and address. |
| COM-4 | Users can view a company detail page showing all fields, associated contacts, and associated deals. |
| COM-5 | The company's owner or any ADMIN can edit all company fields. |
| COM-6 | The company's owner or any ADMIN can delete a company. |

### 4.4 Deals / Pipeline

| # | Requirement |
|---|-------------|
| DEAL-1 | The pipeline view displays deals as a Kanban board with six columns: LEAD, QUALIFIED, PROPOSAL, NEGOTIATION, WON, LOST. |
| DEAL-2 | Each column header shows the deal count and total value of deals in that stage. |
| DEAL-3 | Users can drag and drop a deal card between columns to update its stage. |
| DEAL-4 | Users can create a deal with: title (required), value, stage, expected close date, optional contact, and optional company. |
| DEAL-5 | Users can view a deal detail page with full info, quick stage-change buttons, and an activity timeline. |
| DEAL-6 | The deal's owner or any ADMIN can edit deal fields or delete the deal. |

### 4.5 Activities

| # | Requirement |
|---|-------------|
| ACT-1 | Users can view a paginated list of all activities, filterable by type (CALL, EMAIL, MEETING, NOTE). |
| ACT-2 | Users can log an activity with: type (required), subject (required), body, activity date, and optional links to a contact and/or deal. |
| ACT-3 | Activities associated with a contact appear on that contact's detail page timeline. |
| ACT-4 | Activities associated with a deal appear on that deal's detail page timeline. |
| ACT-5 | The activity's creator or any ADMIN can edit or delete an activity. |

### 4.6 Dashboard

| # | Requirement |
|---|-------------|
| DASH-1 | The dashboard displays four summary stats: total contacts, total companies, count of open deals (not WON or LOST), and total pipeline value of open deals. |
| DASH-2 | The dashboard shows the 10 most recent activities across all users. |
| DASH-3 | The dashboard shows the 5 most recently updated deals with their stage badge and value. |

---

## 5. Data Model

### Entity Relationship Summary

```
auth.users ◀── profiles
                  │
       ┌──────────┼──────────┐
       ▼          ▼          ▼
  companies    contacts    deals
       │          │    ╲    ╱│
       └──────────┘     ╲  ╱ │
                    activities
```

- A contact optionally belongs to one company.
- A deal optionally references one contact and one company.
- An activity optionally references one contact and/or one deal.

### profiles

| Column       | Type        | Constraints            |
|--------------|-------------|------------------------|
| `id`         | UUID        | PK, FK → `auth.users`  |
| `name`       | text        | NOT NULL               |
| `role`       | enum        | ADMIN \| MEMBER, DEFAULT MEMBER |
| `created_at` | timestamptz | DEFAULT now()          |

A database trigger auto-creates a profile row when a new `auth.users` record is inserted.

### companies

| Column       | Type        | Constraints            |
|--------------|-------------|------------------------|
| `id`         | UUID        | PK, DEFAULT gen_random_uuid() |
| `name`       | text        | NOT NULL               |
| `website`    | text        |                        |
| `industry`   | text        |                        |
| `phone`      | text        |                        |
| `address`    | text        |                        |
| `owner_id`   | UUID        | FK → `profiles.id`     |
| `created_at` | timestamptz | DEFAULT now()          |
| `updated_at` | timestamptz | DEFAULT now()          |

### contacts

| Column       | Type        | Constraints                   |
|--------------|-------------|-------------------------------|
| `id`         | UUID        | PK, DEFAULT gen_random_uuid() |
| `first_name` | text        | NOT NULL                      |
| `last_name`  | text        | NOT NULL                      |
| `email`      | text        | UNIQUE, NOT NULL              |
| `phone`      | text        |                               |
| `title`      | text        |                               |
| `company_id` | UUID        | FK → `companies.id`, nullable |
| `owner_id`   | UUID        | FK → `profiles.id`            |
| `created_at` | timestamptz | DEFAULT now()                 |
| `updated_at` | timestamptz | DEFAULT now()                 |

### deals

| Column                | Type        | Constraints                                                    |
|-----------------------|-------------|----------------------------------------------------------------|
| `id`                  | UUID        | PK, DEFAULT gen_random_uuid()                                  |
| `title`               | text        | NOT NULL                                                       |
| `value`               | numeric     |                                                                |
| `stage`               | enum        | LEAD \| QUALIFIED \| PROPOSAL \| NEGOTIATION \| WON \| LOST   |
| `expected_close_date` | date        |                                                                |
| `contact_id`          | UUID        | FK → `contacts.id`, nullable                                   |
| `company_id`          | UUID        | FK → `companies.id`, nullable                                  |
| `owner_id`            | UUID        | FK → `profiles.id`                                             |
| `created_at`          | timestamptz | DEFAULT now()                                                  |
| `updated_at`          | timestamptz | DEFAULT now()                                                  |

### activities

| Column          | Type        | Constraints                                        |
|-----------------|-------------|----------------------------------------------------|
| `id`            | UUID        | PK, DEFAULT gen_random_uuid()                      |
| `type`          | enum        | CALL \| EMAIL \| MEETING \| NOTE                   |
| `subject`       | text        | NOT NULL                                           |
| `body`          | text        |                                                    |
| `activity_date` | timestamptz |                                                    |
| `contact_id`    | UUID        | FK → `contacts.id`, nullable                       |
| `deal_id`       | UUID        | FK → `deals.id`, nullable                          |
| `user_id`       | UUID        | FK → `profiles.id`                                 |
| `created_at`    | timestamptz | DEFAULT now()                                      |

---

## 6. API Specification

All endpoints are prefixed with `/api`. Every request (except auth endpoints noted below) must include:

```
Authorization: Bearer <accessToken>
```

Responses use `Content-Type: application/json`. Errors follow the format:

```json
{ "error": "Human-readable message", "code": "OPTIONAL_ERROR_CODE" }
```

**HTTP status codes used:**

| Code | Meaning           |
|------|-------------------|
| 200  | OK                |
| 201  | Created           |
| 204  | No Content        |
| 400  | Bad Request       |
| 401  | Unauthorized      |
| 403  | Forbidden         |
| 404  | Not Found         |
| 409  | Conflict (duplicate email, etc.) |
| 500  | Internal Server Error |

---

### 6.1 Auth

No `Authorization` header required for these endpoints.

#### `POST /api/auth/register`

```
Body:   { "name": string, "email": string, "password": string }
201:    { "user": User, "accessToken": string }
409:    Email already registered
```

#### `POST /api/auth/login`

```
Body:   { "email": string, "password": string }
200:    { "user": User, "accessToken": string }
        Sets-Cookie: refreshToken=<token>; HttpOnly; SameSite=Strict; Path=/api/auth/refresh
401:    Invalid credentials
```

#### `POST /api/auth/logout`

```
200:    {}
        Clears refreshToken cookie
```

#### `POST /api/auth/refresh`

```
Reads:  refreshToken cookie
200:    { "accessToken": string }
401:    Missing or expired refresh token
```

#### `GET /api/auth/me`

```
200:    User
401:    Not authenticated
```

**User object:**
```json
{ "id": "uuid", "name": "string", "email": "string", "role": "ADMIN|MEMBER" }
```

---

### 6.2 Contacts

#### `GET /api/contacts`

```
Query:  q (string, optional), page (int, default 1), limit (int, default 20)
200:    { "data": Contact[], "total": int, "page": int }
```

#### `GET /api/contacts/:id`

```
200:    Contact & { deals: Deal[], activities: Activity[] }
404:    Contact not found
```

#### `POST /api/contacts`

```
Body:   { first_name, last_name, email, phone?, title?, company_id? }
201:    Contact
400:    Validation error
409:    Email already exists
```

#### `PUT /api/contacts/:id`

```
Body:   Partial<Contact fields>
200:    Contact
403:    Not owner or admin
404:    Contact not found
```

#### `DELETE /api/contacts/:id`

```
204:    (empty)
403:    Not owner or admin
404:    Contact not found
```

**Contact object:**
```json
{
  "id": "uuid",
  "first_name": "string",
  "last_name": "string",
  "email": "string",
  "phone": "string|null",
  "title": "string|null",
  "company_id": "uuid|null",
  "owner_id": "uuid",
  "created_at": "ISO8601",
  "updated_at": "ISO8601"
}
```

---

### 6.3 Companies

#### `GET /api/companies`

```
Query:  q (string, optional), page (int, default 1), limit (int, default 20)
200:    { "data": Company[] (with contactCount, dealCount), "total": int, "page": int }
```

#### `GET /api/companies/:id`

```
200:    Company & { contacts: Contact[], deals: Deal[] }
404:    Company not found
```

#### `POST /api/companies`

```
Body:   { name, website?, industry?, phone?, address? }
201:    Company
```

#### `PUT /api/companies/:id`

```
Body:   Partial<Company fields>
200:    Company
403:    Not owner or admin
```

#### `DELETE /api/companies/:id`

```
204:    (empty)
403:    Not owner or admin
```

---

### 6.4 Deals

#### `GET /api/deals`

```
Query:  limit (int, optional)
200:    Deal[]
```

#### `GET /api/deals/:id`

```
200:    Deal & { activities: Activity[] }
404:    Deal not found
```

#### `POST /api/deals`

```
Body:   { title, value?, stage, contact_id?, company_id?, expected_close_date? }
201:    Deal
```

#### `PUT /api/deals/:id`

```
Body:   Partial<Deal fields>
200:    Deal
403:    Not owner or admin
```

#### `PATCH /api/deals/:id/stage`

```
Body:   { "stage": "LEAD|QUALIFIED|PROPOSAL|NEGOTIATION|WON|LOST" }
200:    Deal
403:    Not owner or admin
```

#### `DELETE /api/deals/:id`

```
204:    (empty)
403:    Not owner or admin
```

**Deal object:**
```json
{
  "id": "uuid",
  "title": "string",
  "value": "number|null",
  "stage": "LEAD|QUALIFIED|PROPOSAL|NEGOTIATION|WON|LOST",
  "expected_close_date": "YYYY-MM-DD|null",
  "contact_id": "uuid|null",
  "company_id": "uuid|null",
  "owner_id": "uuid",
  "created_at": "ISO8601",
  "updated_at": "ISO8601"
}
```

---

### 6.5 Activities

#### `GET /api/activities`

```
Query:  type (CALL|EMAIL|MEETING|NOTE, optional), page (int, default 1), limit (int, default 20)
200:    { "data": Activity[], "total": int, "page": int }
```

#### `POST /api/activities`

```
Body:   { type, subject, body?, activity_date?, contact_id?, deal_id? }
201:    Activity
```

#### `PUT /api/activities/:id`

```
Body:   Partial<Activity fields>
200:    Activity
403:    Not creator or admin
```

#### `DELETE /api/activities/:id`

```
204:    (empty)
403:    Not creator or admin
```

**Activity object:**
```json
{
  "id": "uuid",
  "type": "CALL|EMAIL|MEETING|NOTE",
  "subject": "string",
  "body": "string|null",
  "activity_date": "ISO8601|null",
  "contact_id": "uuid|null",
  "deal_id": "uuid|null",
  "user_id": "uuid",
  "created_at": "ISO8601"
}
```

---

### 6.6 Dashboard

#### `GET /api/dashboard`

```
200:
{
  "contactCount": int,
  "companyCount": int,
  "openDealsCount": int,
  "pipelineValue": number,
  "recentActivities": Activity[],   // last 10
  "recentDeals": Deal[]             // last 5 by updated_at
}
```

---

## 7. Non-Functional Requirements

### Security

| Requirement | Detail |
|-------------|--------|
| Password storage | Hashed with bcrypt (cost factor ≥ 12) before storage |
| JWT secrets | Stored in environment variables, never committed to source control |
| Refresh token cookie | `HttpOnly`, `SameSite=Strict`, scoped to `/api/auth/refresh` |
| CORS | Restricted to `CLIENT_ORIGIN` environment variable value |
| Row-level security | Supabase RLS policies enforce ownership at the database layer as a second line of defense |
| Input validation | All incoming request bodies validated server-side before processing |

### Performance

| Requirement | Detail |
|-------------|--------|
| API response time | p95 < 500 ms for all list endpoints under normal load |
| Client-side caching | TanStack React Query caches all GET responses; stale-while-revalidate avoids unnecessary re-fetches |
| Pagination | All list endpoints paginate at 20 items per page by default; clients may adjust via `limit` parameter |

### Scalability

| Requirement | Detail |
|-------------|--------|
| Stateless API | No server-side session state; JWTs allow horizontal scaling of the API server |
| Database connections | Supabase manages connection pooling |

### Reliability

| Requirement | Detail |
|-------------|--------|
| Availability target | No formal SLA in v1; local development environment only |
| Error responses | All API errors return a structured JSON error object with an appropriate HTTP status code |

### Browser Support

Modern evergreen browsers: Chrome, Firefox, Safari, and Edge (latest two stable versions each). Internet Explorer is not supported.

### Accessibility

Tailwind CSS base styles provide basic accessible defaults. No formal WCAG conformance target is defined for v1.
