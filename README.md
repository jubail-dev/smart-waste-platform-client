# Smart Waste Collection & Recycling Platform

**Programming Hero — Batch 14 | Assignment 10 (CAT_0014)**

A full-stack Smart Waste Collection & Recycling Platform designed to help households and businesses request waste collection services while allowing administrators and operators to manage collection, waste sorting, payments, and recycling activities.

## Project Repositories

- **Main Repository:** https://github.com/jubail-dev/smart-waste-platform
- **Frontend Repository:** https://github.com/jubail-dev/smart-waste-platform-client
- **Backend Repository:** https://github.com/jubail-dev/smart-waste-platform-server

## Project Structure

```text
smart-waste-platform/
│
├── smart-waste-platform-client/   # Next.js Frontend
├── smart-waste-platform-server/   # Express.js Backend
├── docs/                          # Project Documentation
└── README.md
```

## Technology Stack

| Category | Technologies |
|---|---|
| Frontend | Next.js, React, TypeScript |
| Styling | Tailwind CSS, Shadcn UI |
| Authentication | Better Auth, JWT |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas, Mongoose |
| Payment Gateway | Stripe (Planned) |
| AI Integration | Google Gemini (Planned) |
| Image Hosting | Cloudinary (Planned) |
| Charts | Recharts (Planned) |
| Version Control | Git, GitHub |

## User Roles

The platform supports exactly three types of users:

### 1. Customer
- Register and log in.
- Browse available waste categories.
- Request waste collection.
- Track collection requests.
- View collection history.
- Make payments.
- View personal dashboard and profile.

### 2. Operator
- View assigned collection requests.
- Schedule waste pickups.
- Record actual collected waste quantities.
- Upload collection proof.
- Record recycling information.
- Complete assigned collection tasks.

### 3. Admin
- Manage customers and operators.
- Manage waste categories.
- Manage collection areas.
- Approve or reject collection requests.
- Assign operators.
- Monitor payments and recycling activities.
- View platform statistics and reports.

---

# Development Progress

**Current Phase: Customer Dashboard & Backend Role-Based Access Control**

Project development is ongoing. The following progress reflects the implementation and tests completed so far.

Progress status definitions:

- **NOT_STARTED:** Development has not started.
- **IN_PROGRESS:** Development is ongoing.
- **DONE:** Implementation is complete but not fully tested.
- **VERIFIED:** Expected functionality has been tested successfully.

## Frontend Progress

### Project Setup & Authentication
- [x] Next.js App Router project initialized.
- [x] TypeScript configured.
- [x] MongoDB connection utility created.
- [x] Better Auth configured with MongoDB adapter.
- [x] Better Auth JWT plugin configured.
- [x] Customer role configured as the default registration role.
- [x] Public registration restricted from selecting Admin or Operator roles.
- [x] Phone number added to registration configuration.
- [x] Email and password signup interface implemented.
- [x] Email and password login interface implemented.
- [x] Google signup and login actions added.
- [x] Authentication callback page created.
- [x] Role-based dashboard redirection configured.

### Customer Dashboard
- [x] Customer dashboard route created.
- [x] Customer dashboard layout implemented.
- [x] Responsive customer sidebar implemented.
- [x] Dashboard statistics cards implemented.
- [x] Request status overview implemented.
- [x] Recent collection requests section implemented.
- [x] Customer dashboard connected to backend API.
- [x] Customer dashboard data retrieval tested successfully.

### Remaining Frontend Work
- [ ] Request Pickup page.
- [ ] My Collection Requests page.
- [ ] Request details and status timeline.
- [ ] Payment History page.
- [ ] Customer Profile management.
- [ ] Admin dashboard and management pages.
- [ ] Operator dashboard and management pages.
- [ ] Public website pages.
- [ ] Complete responsive design testing.

## Backend Progress

### Server Setup & Security
- [x] Express.js server configured.
- [x] ES Module structure configured.
- [x] MongoDB Atlas connection established.
- [x] Mongoose models created for:
  - WasteCategory
  - CollectionArea
  - CollectionRequest
  - Payment
  - RecyclingRecord
  - Notification
