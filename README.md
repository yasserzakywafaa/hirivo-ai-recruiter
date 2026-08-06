# Hirivo — AI Recruiter

An AI-powered recruiting platform that screens and interviews candidates
automatically, helping teams build a shortlist of top talent up to 20x faster.

The application pairs a conversational AI interviewer with a recruiter
dashboard, so candidates can apply through a unique link, complete a
structured AI interview, and land in a ranked, searchable pipeline.

## ✨ Features

- **AI screening & interviews** — conversational, video-based interviews powered by AI personas, in multiple languages.
- **Recruiter dashboard** — manage jobs, candidates, interviews, and integrations from one place.
- **Multi-language & i18n** — English, German, and Arabic (including full RTL support).
- **ATS-friendly** — embed job applications into an existing hiring system or host them directly.
- **Billing & plans** — usage-based limits for interview minutes and candidate volume.

## 🧱 Tech Stack

- **Frontend** (`client/`): Next.js (App Router), TypeScript, Material UI, `next-intl`.
- **Backend** (`server/`): Node.js + TypeScript API.

## 📁 Project Structure

```
.
├── client/   # Next.js frontend (marketing site + dashboard)
└── server/   # Node.js backend API
```

## ✅ Prerequisites

- Node.js (LTS recommended)
- yarn

## 🚀 Getting Started

Clone the repository:

```bash
git clone https://github.com/yasserzakywafaa/rp-recruiter.git
cd rp-recruiter
```

### 1. Backend

```bash
cd server
yarn install
```

Create a `.env` file in `server/` and configure the required variables
(database connection, JWT secret, third-party API keys, etc.):

```bash
PORT=4000
DATABASE_URL=your_database_connection_string
JWT_SECRET=your_jwt_secret
```

Start the development server:

```bash
yarn start
```

### 2. Frontend

In a new terminal:

```bash
cd client
yarn install
```

Create a `.env.local` file in `client/` and point it at your backend:

```bash
NEXT_PUBLIC_API_URL=http://localhost:4000/api
```

> Client-side variables exposed to the browser **must** be prefixed with `NEXT_PUBLIC_`.

Start the development client:

```bash
yarn dev
```

## 🔑 Environment Variables

Both apps read configuration from environment files. Never commit real
`.env` / `.env.local` files — keep them in `.gitignore`.

## 📜 Common Scripts

Run inside the `client` or `server` directory:

- `dev` — start with hot-reloading
- `build` — compile for production
- `start` — start the production build
- `lint` — run the linter

## 📄 License

This project is provided for portfolio and demonstration purposes.

---

Built with ❤️ using Next.js.
