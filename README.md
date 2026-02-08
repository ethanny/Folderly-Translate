# Folderly Translate

A collaborative translation management app for **XCStrings** (Apple’s string catalog format). Upload base `.xcstrings` files, manage keys and translations per language, and export localized catalogs. Built with Next.js and [InstantDB](https://instantdb.com) for real-time sync and auth.

## Features

- **XCStrings workflow** — Upload base files, edit string keys and comments, add language projects, and export `.xcstrings`
- **Role-based access** — Admins create/delete projects and manage users; translators edit and export
- **Magic link auth** — Sign in with email (no passwords); see [AUTH_README.md](./AUTH_README.md) for roles and setup
- **Real-time collaboration** — InstantDB powers live updates and presence
- **Theme** — Light/dark mode with system preference support

## Tech Stack

- **Next.js 15** (App Router, Turbopack)
- **React 19**
- **InstantDB** — backend, auth, and real-time data
- **Tailwind CSS 4** — styling
- **Radix UI** — accessible components
- **TypeScript**

## Getting Started

### Prerequisites

- Node.js 18+
- An [InstantDB](https://instantdb.com) app (for backend and auth)

### 1. Clone and install

```bash
git clone <your-repo-url>
cd Folderly-Translate
npm install
```

### 2. Configure InstantDB

Create a `.env.local` in the project root:

```bash
NEXT_PUBLIC_INSTANT_APP_ID=your_instant_app_id
```

Use your InstantDB app ID from the [InstantDB dashboard](https://instantdb.com/dash). Enable **Magic code** auth in the dashboard so users can sign in with email.

### 3. Run the dev server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). You’ll see the login screen; sign in with your email and the magic code sent to your inbox.

### 4. First-time roles

- New users get the **Translator** role by default.
- To get an **Admin**: promote the first user in the InstantDB dashboard, or have an existing admin use the in-app User Management section.

Details on roles, permissions, and troubleshooting: [AUTH_README.md](./AUTH_README.md).

## Scripts

| Command        | Description                |
|----------------|----------------------------|
| `npm run dev`  | Start dev server (Turbopack) |
| `npm run build`| Production build           |
| `npm run start`| Start production server    |
| `npm run lint` | Run Next.js lint           |

## Project Structure

```
app/
├── components/       # Page and feature components
│   ├── Auth/         # Login, user menu, role guard
│   ├── Admin/        # User management (admin only)
│   └── ...           # XCStrings editor, tables, dialogs
├── contexts/         # Auth and theme context
├── page.tsx          # Home (login or main app)
└── layout.tsx
lib/
├── instant.ts        # InstantDB client init
└── utils.ts
instant.schema.ts     # InstantDB schema (users, projects, strings, etc.)
```

## Learn More

- [Next.js Documentation](https://nextjs.org/docs)
- [InstantDB Docs](https://instantdb.com/docs)
- [XCStrings (Apple)](https://developer.apple.com/documentation/xcode/localizing-and-varying-text-with-a-string-catalog)