- [x] CORS configured.
- [x] Helmet security middleware configured.
- [x] JSON and URL-encoded body parsing configured.
- [x] API rate limiting configured.
- [x] Better Auth JWKS-based JWT verification middleware created.
- [x] Protected test endpoint created.
- [x] Missing-token protection tested successfully.
- [x] Valid JWT verification tested successfully.

### Customer APIs
- [x] Customer dashboard statistics API implemented.
- [x] Customer request status overview API implemented.
- [x] Recent collection requests retrieval implemented.
- [x] Active waste categories API implemented.
- [x] Active collection areas API implemented.
- [x] Customer collection request creation API implemented.
- [x] Backend calculates estimated fees using saved category prices.
- [x] New requests receive REQUESTED status and UNPAID payment status.
- [x] Customer dashboard API tested with an authenticated token.

**Note:** Category and collection area retrieval APIs currently return empty arrays because no category or area records have been added to the database yet. Collection request creation has not yet completed end-to-end testing.

### Role-Based Access Control
- [x] Role verification middleware created.
- [x] User role retrieved from the Better Auth MongoDB user collection.
- [x] Admin-only route protection implemented.
- [x] Admin routes connected to Express application.
- [x] Customer access to Admin API tested.
- [x] Customer request to Admin API correctly returns `403 Forbidden`.

### Admin Management APIs
- [x] Get all waste categories API implemented.
- [x] Create waste category API implemented.
- [x] Update waste category API implemented.
- [x] Delete or deactivate waste category API implemented.
- [x] Get all collection areas API implemented.
- [x] Create collection area API implemented.
- [x] Update collection area API implemented.
- [x] Delete or deactivate collection area API implemented.

**Testing status:** Admin CRUD functionality has been implemented but still requires testing with an authorized Admin account.

## Current API Endpoints

### General & Authentication

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/` | Backend health check |
| GET | `/api/protected` | Protected JWT verification test |

### Public APIs

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/public/waste-categories` | Retrieve active waste categories for public pages |

### Customer APIs

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/customer/dashboard` | Customer dashboard statistics and recent requests |
| GET | `/api/customer/waste-categories` | Retrieve active waste categories |
| GET | `/api/customer/collection-areas` | Retrieve active collection areas |
| POST | `/api/customer/requests` | Create a collection request |

### Admin APIs

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/admin/categories` | Retrieve all waste categories |
| POST | `/api/admin/categories` | Create a waste category |
| PUT | `/api/admin/categories/:id` | Update a waste category |
| DELETE | `/api/admin/categories/:id` | Delete or deactivate a category |
| GET | `/api/admin/areas` | Retrieve all collection areas |
| POST | `/api/admin/areas` | Create a collection area |
| PUT | `/api/admin/areas/:id` | Update a collection area |
| DELETE | `/api/admin/areas/:id` | Delete or deactivate an area |

**Authentication:** Protected endpoints require a valid Bearer JWT token.

```http
Authorization: Bearer <token>
```

**Authorization:** Admin management endpoints additionally require the authenticated user's role to be `ADMIN`.

---

# Pending Authentication & Authorization Work

- [x] Email/password signup and login implemented.
- [x] Retrieve an authenticated JWT.
- [x] Verify JWT through Express.
- [x] Test Customer dashboard API with a valid token.
- [x] Test Customer access restriction on Admin API.
- [ ] Implement secure initial Admin account setup.
- [ ] Implement Admin-only Operator account creation.
- [ ] Test Admin authorization with a real Admin account.
- [ ] Test Operator authorization.
- [ ] Complete role-based dashboard access testing.
- [ ] Verify JWT issuer and audience claims against the final authentication configuration.

# Remaining Assignment Features

## Public Website
- [x] Eco green homepage with hero, active category preview, benefits, collection steps, recycling awareness and CTA.
- [x] Responsive authentication-aware navbar and public footer.
- [x] About Us page.
- [x] Services page with database-driven active categories.
- [x] Dynamic waste categories page.
- [x] Public active-category API endpoint (no login token required).
- [ ] Add accepted waste examples to category data and Admin category management.
- [ ] Configure production API URL and official contact/social links.
- [ ] Verify public pages and category loading with a live backend.

