# Feedback Exchange Platform

A two-sided feedback marketplace that connects **developers/companies** with **verified reviewers** to collect **authentic, structured, and high-quality product feedback**, while fairly compensating reviewers through an escrow-based payment system.

---

## 🌐 Live

| What | Link |
| --- | --- |
| Web app (Vercel) | https://youneedthis-iota.vercel.app |
| API (Render) | https://youneedthis.onrender.com |
| API docs (Swagger) | https://youneedthis.onrender.com/swagger-ui.html |

Create an account on the sign-up form and choose Developer or Reviewer. The demo logins listed under "Run it locally" only exist on a local run.

The web app is built from `frontend/` on Vercel with `VITE_API_URL` pointing at the Render API. The API runs from `backend/` on Render (Docker) with a PostgreSQL database on Neon. The API is on a free instance that sleeps when idle, so the first request after a break is slow.

---

## 🚀 Project Overview

Modern developers struggle to get **actionable and trustworthy feedback** for their apps and websites.  
At the same time, skilled reviewers often spend time reviewing products without proper recognition or incentives.

This platform solves both problems by creating a **controlled feedback economy** where:

- Developers pay for **validated feedback**
- Reviewers earn money for **genuine, effort-based reviews**
- Payments are released only after **quality verification**

---

## 🎯 Key Objectives

- Ensure **authentic and meaningful feedback**
- Prevent spam, fake reviews, and copy-paste submissions
- Provide **structured review workflows**
- Implement **secure escrow-based payments**
- Build a **scalable, AI-ready architecture**

---

## 👥 User Roles

### 1️⃣ Developer / Company

Developers can:
- Submit their **app (Play Store only)** or **verified website**
- Define **what needs to be reviewed** (UX, bugs, performance, accessibility, etc.)
- Set:
  - Reviewer quality tier
  - Pay per feedback
  - Number of reviewers required
  - Proof requirements (screenshots, steps, recordings)
- Deposit the total payment upfront (escrow)
- View verified feedback and analytics
- Rate reviewers and request clarifications
- Withdraw unused funds if the feedback request is closed early

---

### 2️⃣ Reviewer

Reviewers can:
- Browse available feedback projects
- See:
  - Company/Developer name
  - Review difficulty level
  - Payment per review
  - Remaining review slots
  - Estimated time to complete
- Accept a project and follow **structured review tasks**
- Submit feedback with required proofs
- Receive a **review quality score**
- Get paid if the submission meets quality standards
- Build a **reputation score** to unlock better-paying tasks

---

## 🔐 Security & Trust Measures

- Only **Google Play Store apps** are allowed (no APK uploads)
- Websites must be served over **HTTPS**
- No direct file uploads from developers
- Escrow-based payment flow ensures fairness for both parties

---

## 🧠 Review Authenticity & Quality Verification

To ensure feedback is real and effort-based, the platform analyzes:

### ✔ Structured Task Completion
- Mandatory steps defined by the developer
- Section-wise minimum content requirements

### ✔ Behavioral Analysis
- Time spent on each task
- Sudden long text pastes
- Extremely fast submissions
- Inactivity or abnormal typing patterns

### ✔ Originality Checks
- Similarity comparison with other reviews on the same project
- Comparison with reviewer’s past submissions

### ✔ Final Review Score
Each submission has to meet these rules before it can be paid:

- one review per reviewer per project, only for projects the reviewer took
- a rating from 1 to 5 and a written comment (the app asks for at least 20 characters)
- the developer who owns the project approves or rejects it; approval pays the reviewer from escrow, rejection pays nothing
- every approved review adds 10 points to the reviewer's reputation score
- developer and reviewer can talk about a review in a conversation thread



---

## 🧱 Architecture

| Part | Tech | Folder |
| --- | --- | --- |
| API | Spring Boot 3, Spring Security (JWT), Spring Data JPA | [`backend/`](backend) |
| Web app | React 18, TypeScript, Vite, React Router | [`frontend/`](frontend) |
| Database | H2 in memory for local work, PostgreSQL in production | |

The web app talks to the API over HTTPS with a bearer token. There are no cookies.

## ▶️ Run it locally

You need Java 17+, Maven (or the included `mvnw`) and Node 20+.

```bash
# 1. API on http://localhost:8080 (dev profile, in-memory H2, demo data included)
cd backend
mvn spring-boot:run

# 2. Web app on http://localhost:5173
cd frontend
cp .env.example .env
npm install
npm run dev
```

To try Razorpay locally, put your test keys in `backend/.env` (it is git-ignored) and start the API from `backend/`:

```properties
RAZORPAY_KEY_ID=rzp_test_...
RAZORPAY_KEY_SECRET=...
```

`/payments/mode` then answers `razorpay` and checkout opens Razorpay's test window. Without the file nothing changes: the app reads real environment variables as before, so hosted deploys are unaffected.

Demo logins (dev profile only, recreated on every start):

| Role | Email | Password |
| --- | --- | --- |
| Developer | `developer@demo.dev` | `Demo@1234` |
| Reviewer | `reviewer@demo.dev` | `Demo@1234` |
| Super admin | `admin@demo.dev` | `Demo@1234` |

