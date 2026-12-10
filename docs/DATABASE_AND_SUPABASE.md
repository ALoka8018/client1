# Database Schema, Design Guide & Supabase Flow

This document explains the PostgreSQL/Prisma database schema ([`packages/database/prisma/schema.prisma`](../packages/database/prisma/schema.prisma)), provides a ready-to-paste **DBML** diagram for [dbdiagram.io](https://dbdiagram.io/d), details every table and column, and documents the end-to-end **Supabase** authentication and database flow.

---

## 1. DBML Schema for `dbdiagram.io`

Copy and paste this block directly into **[dbdiagram.io](https://dbdiagram.io/d)**:

```dbml
// Seepage Leakage All Solutions (plumbingAllSolution) — PostgreSQL Schema for dbdiagram.io

// ---------- Enums ----------

Enum UserRole {
  CUSTOMER
  TECHNICIAN
  ADMIN
  SUPER_ADMIN
}

Enum PropertyType {
  RESIDENTIAL
  COMMERCIAL
  INDUSTRIAL
  INFRASTRUCTURE
}

Enum BookingStatus {
  REQUESTED
  CONFIRMED
  ASSIGNED
  EN_ROUTE
  IN_PROGRESS
  COMPLETED
  CANCELLED
}

Enum InvoiceStatus {
  PENDING
  PAID
  OVERDUE
  VOID
}

Enum HealthSystem {
  ELECTRICAL
  PLUMBING
  HVAC
}

Enum HealthStatus {
  OPTIMAL
  NEEDS_ATTENTION
}

Enum SupportTicketStatus {
  OPEN
  IN_PROGRESS
  RESOLVED
  CLOSED
}

Enum TechnicianApplicationStatus {
  PENDING
  APPROVED
  REJECTED
}

Enum ReviewStatus {
  PENDING
  APPROVED
  HIDDEN
}

Enum AttachmentPhotoType {
  BEFORE
  AFTER
}

// ---------- Identity ----------

Table User {
  id varchar [pk]
  supabaseId varchar [unique, not null]
  email varchar [unique, not null]
  phone varchar
  name varchar [not null]
  role UserRole [not null, default: 'CUSTOMER']
  avatarUrl varchar
  createdAt timestamp [not null, default: `now()`]
  updatedAt timestamp [not null]

  indexes {
    role
  }
}

Table TechnicianProfile {
  id varchar [pk]
  userId varchar [unique, not null]
  specialty varchar
  bio text
  photoUrl varchar
  rating decimal(2,1) [not null, default: 0]
  active boolean [not null, default: true]
  createdAt timestamp [not null, default: `now()`]
  updatedAt timestamp [not null]
}

Table Property {
  id varchar [pk]
  userId varchar [not null]
  label varchar [not null]
  addressLine varchar [not null]
  city varchar [not null]
  propertyType PropertyType [not null, default: 'RESIDENTIAL']
  isPrimary boolean [not null, default: false]
  latitude decimal(9,6)
  longitude decimal(9,6)
  createdAt timestamp [not null, default: `now()`]
  updatedAt timestamp [not null]

  indexes {
    userId
  }
}

// ---------- Service Catalog ----------

Table ServiceCategory {
  id varchar [pk]
  key varchar [unique, not null]
  label varchar [not null]
  icon varchar
}

Table Service {
  id varchar [pk]
  categoryId varchar [not null]
  title varchar [not null]
  description text [not null]
  imageUrl varchar
  rating decimal(2,1) [not null, default: 0]
  priceLabel varchar [not null]
  priceAmount decimal(10,2) [not null]
  priceUnit varchar
  ctaType varchar [not null, default: 'dual']
  active boolean [not null, default: true]
  createdAt timestamp [not null, default: `now()`]
  updatedAt timestamp [not null]

  indexes {
    categoryId
  }
}

// ---------- Bookings & Jobs ----------

Table Booking {
  id varchar [pk]
  code varchar [unique, not null]
  userId varchar [not null]
  propertyId varchar [not null]
  serviceId varchar
  technicianId varchar
  status BookingStatus [not null, default: 'REQUESTED']
  scheduledAt timestamp [not null]
  problemDescription text [not null]
  materialsUsed text
  createdAt timestamp [not null, default: `now()`]
  updatedAt timestamp [not null]

  indexes {
    userId
    technicianId
    status
  }
}

Table BookingAttachment {
  id varchar [pk]
  bookingId varchar [not null]
  fileKey varchar [not null]
  fileName varchar [not null]
  mimeType varchar [not null]
  photoType AttachmentPhotoType
  featured boolean [not null, default: false]
  consentedAt timestamp
  createdAt timestamp [not null, default: `now()`]

  indexes {
    bookingId
    featured
  }
}

Table BookingStatusEvent {
  id varchar [pk]
  bookingId varchar [not null]
  status BookingStatus [not null]
  note text
  createdAt timestamp [not null, default: `now()`]

  indexes {
    bookingId
  }
}

// ---------- Billing & Payments ----------

Table Invoice {
  id varchar [pk]
  number varchar [unique, not null]
  bookingId varchar [unique, not null]
  userId varchar [not null]
  amount decimal(10,2) [not null]
  status InvoiceStatus [not null, default: 'PENDING']
  issuedAt timestamp [not null, default: `now()`]
  paidAt timestamp
  pdfKey varchar
  razorpayOrderId varchar [unique]
  razorpayPaymentId varchar [unique]
  razorpaySignature varchar

  indexes {
    userId
    status
  }
}

Table WebhookEvent {
  id varchar [pk]
  provider varchar [not null]
  eventId varchar [not null]
  createdAt timestamp [not null, default: `now()`]

  indexes {
    (provider, eventId) [unique]
  }
}

Table PaymentMethod {
  id varchar [pk]
  userId varchar [not null]
  brand varchar [not null]
  last4 varchar [not null]
  expiryMonth int [not null]
  expiryYear int [not null]
  isDefault boolean [not null, default: false]
  providerToken varchar [not null]
  createdAt timestamp [not null, default: `now()`]

  indexes {
    userId
  }
}

// ---------- Notifications ----------

Table Notification {
  id varchar [pk]
  userId varchar [not null]
  type varchar [not null]
  title varchar [not null]
  body text [not null]
  read boolean [not null, default: false]
  createdAt timestamp [not null, default: `now()`]

  indexes {
    userId
  }
}

// ---------- Property Health & Maintenance ----------

Table MaintenanceRecord {
  id varchar [pk]
  propertyId varchar [not null]
  bookingId varchar [unique]
  title varchar [not null]
  category varchar [not null]
  amount decimal(10,2) [not null]
  completedAt timestamp [not null]
  status varchar [not null, default: 'COMPLETED']

  indexes {
    propertyId
  }
}

Table PropertyHealthMetric {
  id varchar [pk]
  propertyId varchar [not null]
  system HealthSystem [not null]
  status HealthStatus [not null]
  healthPercent int [not null]
  updatedAt timestamp [not null]

  indexes {
    (propertyId, system) [unique]
  }
}

// ---------- Coverage & Leads ----------

Table ServiceArea {
  id varchar [pk]
  city varchar [not null]
  area varchar
  pincode varchar [unique, not null]
  active boolean [not null, default: true]
  createdAt timestamp [not null, default: `now()`]

  indexes {
    pincode
  }
}

Table Lead {
  id varchar [pk]
  name varchar [not null]
  phone varchar [not null]
  area varchar [not null]
  createdAt timestamp [not null, default: `now()`]
}

// ---------- Support, Reviews & Content ----------

Table SupportTicket {
  id varchar [pk]
  userId varchar [not null]
  topic varchar [not null]
  message text [not null]
  status SupportTicketStatus [not null, default: 'OPEN']
  createdAt timestamp [not null, default: `now()`]
  updatedAt timestamp [not null]

  indexes {
    userId
    status
  }
}

Table TechnicianApplication {
  id varchar [pk]
  name varchar [not null]
  email varchar [not null]
  phone varchar [not null]
  city varchar [not null]
  experience text [not null]
  certifications text
  availability varchar [not null]
  status TechnicianApplicationStatus [not null, default: 'PENDING']
  createdAt timestamp [not null, default: `now()`]

  indexes {
    status
  }
}

Table Testimonial {
  id varchar [pk]
  clientName varchar [not null]
  rating decimal(2,1) [not null]
  body text [not null]
  beforeImageUrl varchar
  afterImageUrl varchar
  createdAt timestamp [not null, default: `now()`]
}

Table Review {
  id varchar [pk]
  bookingId varchar [unique, not null]
  userId varchar [not null]
  serviceId varchar
  rating int [not null]
  body text [not null]
  verified boolean [not null, default: true]
  status ReviewStatus [not null, default: 'APPROVED']
  createdAt timestamp [not null, default: `now()`]

  indexes {
    serviceId
    userId
    status
  }
}

Table BlogPost {
  id varchar [pk]
  slug varchar [unique, not null]
  title varchar [not null]
  excerpt text [not null]
  body text [not null]
  coverImageUrl varchar
  publishedAt timestamp
  createdAt timestamp [not null, default: `now()`]
  updatedAt timestamp [not null]
}

Table JobPosting {
  id varchar [pk]
  title varchar [not null]
  department varchar [not null]
  location varchar [not null]
  description text [not null]
  active boolean [not null, default: true]
  createdAt timestamp [not null, default: `now()`]
}

// ---------- Relationships ----------

Ref: TechnicianProfile.userId - User.id [delete: cascade]
Ref: Property.userId > User.id [delete: cascade]
Ref: Service.categoryId > ServiceCategory.id
Ref: Booking.userId > User.id
Ref: Booking.propertyId > Property.id
Ref: Booking.serviceId > Service.id
Ref: Booking.technicianId > TechnicianProfile.id
Ref: BookingAttachment.bookingId > Booking.id [delete: cascade]
Ref: BookingStatusEvent.bookingId > Booking.id [delete: cascade]
Ref: Invoice.bookingId - Booking.id
Ref: Invoice.userId > User.id
Ref: Notification.userId > User.id [delete: cascade]
Ref: PaymentMethod.userId > User.id [delete: cascade]
Ref: MaintenanceRecord.propertyId > Property.id [delete: cascade]
Ref: MaintenanceRecord.bookingId - Booking.id
Ref: PropertyHealthMetric.propertyId > Property.id [delete: cascade]
Ref: SupportTicket.userId > User.id [delete: cascade]
Ref: Review.bookingId - Booking.id
Ref: Review.userId > User.id
Ref: Review.serviceId > Service.id

// ---------- Table Groups ----------

TableGroup Identity {
  User
  TechnicianProfile
  Property
}

TableGroup ServiceCatalog {
  ServiceCategory
  Service
}

TableGroup BookingsAndJobs {
  Booking
  BookingAttachment
  BookingStatusEvent
}

TableGroup Billing {
  Invoice
  WebhookEvent
  PaymentMethod
}

TableGroup PropertyHealth {
  MaintenanceRecord
  PropertyHealthMetric
}

TableGroup CoverageAndLeads {
  ServiceArea
  Lead
}

TableGroup SupportAndContent {
  SupportTicket
  TechnicianApplication
  Review
  Testimonial
  BlogPost
  JobPosting
  Notification
}
```

---

## 2. Database Design Principles

- **Primary Keys (`cuid()`):** Every table uses `@id @default(cuid())` for collision-free, URL-safe string IDs.
- **Delete Safety:**
  - Supporting/child records (`TechnicianProfile`, `Property`, `BookingAttachment`, `BookingStatusEvent`, `Notification`, `PaymentMethod`, `MaintenanceRecord`, `PropertyHealthMetric`, `SupportTicket`) use `onDelete: Cascade`.
  - Transactional/audit records (`Booking`, `Invoice`, `Review`) do **not** cascade-delete from `User` or `Service`, preserving financial and operational history.
- **Financial & Rating Precision:** Currency values use `@db.Decimal(10, 2)` (never floats) and ratings use `@db.Decimal(2, 1)`.
- **Auditability & Idempotency:** Every booking transition writes an immutable `BookingStatusEvent`, and every Razorpay webhook writes a unique `(provider, eventId)` row in `WebhookEvent`.

---

## 3. Tables & Columns Explained

### Identity & Access

#### `User`
Central profile and RBAC record synced with Supabase Auth (`auth.users`).
- `id`: Internal CUID primary key referenced by all foreign keys.
- `supabaseId` (`unique`): Maps 1-to-1 to the user's Supabase Auth UUID.
- `email` (`unique`), `phone`, `name`, `avatarUrl`: Account identity and contact fields.
- `role` (`UserRole`: `CUSTOMER` | `TECHNICIAN` | `ADMIN` | `SUPER_ADMIN`, indexed): Controls portal access and backend `requireRole(...)` authorization.
- `createdAt`, `updatedAt`: Audit timestamps.

#### `TechnicianProfile`
1-to-1 extension of `User` for field technicians (`userId` is `unique`, cascades on `User` delete).
- `id`, `userId`: Primary key and link to `User`.
- `specialty`, `bio`, `photoUrl`: Technician expertise and profile metadata.
- `rating` (`Decimal(2, 1)`): Aggregated average rating computed from verified customer `Review` rows.
- `active`: Controls whether the technician appears in the admin dispatch pool.

#### `Property`
Customer sites/buildings registered for inspections or repairs (cascades on `User` delete).
- `id`, `userId`: Primary key and owner (`User`).
- `label`, `addressLine`, `city`: Human label (e.g., `"Home"`, `"Office"`) and address details.
- `propertyType` (`PropertyType`: `RESIDENTIAL` | `COMMERCIAL` | `INDUSTRIAL` | `INFRASTRUCTURE`).
- `isPrimary`: Marks the customer's default property.
- `latitude`, `longitude` (`Decimal(9, 6)`): Optional coordinates for service-zone mapping.

---

### Service Catalog

#### `ServiceCategory`
Top-level groupings shown in the marketplace (`leakage`, `waterproofing`, `inspection`, `plumbing`).
- `id`: Primary key.
- `key` (`unique`): Slug identifier (`"leakage"`, `"waterproofing"`, etc.).
- `label`, `icon`: Display name and Material Icon name.

#### `Service`
Individual bookable/estimable services under a category.
- `id`, `categoryId`: Primary key and FK to `ServiceCategory`.
- `title`, `description`, `imageUrl`, `rating`: Catalog display fields.
- `priceLabel`: Formatted pricing string (e.g., `"Starting at ₹4,500"`).
- `priceAmount` (`Decimal(10, 2)`): Numeric base price used for estimates and invoicing.
- `priceUnit`: Pricing unit (e.g., `"per visit"`, `"per sq.ft"`).
- `ctaType`: Controls UI button style (`"dual"` vs `"single"`).
- `active`: Soft toggle to hide/unpublish a service without breaking historical bookings.

---

### Bookings & Field Execution

#### `Booking`
Core operational record linking customer, property, service, and assigned technician.
- `id`, `code` (`unique`): Internal ID and customer-facing tracking code (e.g., `PL-20261128-00001`).
- `userId`, `propertyId`: Customer (`User`) and site (`Property`).
- `serviceId` (optional), `technicianId` (optional FK to `TechnicianProfile`): Selected service and assigned technician.
- `status` (`BookingStatus`, indexed): `REQUESTED` → `CONFIRMED` → `ASSIGNED` → `EN_ROUTE` → `IN_PROGRESS` → `COMPLETED` | `CANCELLED`.
- `scheduledAt`: Preferred inspection/service date & time.
- `problemDescription`: Customer's reported issue description.
- `materialsUsed`: Field notes/materials logged by the technician during execution.

#### `BookingAttachment`
Before/after inspection photos and job documents stored via `@repo/storage` (cascades on `Booking` delete).
- `id`, `bookingId`: Primary key and FK to `Booking`.
- `fileKey`, `fileName`, `mimeType`: Storage object key and file metadata.
- `photoType` (`BEFORE` | `AFTER`, optional): Classifies site photos.
- `featured` (indexed): Controls whether the photo appears in the public portfolio gallery.
- `consentedAt`: Timestamp recording customer consent for featuring photos publicly.

#### `BookingStatusEvent`
Immutable timeline/audit log of every status transition on a booking (cascades on `Booking` delete).
- `id`, `bookingId`, `status` (`BookingStatus`), `note`, `createdAt`.

---

### Billing & Payments

#### `Invoice`
1-to-1 billing record for a `Booking` (`bookingId` is `unique`).
- `id`, `number` (`unique`): Internal ID and invoice number (used in PDF filenames/keys).
- `bookingId`, `userId`: Linked booking and billed customer.
- `amount` (`Decimal(10, 2)`), `status` (`PENDING` | `PAID` | `OVERDUE` | `VOID`).
- `issuedAt`, `paidAt`: Billing timestamps.
- `pdfKey`: Storage key for the Puppeteer-rendered PDF invoice.
- `razorpayOrderId` (`unique`), `razorpayPaymentId` (`unique`), `razorpaySignature`: Razorpay checkout and HMAC-SHA256 verification fields.

#### `WebhookEvent`
Idempotency ledger preventing duplicate processing of payment webhooks.
- `id`, `provider` (e.g., `"razorpay"`), `eventId`, `createdAt`, with `@@unique([provider, eventId])`.

#### `PaymentMethod` *(Schema-reserved — not yet wired in API routes)*
Stores tokenized saved payment cards (`brand`, `last4`, `expiryMonth`, `expiryYear`, `isDefault`, `providerToken`) per `userId`.

---

### Notifications & Property Health

#### `Notification`
In-app notification bell items per `userId` (cascades on `User` delete).
- `id`, `userId`, `type` (e.g., `BOOKING_STATUS_CHANGED`, `INVOICE_PAID`, `SUPPORT_TICKET_REPLY`), `title`, `body`, `read`, `createdAt`.

#### `PropertyHealthMetric`
Per-property diagnostic health metrics displayed on the customer dashboard (`@@unique([propertyId, system])`).
- `id`, `propertyId`, `system` (`ELECTRICAL` | `PLUMBING` | `HVAC`), `status` (`OPTIMAL` | `NEEDS_ATTENTION`), `healthPercent`, `updatedAt`.

#### `MaintenanceRecord` *(Schema-reserved — not yet wired in API routes)*
Completed maintenance summary records tied to `Property` and optionally 1-to-1 to `Booking` (`bookingId` `unique`).

---

### Coverage, Leads, Support & Content

#### `ServiceArea`
Pincode serviceability table managed from `/admin/service-areas`.
- `id`, `city`, `area`, `pincode` (`unique`, indexed), `active`, `createdAt`.

#### `Lead`
Captures callback requests (`name`, `phone`, `area`, `createdAt`) when a visitor checks an unserved pincode.

#### `SupportTicket`
Customer support requests submitted from `/support` (cascades on `User` delete).
- `id`, `userId`, `topic`, `message`, `status` (`OPEN` | `IN_PROGRESS` | `RESOLVED` | `CLOSED`), `createdAt`, `updatedAt`.

#### `TechnicianApplication`
Public technician onboarding applications submitted via `/become-a-technician`.
- `id`, `name`, `email`, `phone`, `city`, `experience`, `certifications`, `availability`, `status` (`PENDING` | `APPROVED` | `REJECTED`), `createdAt`.

#### `Review`
Booking-verified customer ratings (`bookingId` is `unique` — max 1 review per booking).
- `id`, `bookingId`, `userId`, `serviceId`, `rating` (`Int`), `body`, `verified`, `status` (`PENDING` | `APPROVED` | `HIDDEN`), `createdAt`.

#### `Testimonial`, `BlogPost`, `JobPosting` *(Schema-reserved — not yet wired in API routes)*
Reserved marketing/content tables for curated before/after testimonials, blog articles (`slug` `unique`), and career openings.

---

## 4. Supabase Flow in This Project

Supabase provides **two separate layers** in this architecture:
1. **Supabase PostgreSQL (`DATABASE_URL`)** — queried exclusively by `apps/api` through Prisma ORM (`@repo/database`). The frontend never queries PostgreSQL directly.
2. **Supabase Auth (`@supabase/ssr` + `@supabase/supabase-js`)** — manages user credentials, sessions, cookies, email confirmation/reset links, and JWT issuance.

```text
Browser (apps/web)
  ├─ 1. Auth (Login / Cookies / Refresh) ──▶ Supabase Auth (NEXT_PUBLIC_SUPABASE_ANON_KEY)
  └─ 2. Business API (Bearer JWT)       ──▶ Hono API (apps/api)
                                               ├─ Verify JWT via supabaseAdmin (SUPABASE_SERVICE_ROLE_KEY)
                                               ├─ JIT Upsert User in Prisma (User.supabaseId)
                                               └─ Read/Write PostgreSQL via Prisma (DATABASE_URL)
```

### Step-by-Step Request & Auth Lifecycle

1. **Client Sign-In & Sign-Up (`apps/web/src/lib/supabase/client.ts`):**
   - `createBrowserClient` initializes the browser Supabase client using `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
   - Login forms call `supabase.auth.signInWithPassword(...)`. Supabase issues a signed JWT access token + refresh token stored in `sb-*` cookies.

2. **SSR Session Refresh & Domain/Route Guards (`apps/web/src/lib/supabase/middleware.ts` & `server.ts`):**
   - Every incoming Next.js request passes through `updateSession()` in `middleware.ts`.
   - `createServerClient` reads request cookies and calls `supabase.auth.getUser()` to verify/refresh the session cookies.
   - Protected customer/technician/admin paths check for an active user and redirect unauthenticated requests to `/login` (or `/admin/login` for `/admin*`), while role checks in the admin layout and API enforce `ADMIN` / `SUPER_ADMIN` permissions.

3. **Email Verification & Password Reset Callback (`apps/web/src/app/auth/callback/route.ts`):**
   - Handles Supabase Auth callback links via `supabase.auth.verifyOtp({ type, token_hash })` or `supabase.auth.exchangeCodeForSession(code)` and redirects safely (sanitized against `/admin`).

4. **Frontend → Backend API Authorization (`apps/web/src/lib/supabase/authHeader.ts`):**
   - Frontend data hooks/pages call `getAuthHeader()`, which retrieves `session.access_token` via `supabase.auth.getSession()` and attaches `Authorization: Bearer <token>` to requests sent to `NEXT_PUBLIC_API_URL`.

5. **Backend JWT Verification & JIT Provisioning (`apps/api/src/modules/common/auth.ts` & `supabase.ts`):**
   - `supabaseAdmin` uses `SUPABASE_URL` + `SUPABASE_SERVICE_ROLE_KEY` (server-side only, never exposed to `apps/web`).
   - On protected routes, `requireAuth`:
     1. Extracts the Bearer token from `Authorization`.
     2. Verifies it with `supabaseAdmin.auth.getUser(token)`.
     3. Runs `upsertUserFromSupabase(data.user)`: finds the Prisma `User` by `supabaseId` or `email`, syncs `supabaseId`/`email`/`phone`, or creates a new `CUSTOMER` row on first login (**Just-In-Time provisioning**).
     4. Attaches the Prisma `User` to `c.set("user", user)` for downstream `requireRole(...)` RBAC enforcement (`CUSTOMER`, `TECHNICIAN`, `ADMIN`, `SUPER_ADMIN`).

6. **Staff & Admin Provisioning (`apps/api/src/modules/staff-admin/staff.ts` & `scripts/seedAdmin.ts`):**
   - `SUPER_ADMIN` staff creation and admin seeding use `supabaseAdmin.auth.admin.createUser(...)` / `updateUserById(...)` with `email_confirm: true` to create pre-verified Supabase Auth accounts linked directly to Prisma `User.supabaseId`.
