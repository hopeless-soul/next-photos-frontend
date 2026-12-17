# Next Photos Frontend

A photo-sharing web app built with Next.js (App Router). Users share photos, like, comment and bookmark, follow profiles and chat in real time; admins manage users and photos from a dashboard.

## Technology Stack

- **Framework:** Next.js 16 (App Router), React 19, TypeScript
- **UI:** MUI v7 (dark theme) with MUI X Charts / DataGrid, Tailwind CSS v4, Emotion (SSR registry)
- **State:** Zustand (auth and chat, auth persisted to localStorage), TanStack React Query (server state)
- **Forms:** React Hook Form + Zod
- **HTTP / realtime:** Axios, Socket.IO client

## Architecture

```
Browser ── Next.js frontend (:4000) ── REST + WebSocket ── NestJS backend (:3000)
```

- `src/lib/api/axios.ts` attaches the JWT from localStorage to each request. A 401 is passed back to the caller; there is no automatic redirect or reload.
- API calls live in `src/lib/api/*.api.ts` and are used through hooks in `src/hooks/`. Mutations invalidate the relevant query keys.
- `SocketProvider` keeps the chat socket connected and syncs messages, conversations and presence into the chat store.

## Getting Started

**Prerequisites:** Node.js 20+, npm, and the NestJS backend running (default `http://localhost:3000`).

```bash
npm install
```

Create `.env.local`:

```bash
NEXT_PUBLIC_API_URL=http://localhost:3000
```

```bash
npm run dev     # development server on http://localhost:4000
npm run build   # production build
npm run start   # production server on port 4000
npm run lint    # ESLint
```

## Project Structure

```
src/
├── app/
│   ├── (auth)/      login, register
│   ├── (generic)/   feed, photos, profile, search, settings, privacy
│   ├── (chat)/      conversations
│   └── (admin)/     dashboard, photo and user management (admin role only)
├── components/      admin, chat, layout, providers and shared UI
├── hooks/           React Query and utility hooks
├── lib/
│   ├── api/         axios instance and per-domain API modules
│   ├── chat/        chat types and helpers
│   ├── socket/      Socket.IO client
│   └── validators/  Zod schemas
└── store/           Zustand stores (auth, chat)
```

`@/*` maps to `./src/*`.

## Key Features

- Register, log in, and role-based access (user / admin)
- Photo feed, photo pages, likes, comments, bookmarks
- User profiles, search and settings
- Real-time direct and group chat with presence, replies and photo sharing
- Admin dashboard with charts and data grids

## Conventions

- Forms use React Hook Form with Zod schemas in `src/lib/validators/`.
- Server state goes through React Query; client-only state through Zustand.
- Run `npm run lint` before committing.

## Testing

There is no automated test suite yet. Check changes with `npm run lint` and `npm run build`.

## License

No license file is included.
