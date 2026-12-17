# Smart Waste Collection & Recycling Platform — Client

A role-based waste collection and recycling management platform being developed for Programming Hero Assignment 10 (CAT_0014).

The client application uses Next.js App Router, TypeScript, Tailwind CSS, Better Auth, and MongoDB-backed authentication. It will provide public waste-service information and separate experiences for Customers, Operators, and Admins.

## Repositories

- **Client:** https://github.com/jubail-dev/smart-waste-platform-client
- **Server:** https://github.com/jubail-dev/smart-waste-platform-server
- **Project documentation:** https://github.com/jubail-dev/smart-waste-platform

## Technology stack

### Client
- Next.js 16.5.2 (App Router)
- React
- TypeScript
- Tailwind CSS
- Better Auth 1.7.30
- MongoDB adapter for Better Auth
- Better Auth JWT plugin
- Google OAuth provider configuration

### Backend
- Node.js with Express.js (ES modules)
- MongoDB Atlas and Mongoose
- JWT verification using the Better Auth JWKS endpoint and `jose`
- Stripe for payment processing (planned integration)
- Cloudinary for image hosting (planned integration)
- Gemini AI assistant (planned integration)

## Current implementation status

This project is under active development. The sections below distinguish implemented setup from flows that still require end-to-end testing.

### Client authentication setup
- [x] Next.js App Router project initialized.
- [x] MongoDB client connection utility created.
- [x] Better Auth configured with the MongoDB adapter.
- [x] Email and password authentication enabled in configuration.
- [x] Google social provider credentials configured through environment variables.
- [x] Customer is the default role; the role field is not accepted as a public sign-up input.
- [x] Optional phone field added to the Better Auth user configuration.
- [x] Better Auth API route created at `/api/auth/[...all]`.
- [x] Better Auth JWT plugin enabled.
- [x] JWKS endpoint responds at `/api/auth/jwks`.
- [x] Reusable authentication client created.
- [x] Signup page with email/password and Google sign-up action created.
- [x] Login page created.
- [x] TypeScript check completed successfully after the latest auth-page changes.

### Backend foundation
- [x] Express server and health-check endpoint created.
- [x] MongoDB Atlas connection verified.
- [x] CORS, Helmet, JSON parsing, and API rate limiting configured.
- [x] Mongoose models created for WasteCategory, CollectionArea, CollectionRequest, Payment, RecyclingRecord, and Notification.
- [x] JWT verification middleware created using the frontend JWKS endpoint.
- [x] Protected test endpoint created at `GET /api/protected`.
- [x] Protected endpoint returns an unauthorized response when no Bearer token is supplied.

## Authentication configuration

The client authentication API is served from:

```text
http://localhost:3000/api/auth
```

The backend is configured to retrieve the public signing keys from:

```text
http://localhost:3000/api/auth/jwks
```

The backend's protected test endpoint is:

```text
GET http://localhost:5000/api/protected
Authorization: Bearer <token>
```

A missing-token response has been checked. A successful real-user login, token retrieval, and Express verification—including the actual JWT issuer and audience claims—still need end-to-end verification.

## Local development

### 1. Clone the client repository

```bash
git clone https://github.com/jubail-dev/smart-waste-platform-client.git
cd smart-waste-platform-client
npm install
```

### 2. Configure environment variables

Create a `.env.local` file in the client project root. Add your own values; never commit this file.

```env
BETTER_AUTH_SECRET=your_generated_secret
BETTER_AUTH_URL=http://localhost:3000
NEXT_PUBLIC_BETTER_AUTH_URL=http://localhost:3000
MONGODB_URI=your_mongodb_connection_string
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
```

For local Google OAuth testing, configure the authorized redirect URI in Google Cloud Console as:

```text
http://localhost:3000/api/auth/callback/google
```

### 3. Start the client

```bash
npm run dev
```

Open http://localhost:3000.

### 4. Backend setup

The backend is maintained in the separate server repository. Configure its own `.env` file with at least:

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
CLIENT_SIDE_URL=http://localhost:3000
```

Install backend dependencies and run the server using the scripts in the server repository.

## Planned application features

The assignment requires three roles:

- **Customer:** browse active waste categories and collection areas, submit and track pickup requests, manage profile and payments.
- **Operator:** view assigned requests, schedule collections, record actual collected weights, and submit collection details.
- **Admin:** manage categories, operators, collection areas, requests, and platform reporting.

Further planned capabilities include Stripe payment verification, recycling records, notifications, Cloudinary image uploads, a Gemini-powered assistant, dashboards, and reporting.

## Important business rules

- Public registration must not allow a user to choose the Admin or Operator role.
- Backend authorization and ownership checks must protect role-specific operations and customer records.
- Inactive waste categories must not be offered for new pickup requests; historical request snapshots must remain intact.
- Final collection charges must be calculated on the server using actual collected weight and the saved category price.
- Payment success must be verified server-side; frontend success alone is not proof of payment.
- Recyclable and non-recyclable weights must add up to the actual collected weight.

## Not yet verified / remaining work

- Complete email/password signup and login against the local MongoDB database.
- Complete Google OAuth sign-in/sign-up end to end.
- Retrieve a real authenticated JWT and verify it successfully in Express.
- Confirm JWT issuer and audience claims against the actual issued token before enforcing those checks.
- Complete role-based authorization and ownership enforcement.
- Build the public home page, navigation, footer, category listing, and service pages.
- Build Customer, Operator, and Admin dashboards and their workflows.
- Implement and test Stripe payments and webhook/idempotency handling.
- Implement Gemini assistant, Cloudinary uploads, notifications, recycling workflows, and reports.
- Run the complete assignment acceptance and responsive UI tests.

## Security notes

- Keep `.env`, `.env.local`, API keys, OAuth secrets, database credentials, and signing secrets out of Git.
- Use server-side role checks; never trust role values supplied by a public client.
- Verify payment events on the backend and make webhook processing idempotent.
- Validate request data and enforce resource ownership in backend routes.

---

This README records the implementation status at the time of this update. Features listed as planned or not yet verified should not be considered complete.