## Customer Dashboard
- [ ] Request waste collection interface.
- [ ] My collection requests.
- [ ] Request details and status timeline.
- [ ] Payment history.
- [ ] Customer profile management.
- [ ] Customer notifications.

## Operator Dashboard
- [ ] Operator dashboard overview.
- [ ] Assigned collection requests.
- [ ] Pickup scheduling.
- [ ] Actual waste collection recording.
- [ ] Collection proof image upload.
- [ ] Waste sorting and recycling records.
- [ ] Operator profile management.

## Admin Dashboard
- [ ] Admin dashboard overview and statistics.
- [ ] Waste category management interface.
- [ ] Operator management.
- [ ] Collection area management interface.
- [ ] Collection request management.
- [ ] Approve and reject requests.
- [ ] Operator assignment.
- [ ] Payment monitoring.
- [ ] Recycling reports and analytics.

## Additional Features
- [ ] Stripe payment integration.
- [ ] Server-side payment verification.
- [ ] Google Gemini AI recycling assistant.
- [ ] Cloudinary image uploads.
- [ ] In-app notifications.
- [ ] Advanced MongoDB aggregation.
- [ ] Search, filtering, sorting and pagination.
- [ ] Form validation.
- [ ] Loading states and error pages.
- [ ] Responsive design testing.
- [ ] Complete assignment testing.

---

# Important Business Rules

- Public users can register only as Customers.
- Only Admin can create Operator accounts.
- Users cannot change their own roles.
- Customers can access only their own collection requests and payment records.
- Operators can access only their assigned collection requests.
- Admin-only APIs must be protected by backend authorization.
- Inactive waste categories and collection areas must not be available for new requests.
- Existing collection records must retain their saved category and area information.
- Categories or areas already used in collection records should be deactivated instead of deleted.
- Final collection fees must be calculated using actual collected weights and saved category prices.
- Payment status must be verified by the backend.
- Recyclable and non-recyclable weights must equal the actual collected weight.

---

# Local Development Setup

## Frontend

```powershell
cd D:\Fullstack-projects\smart-waste-platform\smart-waste-platform-client

npm install

npm run dev
```

Frontend URL:

http://localhost:3000

## Backend

```powershell
cd D:\Fullstack-projects\smart-waste-platform\smart-waste-platform-server

npm install

npm run dev
```

Backend URL:

http://localhost:5000

## Environment Variables

Configure the required environment variables in local `.env` and `.env.local` files.

Frontend public API base URL:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000
```

For production, set `NEXT_PUBLIC_API_URL` to the deployed Express API origin (without a trailing slash) in the frontend hosting environment. The public website uses `/api/public/waste-categories` to load active categories without requiring a login.

Optional public contact and social links used by the website footer:

```env
NEXT_PUBLIC_CONTACT_EMAIL=
NEXT_PUBLIC_CONTACT_PHONE=
NEXT_PUBLIC_FACEBOOK_URL=
NEXT_PUBLIC_INSTAGRAM_URL=
NEXT_PUBLIC_LINKEDIN_URL=
```

Never commit database credentials, authentication secrets, OAuth credentials, or API keys to GitHub.

---

# Project Documentation

| Document | Description |
|---|---|
| `docs/ASSIGNMENT_10_MASTER.md` | Complete assignment requirements |
| `docs/REQUIREMENTS_CHECKLIST.md` | Requirement tracking |
| `docs/PROJECT_ARCHITECTURE.md` | Project architecture |
| `docs/DECISIONS_LOG.md` | Technical decisions |
| `docs/PROJECT_PROGRESS.md` | Detailed development progress |
| `docs/NEXT_SESSION.md` | Next development steps |

## Progress Tracking Policy

- **NOT_STARTED:** Development has not started.
- **IN_PROGRESS:** Development is ongoing.
- **DONE:** Implementation is complete.
- **VERIFIED:** Implementation has been tested successfully.

A feature must not be marked as VERIFIED until its expected functionality has been tested.

---

**Project Status:** Active Development

**Current Milestone:** Customer Dashboard APIs and Admin Role-Based Backend Protection

**Assignment:** Programming Hero Batch 14 — Assignment 10 (CAT_0014)
