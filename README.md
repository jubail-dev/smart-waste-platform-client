# Smart Waste Collection & Recycling Platform

**Programming Hero — Assignment 10 (CAT_0014)**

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

## Development Progress

**Current Phase: Authentication Foundation & Customer Dashboard API**

The project is under active development. The following features have been implemented and pushed to their respective GitHub repositories.

### Frontend Progress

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
- [x] Customer dashboard route file created.
- [x] TypeScript check completed successfully after the latest changes.
- [x] Latest frontend changes committed and pushed to GitHub.

### Backend Progress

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
- [x] Missing-token protection tested.
- [x] Customer dashboard API endpoint created.
- [x] Customer routes mounted in the Express application.
- [x] Latest backend changes committed and pushed to GitHub.

### Current API Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/` | Backend health check |
| GET | `/api/protected` | Protected JWT verification test |
| GET | `/api/customer/dashboard` | Customer dashboard statistics and recent requests |

**Authentication:** Protected endpoints require a valid Bearer JWT token.

Example:

```http
Authorization: Bearer <token>
```

## Pending Authentication Tests

The following tests are still required:

- [ ] Test complete email/password registration.
- [ ] Test email/password login.
- [ ] Test Google OAuth authentication.
- [ ] Retrieve a real authenticated JWT.
- [ ] Verify the JWT successfully through Express.
- [ ] Confirm actual JWT issuer and audience claims.
- [ ] Test Customer dashboard API using a valid authenticated token.
- [ ] Connect the frontend Customer dashboard to the backend API.
- [ ] Complete role-based access control testing.

## Remaining Assignment Features

### Public Website
- [ ] Homepage.
- [ ] Responsive navbar and footer.
- [ ] About Us page.
- [ ] Services page.
- [ ] Dynamic waste categories page.

### Customer Dashboard
- [ ] Dashboard overview and statistics.
- [ ] Request waste collection.
- [ ] My collection requests.
- [ ] Request details and status timeline.
- [ ] Payment history.
- [ ] Customer profile management.

### Operator Dashboard
- [ ] Operator dashboard overview.
- [ ] Assigned collection requests.
- [ ] Pickup scheduling.
- [ ] Actual waste collection recording.
- [ ] Collection proof image upload.
- [ ] Waste sorting and recycling records.

### Admin Dashboard
- [ ] Admin dashboard overview.
- [ ] Waste category management.
- [ ] Operator management.
- [ ] Collection area management.
- [ ] Collection request management.
- [ ] Operator assignment.
- [ ] Payment and recycling reports.

### Additional Features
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

## Important Business Rules

- Public users can register only as Customers.
- Only Admin can create Operator accounts.
- Users cannot change their own roles.
- Customers can access only their own collection requests and payment records.
- Operators can access only their assigned collection requests.
- Backend authorization must protect private APIs.
- Final collection fees must be calculated using actual collected weights and saved category prices.
- Payment status must be verified by the backend.
- Recyclable and non-recyclable weights must equal the actual collected weight.

## Local Development Setup

### Frontend

```powershell
cd D:\Fullstack-projects\smart-waste-platform\smart-waste-platform-client

npm install

npm run dev
```

Frontend URL:

http://localhost:3000

### Backend

```powershell
cd D:\Fullstack-projects\smart-waste-platform\smart-waste-platform-server

npm install

npm run dev
```

Backend URL:

http://localhost:5000

### Environment Variables

Configure the required environment variables in local `.env` and `.env.local` files.

Never commit database credentials, authentication secrets, OAuth credentials, or API keys to GitHub.

## Project Documentation

| Document | Description |
|---|---|
| `docs/ASSIGNMENT_10_MASTER.md` | Complete assignment requirements |
| `docs/REQUIREMENTS_CHECKLIST.md` | Requirement tracking |
| `docs/PROJECT_ARCHITECTURE.md` | Project architecture |
| `docs/DECISIONS_LOG.md` | Technical decisions |
| `docs/PROJECT_PROGRESS.md` | Development progress |
| `docs/NEXT_SESSION.md` | Next development steps |

## Progress Tracking Policy

- **NOT_STARTED:** Development has not started.
- **IN_PROGRESS:** Development is ongoing.
- **DONE:** Implementation is complete.
- **VERIFIED:** Implementation has been tested successfully.

A feature must not be marked as VERIFIED until its expected functionality has been tested.

---

**Project Status:** Active Development

**Assignment:** Programming Hero Batch 14 — Assignment 10 (CAT_0014)