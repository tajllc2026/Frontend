<div align="center">

# 🏗️ TAJ AL RAWNAQ TECHNICAL SERVICES L.L.C

### Internal Management Platform — Full-Stack Monorepo

> A comprehensive workforce management and financial tracking system built for  
> **TAJ AL RAWNAQ**, a Dubai-based technical services company specializing in  
> HVAC, electromechanical, plumbing, carpentry, and more.

&nbsp;

[![Next.js](https://img.shields.io/badge/Next.js-16-000000?style=for-the-badge&logo=next.js&logoColor=white)](https://nextjs.org/)
[![Express](https://img.shields.io/badge/Express-v5-000000?style=for-the-badge&logo=express&logoColor=white)](https://expressjs.com/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose%209-47A248?style=for-the-badge&logo=mongodb&logoColor=white)](https://mongoosejs.com/)
[![TailwindCSS](https://img.shields.io/badge/Tailwind_CSS-3.4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Node.js](https://img.shields.io/badge/Node.js-v20+-339933?style=for-the-badge&logo=node.js&logoColor=white)](https://nodejs.org/)
[![License: ISC](https://img.shields.io/badge/License-ISC-blue?style=for-the-badge)](https://opensource.org/licenses/ISC)

&nbsp;

[🌐 Live API](https://api.tajalglobal.com) · [📐 Data Model](https://app.eraser.io/workspace/KY74ARo7VHCOt2pxbcS3?origin=share) · [🐛 Report Bug](https://github.com/tajalrawnaq/Backend/issues)

</div>

---

## 📖 Table of Contents

- [About the Project](#-about-the-project)
- [Who This Belongs To](#-who-this-belongs-to)
- [Architecture Overview](#-architecture-overview)
- [Tech Stack](#-tech-stack)
- [Folder Structure](#-folder-structure)
- [Getting Started](#-getting-started)
- [Available Scripts](#-available-scripts)
- [API Reference](#-api-reference)
- [Authentication & RBAC](#-authentication--rbac)
- [Environment Variables](#-environment-variables)
- [Key Features](#-key-features)
- [Contributing](#-contributing)
- [Authors & Developers](#-authors--developers)
- [Important Links](#-important-links)

---

## 🏢 About the Project

This monorepo contains the **full-stack internal management platform** for TAJ AL RAWNAQ TECHNICAL SERVICES L.L.C. The platform enables the company to efficiently manage:

| Module                 | Description                                                     |
| ---------------------- | --------------------------------------------------------------- |
| **Company Overview**   | Aggregated dashboard with charts, KPIs, and real-time insights  |
| **Worker Management**  | Track workers with visa details, passport info, and documents   |
| **Employee Portal**    | CRUD and role-based management for company employees            |
| **Company Profiles**   | Manage associated company records and documentation             |
| **Payment Tracking**   | Monthly company-to-owner and owner-to-worker payment ledgers    |
| **Expenditure Log**    | Record and audit all company expenditures                       |
| **Contact / Inquiry**  | Public contact form submissions from the marketing website      |
| **Auth System**        | JWT-based authentication with refresh tokens and password reset |

---

## 👤 Who This Belongs To

| Entity                            | Role                                       |
| --------------------------------- | ------------------------------------------ |
| **TAJ AL RAWNAQ TECHNICAL SERVICES L.L.C** | Client / Business Owner (Dubai, UAE) |
| **Code2Brothers**                 | Development Team                           |

- **Client GitHub:** [@tajalrawnaq](https://github.com/tajalrawnaq)
- **Developer GitHub:** [@code2brothers](https://github.com/code2brothers)
- **Backend Repo:** [Backend_TAJ_AL_RAWNAQ](https://github.com/code2brothers/Backend_TAJ_AL_RAWNAQ)

> For production `.env` secrets, contact **skg58**.

---

## 🏛️ Architecture Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                        CLIENT BROWSER                           │
│                   (Next.js 16 + React 19)                       │
└────────────────────────────┬────────────────────────────────────┘
                             │  HTTPS (Axios)
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│                      BACKEND API SERVER                         │
│              Express v5 (Node.js ESM + TypeScript)              │
│                                                                 │
│  ┌──────────┐  ┌───────────────┐  ┌──────────────────────────┐  │
│  │  Routes  │→ │  Controllers  │→ │  Mongoose Models (v9)    │  │
│  └──────────┘  └───────────────┘  └───────────┬──────────────┘  │
│       ↑                                       │                 │
│  ┌──────────────────────┐                     ▼                 │
│  │     Middleware        │          ┌──────────────────┐        │
│  │  • JWT Auth           │          │    MongoDB Atlas  │        │
│  │  • RBAC Permissions   │          └──────────────────┘        │
│  │  • File Upload (R2)   │                                      │
│  └──────────────────────┘                                       │
└─────────────────────────────────────────────────────────────────┘
                             │
                             ▼
              ┌──────────────────────────┐
              │   Cloudflare R2 Storage  │
              │   (S3-compatible)        │
              └──────────────────────────┘
```

---

## ⚡ Tech Stack

### Frontend

| Layer              | Technology                                                  |
| ------------------ | ----------------------------------------------------------- |
| **Framework**      | Next.js 16 (App Router + Turbopack)                         |
| **Language**       | TypeScript 5.7                                              |
| **UI Library**     | React 19                                                    |
| **Styling**        | Tailwind CSS 3.4 + `tailwindcss-animate`                    |
| **Component Kit**  | Radix UI Primitives + shadcn/ui                             |
| **State — Server** | TanStack React Query v5                                     |
| **State — Client** | Redux Toolkit + React Redux                                 |
| **Forms**          | React Hook Form + Zod validation                            |
| **Charts**         | Recharts 2.15                                               |
| **Animations**     | Motion (Framer Motion) v12                                  |
| **HTTP Client**    | Axios                                                       |
| **Typography**     | Inter (Google Fonts)                                        |
| **Theming**        | next-themes (Dark / Light)                                  |
| **Notifications**  | Sonner (Toast)                                              |
| **Icons**          | Lucide React                                                |

### Backend

| Layer              | Technology                                                  |
| ------------------ | ----------------------------------------------------------- |
| **Runtime**        | Node.js v20+ (ESM)                                         |
| **Language**       | TypeScript                                                  |
| **Framework**      | Express v5                                                  |
| **Database**       | MongoDB via Mongoose v9                                     |
| **Auth**           | JWT (Access + Refresh tokens) · bcrypt                      |
| **File Storage**   | Cloudflare R2 (S3-compatible) via AWS SDK v3                |
| **File Uploads**   | Multer + multer-s3                                          |
| **Email**          | Nodemailer                                                  |
| **Code Quality**   | Prettier                                                    |
| **Dev Server**     | tsx (watch mode with HMR)                                   |

---

## 📁 Folder Structure

```
13042026/                            ← Monorepo root
│
├── 📄 README.md                     ← You are here
│
├── backend/
│   └── Backend/
│       ├── src/
│       │   ├── index.ts                          # Server entry point
│       │   ├── app.ts                            # Express app config & route mounting
│       │   ├── constants.ts                      # Shared constants & enums
│       │   │
│       │   ├── controllers/                      # Request handlers (business logic)
│       │   │   ├── user.controller.ts            #   Auth — register, login, logout, password reset
│       │   │   ├── employee.controller.ts        #   Employee CRUD
│       │   │   ├── worker.controller.ts          #   Worker CRUD + search
│       │   │   ├── company.controller.ts         #   Company CRUD
│       │   │   ├── companyExpenditure.controller.ts
│       │   │   ├── companyPaymentToOwner_Monthly.controller.ts
│       │   │   ├── ownerPaymentToWorker_Monthly.controller.ts
│       │   │   ├── company_Overview.controller.ts
│       │   │   └── contact.controller.ts         #   Public contact form
│       │   │
│       │   ├── models/                           # Mongoose schemas & models
│       │   │   ├── user.model.ts                 #   User (auth, roles, permissions)
│       │   │   ├── worker.model.ts               #   Worker (visa, passport, docs)
│       │   │   ├── company.model.ts              #   Company profiles
│       │   │   ├── companyExpenditure.model.ts
│       │   │   ├── companyPaymentToOwner_Monthly.model.ts
│       │   │   └── ownerPaymentToWorker_Monthly.model.ts
│       │   │
│       │   ├── routes/                           # Express route definitions
│       │   │   ├── user.route.ts
│       │   │   ├── employee.route.ts
│       │   │   ├── worker.route.ts
│       │   │   ├── company.route.ts
│       │   │   ├── companyExpenditure.route.ts
│       │   │   ├── companyPaymentToOwner_MonthlyRouter.route.ts
│       │   │   ├── ownerPaymentToWorker_MonthlyRouter.route.ts
│       │   │   ├── company_Overview.route.ts
│       │   │   └── contact.router.ts
│       │   │
│       │   ├── middleware/                       # Express middleware
│       │   │   ├── auth.middleware.ts            #   JWT verification
│       │   │   ├── verifyAccess.middleware.ts    #   Role & permission gate
│       │   │   └── uploadonCloudFlare.middleware.ts  #   Multer + R2 upload
│       │   │
│       │   ├── database/
│       │   │   └── connectDB.ts                 # MongoDB connection handler
│       │   │
│       │   ├── type/                            # Custom TypeScript declarations
│       │   │
│       │   └── utils/                           # Shared helpers
│       │       ├── ApiError.ts                  #   Custom error class
│       │       ├── ApiResponse.ts               #   Standardized JSON wrapper
│       │       ├── ErrorHandler.ts              #   Global error middleware
│       │       └── cloudflare.ts                #   R2 S3Client config
│       │
│       ├── public/                              # Static assets served by Express
│       ├── package.json
│       ├── tsconfig.json
│       ├── .prettierrc
│       └── .gitignore
│
└── frontend/
    └── Frontend/
        ├── app/                                 # Next.js App Router pages
        │   ├── layout.tsx                       #   Root layout (providers, fonts)
        │   ├── globals.css                      #   Global styles
        │   │
        │   ├── (public)/                        #   Public marketing pages (no auth)
        │   │   ├── page.tsx                     #     Home / Landing page
        │   │   ├── layout.tsx                   #     Public layout (header + footer)
        │   │   ├── about/                       #     About page
        │   │   ├── services/                    #     Services page
        │   │   └── contact/                     #     Contact form page
        │   │
        │   ├── login/                           #   Login page
        │   ├── forgot-password/                 #   Forgot password page
        │   ├── reset-password/                  #   Reset password page
        │   │
        │   └── dashboard/                       #   Protected dashboard area
        │       ├── layout.tsx                   #     Dashboard shell (sidebar, topbar)
        │       ├── page.tsx                     #     Company Overview (charts, KPIs)
        │       ├── workers/page.tsx             #     Worker management table
        │       ├── employees/page.tsx           #     Employee management table
        │       ├── companies/                   #     Company list + detail views
        │       │   ├── page.tsx
        │       │   └── [id]/                    #     Dynamic company detail page
        │       ├── payments/page.tsx            #     Payment tracking (tabs)
        │       └── welcome/                     #     Employee welcome page
        │
        ├── components/
        │   ├── ui/                              #   52 shadcn/ui + custom components
        │   │   ├── button.tsx, card.tsx, dialog.tsx, table.tsx ...
        │   │   ├── sidebar.tsx                  #     App sidebar navigation
        │   │   ├── chart.tsx                    #     Recharts wrapper
        │   │   ├── spinner.tsx                  #     Loading spinner
        │   │   └── upload-progress-bar.tsx      #     File upload progress
        │   │
        │   ├── dashboard/
        │   │   └── dashboard-shell.tsx          #   Dashboard layout shell component
        │   │
        │   ├── home/                            #   Landing page sections
        │   │   ├── hero-section.tsx
        │   │   ├── services-section.tsx
        │   │   ├── stats-section.tsx
        │   │   ├── how-it-works-section.tsx
        │   │   └── cta-section.tsx
        │   │
        │   ├── layout/                          #   Shared layout components
        │   │   ├── header.tsx
        │   │   ├── footer.tsx
        │   │   └── whatsapp-button.tsx
        │   │
        │   └── theme-provider.tsx               #   next-themes provider
        │
        ├── hooks/                               #   Custom React hooks
        │   ├── use-mobile.tsx                   #     Responsive breakpoint hook
        │   └── use-toast.ts                     #     Toast notification hook
        │
        ├── lib/                                 #   Utility modules
        │   ├── api.ts                           #     API endpoint functions
        │   ├── axios.ts                         #     Axios instance + interceptors
        │   ├── rbac.ts                          #     Role-based access control helpers
        │   └── utils.ts                         #     General utilities (cn, etc.)
        │
        ├── providers/                           #   React context providers
        │   ├── auth-provider.tsx                #     Auth state + token management
        │   └── query-provider.tsx               #     TanStack Query client provider
        │
        ├── types/
        │   └── index.ts                         #   Shared TypeScript interfaces
        │
        ├── styles/
        │   └── globals.css                      #   Additional global styles
        │
        ├── public/                              #   Static assets (images, favicon)
        ├── package.json
        ├── next.config.mjs
        ├── tailwind.config.ts
        ├── postcss.config.mjs
        ├── tsconfig.json
        └── components.json                      #   shadcn/ui configuration
```

---

## 🚀 Getting Started

### Prerequisites

| Requirement         | Minimum Version |
| ------------------- | --------------- |
| **Node.js**         | v20+            |
| **npm**             | v10+            |
| **MongoDB**         | Atlas or local  |
| **Cloudflare R2**   | Active bucket   |

### 1. Clone the Repository

```bash
git clone <repo-url>
cd filename
```

### 2. Backend Setup

```bash
cd backend/Backend

# Install dependencies
npm install

# Create environment file (see "Environment Variables" section below)
cp .envlocal .env

# Start development server (hot-reload)
npm run dev
```

The API server will start on `http://localhost:8000` by default.

### 3. Frontend Setup

```bash
cd frontend/Frontend

# Install dependencies
npm install

# Start development server (Turbopack)
npm run dev
```

The frontend will start on `http://localhost:3000` by default.

---

## 📜 Available Scripts

### Backend (`backend/Backend/`)

| Command           | Description                                           |
| ----------------- | ----------------------------------------------------- |
| `npm run dev`     | Start dev server with hot-reload via `tsx watch`      |
| `npm run build`   | Compile TypeScript → `dist/` directory                |
| `npm start`       | Run compiled production build from `dist/`            |

### Frontend (`frontend/Frontend/`)

| Command           | Description                                           |
| ----------------- | ----------------------------------------------------- |
| `npm run dev`     | Start Next.js dev server with Turbopack               |
| `npm run build`   | Create optimized production build                     |
| `npm start`       | Serve the production build                            |
| `npm run lint`    | Run ESLint checks                                     |

---

## 📡 API Reference

All endpoints are prefixed with **`/api/v1`**.

### 🔓 Public Routes (No Auth)

| Method | Endpoint                        | Description              |
| ------ | ------------------------------- | ------------------------ |
| POST   | `/user/register`                | Register a new user      |
| POST   | `/user/login`                   | Login & receive tokens   |
| POST   | `/user/forgot-password`         | Request password reset   |
| PATCH  | `/user/reset-password/:token`   | Reset password via token |
| POST   | `/contact`                      | Submit contact inquiry   |

### 🔐 Protected Routes (JWT Required)

<details>
<summary><strong>👤 Users</strong></summary>

| Method | Endpoint                 | Description              |
| ------ | ------------------------ | ------------------------ |
| POST   | `/user/logout`           | Logout & clear tokens    |
| GET    | `/user/current-user`     | Get current user profile |
| POST   | `/user/refresh-token`    | Refresh access token     |
| PATCH  | `/user/update-details`   | Update user details      |

</details>

<details>
<summary><strong>👷 Workers</strong></summary>

| Method | Endpoint                | Description               |
| ------ | ----------------------- | ------------------------- |
| POST   | `/worker/add`           | Add a new worker          |
| GET    | `/worker/all`           | List all workers          |
| GET    | `/worker/:visaNumber`   | Get worker by visa number |
| PATCH  | `/worker/update/:id`    | Update a worker           |

</details>

<details>
<summary><strong>🧑‍💼 Employees</strong></summary>

| Method | Endpoint                 | Description        |
| ------ | ------------------------ | ------------------ |
| POST   | `/employee/add`          | Add a new employee |
| GET    | `/employee/all`          | List all employees |
| PATCH  | `/employee/update/:id`   | Update an employee |

</details>

<details>
<summary><strong>🏢 Companies</strong></summary>

| Method | Endpoint                | Description                    |
| ------ | ----------------------- | ------------------------------ |
| POST   | `/company/add`          | Add a new company              |
| GET    | `/company/all`          | List all companies             |
| PATCH  | `/company/update/:id`   | Update a company               |
| GET    | `/company/names`        | Get all company names with IDs |

</details>

<details>
<summary><strong>💰 Payments & Expenditure</strong></summary>

**Company → Owner (Monthly)**

| Method | Endpoint                                      | Description               |
| ------ | --------------------------------------------- | ------------------------- |
| POST   | `/companyPaymentToOwner_Monthly/add`          | Add payment record        |
| GET    | `/companyPaymentToOwner_Monthly/all`          | View all monthly payments |
| PATCH  | `/companyPaymentToOwner_Monthly/update/:id`   | Update payment record     |

**Owner → Worker (Monthly)**

| Method | Endpoint                                     | Description               |
| ------ | -------------------------------------------- | ------------------------- |
| POST   | `/ownerPaymentToWorker_Monthly/add`          | Add payment record        |
| GET    | `/ownerPaymentToWorker_Monthly/all`          | View all monthly payments |
| PATCH  | `/ownerPaymentToWorker_Monthly/update/:id`   | Update payment record     |

**Company Expenditure**

| Method | Endpoint                           | Description           |
| ------ | ---------------------------------- | --------------------- |
| POST   | `/companyExpenditure/add`          | Add an expense        |
| GET    | `/companyExpenditure/all`          | List all expenditures |
| PATCH  | `/companyExpenditure/update/:id`   | Update an expense     |

</details>

<details>
<summary><strong>📊 Company Overview</strong></summary>

| Method | Endpoint               | Description               |
| ------ | ---------------------- | ------------------------- |
| GET    | `/company_Overview/`   | Aggregated dashboard data |

</details>

---

## 🔑 Authentication & RBAC

### Authentication Flow

```
1. Login  →  User submits credentials
                  ↓
2. Server  →  Returns Access Token (short-lived) + Refresh Token (HTTP-only cookie)
                  ↓
3. Client  →  Stores access token, attaches to all API requests via Authorization header
                  ↓
4. Expiry  →  Access token expires → Client calls /user/refresh-token → New token pair
                  ↓
5. Logout  →  Tokens cleared on server and client
```

### Roles & Permissions

| Role         | Access Level                                                         |
| ------------ | -------------------------------------------------------------------- |
| **`ADMIN`**  | Full access — all CRUD, user management, and system configuration    |
| **`EMPLOYEE`** | Limited access — based on individually assigned permissions        |

### Available Permissions

| Permission Key       | UI Label            | Grants Access To                      |
| -------------------- | ------------------- | ------------------------------------- |
| `COMPANY_OVERVIEW`   | Company Overview    | Dashboard, charts, KPIs               |
| `MANAGE_WORKERS`     | Manage Workers      | Worker CRUD & search                  |
| `MANAGE_EMPLOYEES`   | Manage Employees    | Employee CRUD (view only for non-admin) |
| `MANAGE_PAYMENTS`    | Manage Payments     | Payment ledger management             |
| `MANAGE_COMPANY`     | Manage Company      | Company profile management            |

> **Note:** Only admins can edit/update records. Employees with permissions can only view.

---

## 🔧 Environment Variables

### Backend (`backend/Backend/.env`)

```env
# ─── Server ───────────────────────────────────────
PORT=8000
CORS_ORIGIN=http://localhost:3000
FRONTEND_URL=<your_frontend_url>

# ─── Database ─────────────────────────────────────
MONGODB_URL=mongodb+srv://<user>:<password>@<cluster>.mongodb.net

# ─── JWT Tokens ───────────────────────────────────
ACCESS_TOKEN_SECRET=<your-access-token-secret>
ACCESS_TOKEN_EXPIRY=60m
REFRESH_TOKEN_SECRET=<your-refresh-token-secret>
REFRESH_TOKEN_EXPIRY=7d

# ─── Cloudflare R2 (S3-compatible storage) ────────
R2_ACCOUNT_ID=<your-account-id>
R2_ACCESS_KEY_ID=<your-access-key>
R2_SECRET_ACCESS_KEY=<your-secret-key>
R2_BUCKET_NAME=<your-bucket-name>
PUBLICDOMAIN=<your-publicdomain-link>

# ─── Email (Nodemailer) ──────────────────────────
SENDER=<sender-email>
SENDER_PASS=<sender-app-password>
SENDER2=<sender2-email>
SENDER_PASS2=<sender2-app-password>
RECIEVER=<receiver-email>
```

### Frontend

The frontend connects to the backend API. Configure the API base URL in `frontend/Frontend/lib/axios.ts`.

---

## ✨ Key Features

### 🎨 Frontend Highlights
- **Responsive Design** — Fully responsive across desktop, tablet, and mobile
- **Dark / Light Theming** — Toggle between themes via `next-themes`
- **Animated UI** — Motion (Framer Motion) page transitions and micro-animations
- **50+ UI Components** — Built on Radix UI primitives with shadcn/ui styling
- **Real-time Data** — TanStack React Query with automatic background refetching
- **Form Validation** — React Hook Form + Zod schema validation
- **Interactive Charts** — Recharts-powered dashboards with multiple chart types
- **Role-based Sidebar** — Dynamic navigation based on user permissions
- **File Uploads** — Progress bar with Cloudflare R2 storage integration
- **Landing Page** — Premium marketing site with hero, services, stats, and CTA sections

### ⚙️ Backend Highlights
- **Express v5** — Latest Express with modern routing and error handling
- **ESM Modules** — Native ES module support throughout
- **JWT Dual-Token Auth** — Access + Refresh token pattern with HTTP-only cookies
- **RBAC Middleware** — Fine-grained role and permission verification
- **Cloudflare R2 Integration** — S3-compatible file storage via AWS SDK v3
- **Standardized Responses** — Consistent `ApiResponse` and `ApiError` wrappers
- **Global Error Handler** — Centralized Express error middleware
- **Email Notifications** — Password reset emails via Nodemailer
- **Watch Mode** — `tsx watch` for instant development feedback

---

## 🤝 Contributing

1. Create a feature branch from `main`
2. Follow existing code style (Prettier is configured)
3. Write descriptive commit messages
4. Submit a Pull Request with a clear description of changes

---

## 👥 Authors & Developers

<table>
  <tr>
    <td align="center">
      <strong>TAJ AL RAWNAQ</strong><br />
      <sub>Client / Business Owner</sub><br />
      <a href="https://github.com/tajalrawnaq">@tajalrawnaq</a>
    </td>
    <td align="center">
      <strong>Code2Brothers</strong><br />
      <sub>Development Team</sub><br />
      <a href="https://github.com/code2brothers">@code2brothers</a>
    </td>
  </tr>
</table>

---

## 🔗 Important Links

| Resource               | Link                                                                                      |
| ---------------------- | ----------------------------------------------------------------------------------------- |
| 🌐 **Live API**       | [api.tajalglobal.com](https://api.tajalglobal.com)                                        |
| 📐 **Data Model**     | [Eraser.io Diagram](https://app.eraser.io/workspace/KY74ARo7VHCOt2pxbcS3?origin=share)   |
| 🐙 **GitHub (Client)**| [tajalrawnaq/Backend](https://github.com/tajalrawnaq/Backend)                             |
| 🐙 **GitHub (Dev)**   | [code2brothers/Backend_TAJ_AL_RAWNAQ](https://github.com/code2brothers/Backend_TAJ_AL_RAWNAQ) |
| 🐛 **Bug Reports**    | [GitHub Issues](https://github.com/tajalrawnaq/Backend/issues)                            |

---

<div align="center">

**Built with ❤️ by [Code2Brothers](https://github.com/code2brothers) for [TAJ AL RAWNAQ](https://github.com/tajalrawnaq)**

*Dubai, UAE · 2024–2026*

</div>