Swagger UI for the API: http://localhost:8080/swagger-ui.html

## ✅ Checks

```bash
cd backend  && mvn verify                                  # integration tests
cd frontend && npm run typecheck && npm test && npm run build
```

The same checks run in GitHub Actions on every pull request (`.github/workflows/ci.yml`).

## ⚙️ Configuration

### Backend

| Variable | Used when | Meaning |
| --- | --- | --- |
| `SPRING_PROFILES_ACTIVE` | always | `dev` (default) or `prod` |
| `JWT_SECRET` | prod | Signing secret, at least 32 characters |
| `DB_URL`, `DB_USERNAME`, `DB_PASSWORD` | prod | PostgreSQL connection |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | prod, optional | Creates one admin account at startup (password at least 8 characters) |
| `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET` | to take payments | Razorpay dashboard, Settings, API keys |
| `RAZORPAY_WEBHOOK_SECRET` | with payments | Secret of the webhook below |
| `PAYMENTS_SIMULATE` | testing only | `true` funds projects without money. On by default only in `dev` |
| `SUPABASE_URL`, `SUPABASE_ANON_KEY` | optional | Turns on Supabase sign-in |
| `CORS_ALLOWED_ORIGINS` | prod | Comma separated frontend origins, for example `https://my-app.vercel.app`. Defaults to `*` |

### Frontend

| Variable | Meaning |
| --- | --- |
| `VITE_API_URL` | Base URL of the API, no trailing slash. Defaults to `http://localhost:8080` |
| `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` | Same Supabase project as the API. Empty means email and password only |

## 💳 Set up Razorpay

1. Create API keys (start with test mode) and set the two key variables on the API host.
2. Add a webhook `https://YOUR-API/payments/webhook` for the `order.paid` event and set its secret as `RAZORPAY_WEBHOOK_SECRET`.
3. Reviewer payouts are manual: the super admin pays the UPI ID and marks the request paid.

## 🔐 Set up Google and email sign-in (Supabase)

1. Create a Supabase project and copy its URL and anon key into the variables above.
2. Authentication, Providers: enable Google. Keep "Confirm email" on.
3. Authentication, URL configuration: add `https://YOUR-WEB-APP/auth/callback` and `https://YOUR-WEB-APP/reset-password` as redirect URLs.

## 🔌 API overview

All endpoints except sign up and login need `Authorization: Bearer <token>`.

| Method and path | Who | What |
| --- | --- | --- |
| `POST /api/v1/auth/register`, `POST /api/v1/auth/login` | anyone | Create an account, get a token |
| `GET /users/me` | any | Current profile |
| `POST /projects` | developer | Create a project |
| `GET /projects/mine` | developer | My projects |
| `POST /payments/deposit/{projectId}` | developer (owner) | Fund the escrow once |
| `GET /projects` | reviewer | Funded projects with open slots |
| `POST /projects/{id}/assign` | reviewer | Take a project |
| `GET /projects/assigned` | reviewer | Projects I took |
| `GET /projects/{id}` | any | One project |
| `POST /api/v1/feedback/project/{id}` | reviewer | Submit feedback (one per project) |
| `GET /api/v1/feedback/mine` | reviewer | My feedback |
| `GET /api/v1/feedback/received`, `GET /api/v1/feedback/project/{id}` | developer | Feedback on my projects |
| `POST /api/v1/feedback/{id}/approve`, `.../reject` | developer (owner) | Decide. Approve pays the reviewer from escrow |
| `GET`, `POST /feedback-comments/{feedbackId}` | the two people involved | Conversation about a feedback |
| `GET /wallet`, `POST /wallet/withdraw` | any, reviewer | Wallet balance, withdraw (the super admin pays it out) |
| `GET /api/v1/dashboard/developer`, `.../reviewer` | matching role | Dashboard numbers |
| `POST /payments/order/{projectId}`, `POST /payments/verify` | developer (owner) | Razorpay checkout |
| `POST /api/v1/auth/supabase` | anyone | Exchange a Supabase token |
| `GET /api/v1/public/products`, `.../stats` | anyone | Home page data |
| `/admin/**` | super admin | Users, products, reviews, payments, payouts |
| `GET /notifications`, `POST /notifications/read-all` | any | Notifications |

Errors look like `{"message": "...", "timestamp": "..."}` with a 400, 401, 403, 404 or 409 status.

## ☁️ Deploy the frontend to Vercel

1. Import the repository in Vercel and set **Root Directory** to `frontend`. `frontend/vercel.json` already sets the Vite build and rewrites every path to `index.html`, so links such as `/projects/3` survive a refresh.
2. Add the environment variable `VITE_API_URL` with your backend URL (no trailing slash).
3. On the backend host set `CORS_ALLOWED_ORIGINS` to the Vercel URL, for example `https://your-app.vercel.app`. Without it the browser blocks API calls from the new origin.

CLI alternative: `cd frontend && vercel --prod`.
