# Next Photos Frontend

A photo-sharing web app with a social feed, real-time messaging and an admin console.

![Next.js](https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![MUI](https://img.shields.io/badge/MUI-v7-007FFF?logo=mui&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-v4-06B6D4?logo=tailwindcss&logoColor=white)

## Overview

Next Photos Frontend is the web client for a photo-sharing platform. People sign up, publish photos to a shared feed, and interact with each other's posts through likes, comments and bookmarks. Every user has a profile page with their posts, an archive for posts they've taken down, and a collection of bookmarked photos from others.

Conversations happen in built-in chat. Users can message each other directly or create group conversations, see who is online, reply to, edit and delete messages, and send photos from the platform straight into a chat.

Administrators get a separate console with an overview dashboard (user and photo totals plus a daily activity chart) and tools for managing users and photos. Access is controlled by role, so regular users never see the admin area.

The app is a Next.js (App Router) and TypeScript project with a dark MUI interface. It talks to a separate **NestJS backend** over REST for data and Socket.IO for real-time chat.

<br />

## Screenshots

### Feed and posts

<table>
  <tr>
    <td width="50%" align="center">
      <img src="docs/ui/feed.png" alt="Feed" />
      <br />
      <sub><b>Feed.</b> Posts from every user with like, comment and bookmark actions. The side navigation links to search, your profile, messages and settings.</sub>
    </td>
    <td width="50%" align="center">
      <img src="docs/ui/post_preview.png" alt="Post preview with comments" />
      <br />
      <sub><b>Post popup.</b> The full image next to the comment thread, with like and bookmark buttons and a field for adding a comment.</sub>
    </td>
  </tr>
</table>

<br />

### Profiles

<table>
  <tr>
    <td width="50%" align="center">
      <img src="docs/ui/profile_current_user.png" alt="Current user profile" />
      <br />
      <sub><b>Your profile.</b> Post count and bio, <i>Edit profile</i> and <i>New post</i> actions, and <i>Posts</i>, <i>Archived</i> and <i>Bookmarked</i> tabs.</sub>
    </td>
    <td width="50%" align="center">
      <img src="docs/ui/profile_user.png" alt="Another user's profile" />
      <br />
      <sub><b>Another user's profile.</b> Their posts and join date, with a <i>Message</i> button that starts a direct chat.</sub>
    </td>
  </tr>
</table>

<br />

### Real-time chat

<table>
  <tr>
    <td width="50%" align="center">
      <img src="docs/ui/messages_dm.png" alt="Direct message" />
      <br />
      <sub><b>Direct message.</b> Conversation list with presence dots, shared photos with captions, and reply, edit and delete actions on each message.</sub>
    </td>
    <td width="50%" align="center">
      <img src="docs/ui/messages_group.png" alt="Group chat with members panel" />
      <br />
      <sub><b>Group chat.</b> Members panel showing owner, admin and member roles with online status, and system messages for renames and new members.</sub>
    </td>
  </tr>
</table>

<br />

### Search, settings and home

<table>
  <tr>
    <td width="33%" align="center">
      <img src="docs/ui/search_account.png" alt="Search accounts" />
      <br />
      <sub><b>Search.</b> Find accounts by username as you type.</sub>
    </td>
    <td width="33%" align="center">
      <img src="docs/ui/settings_main.png" alt="Account settings" />
      <br />
      <sub><b>Settings.</b> Change your avatar URL, username, email and bio.</sub>
    </td>
    <td width="33%" align="center">
      <img src="docs/ui/homepage.png" alt="Home page" />
      <br />
      <sub><b>Home page.</b> Landing page with a welcome message and recent posts.</sub>
    </td>
  </tr>
</table>

<br />

### Admin console

Available only to accounts with the admin role. A collapsible icon sidebar switches between the dashboard, users and photos.

<table>
  <tr>
    <td width="50%" align="center" valign="top">
      <img src="docs/ui/admin_home.png" alt="Admin dashboard" />
      <br />
      <sub><b>Dashboard.</b> Totals for users, photos, published and archived posts, plus a chart of posts over the last 10 days (empty here because there are no recent posts).</sub>
    </td>
    <td width="50%" align="center" valign="top">
      <img src="docs/ui/admin_users.png" alt="Admin users list" />
      <br />
      <sub><b>Users.</b> Data grid with filters for ID, email, username, role and join date, role and status badges, and edit, deactivate, role and delete actions per row.</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center" valign="top">
      <img src="docs/ui/admin_user.png" alt="Admin user detail" />
      <br />
      <sub><b>User detail.</b> Edit a user's username, email, bio and password, and manage all of their posts from a paginated grid with view, publish or archive, edit and delete actions.</sub>
    </td>
    <td width="50%" align="center" valign="top">
      <img src="docs/ui/admin_post.png" alt="Admin photo detail" />
      <br />
      <sub><b>Photo detail.</b> Image preview, an edit form for title, description and URL with a published toggle, and details such as author, created date and status.</sub>
    </td>
  </tr>
</table>

<br />

## Key Features

| Area | What you can do |
| --- | --- |
| **Accounts** | Register, log in, and use role-based access (user / admin) |
| **Photos** | Browse the feed, open a post, like, comment, bookmark, create posts, archive posts |
| **Profiles** | View your own and other users' profiles, edit your bio, username, email and avatar |
| **Search** | Find accounts with debounced search |
| **Chat** | Direct and group chats with presence, replies, edit/delete, photo sharing, member management |
| **Admin** | Dashboard with stat cards and a daily activity chart, plus data grids for managing photos and users |

<br />

## Technology Stack

| Layer | Technology |
| --- | --- |
| Framework | Next.js 16 (App Router), React 19, TypeScript 5 |
| UI | MUI v7 (dark theme), MUI X Charts and DataGrid, Tailwind CSS v4, Emotion with an SSR registry |
| State | Zustand (auth persisted to localStorage, chat), TanStack React Query (server state) |
| Forms | React Hook Form + Zod |
| Networking | Axios, Socket.IO client |
| Tooling | ESLint 9, `date-fns` |

<br />

## Architecture

```mermaid
flowchart LR
    User(["👤 User / Admin"])

    subgraph FE["⚛️ Next.js 16 frontend · :4000"]
        direction TB
        Routes["<b>App Router</b><br/>(auth) · (generic)<br/>(chat) · (admin)"]
        Hooks["<b>Hooks</b><br/>TanStack React Query"]
        Stores["<b>Zustand stores</b><br/>auth · chat"]
        Api["<b>Axios API modules</b><br/>JWT request interceptor"]
        Socket["<b>SocketProvider</b><br/>Socket.IO client"]

        Routes --> Hooks
        Routes --> Stores
        Hooks --> Api
        Socket -->|"messages · presence"| Stores
    end

    subgraph BE["🛠️ NestJS backend · :3000"]
        direction TB
        Rest["<b>REST API</b><br/>auth · photos · users<br/>likes · comments · bookmarks"]
        Gateway["<b>WebSocket gateway</b><br/>/chat namespace"]
    end

    User --> Routes
    Api -->|"HTTP + Bearer JWT"| Rest
    Socket <-->|"real-time events"| Gateway

    classDef user fill:#1e293b,stroke:#94a3b8,color:#f1f5f9
    classDef fe fill:#0c4a6e,stroke:#38bdf8,color:#e0f2fe
    classDef state fill:#4c1d95,stroke:#a78bfa,color:#ede9fe
    classDef net fill:#134e4a,stroke:#2dd4bf,color:#ccfbf1
    classDef be fill:#7f1d1d,stroke:#f87171,color:#fee2e2

    class User user
    class Routes,Hooks fe
    class Stores state
    class Api,Socket net
    class Rest,Gateway be

    style FE fill:#0b1220,stroke:#38bdf8,stroke-width:2px,color:#e0f2fe
    style BE fill:#1a0b0b,stroke:#f87171,stroke-width:2px,color:#fee2e2
```

- **Route groups** split the app by audience:
  - `(auth)` login and register
  - `(generic)` feed, photos, profile, search, settings, privacy
  - `(chat)` conversations
  - `(admin)` dashboard and management pages, restricted to the admin role
- **Auth state** lives in a Zustand store (`src/store/auth.store.ts`), persisted under the `auth` key. It exposes `isAdmin()` and `isLoggedIn()`.
- **API layer:** `src/lib/api/axios.ts` attaches the JWT from localStorage to every request. A 401 is returned to the caller, with no automatic redirect or reload. Per-domain modules (`auth`, `photos`, `users`, `likes`, `comments`, `bookmarks`, `chat`) are used through hooks in `src/hooks/`, and mutations invalidate the relevant query keys.
- **Realtime:** `SocketProvider` keeps the chat socket connected and syncs messages, conversations and presence into the chat store.

<br />

## Getting Started

### Prerequisites

- Node.js 20 or newer and npm
- The NestJS backend running (default `http://localhost:3000`)

### Installation

```bash
git clone <repository-url>
cd nest-photos-frontend
npm install
```

### Configuration

Create a `.env.local` file in the project root:

```bash
# Backend URL used by the browser (Axios and Socket.IO)
NEXT_PUBLIC_API_URL=http://localhost:3000

# Optional: target of the /api/* rewrite in next.config.ts (defaults to http://localhost:3000)
API_URL=http://localhost:3000
```

### Run

```bash
npm run dev      # development server on http://localhost:4000
npm run build    # production build
npm run start    # production server on port 4000
npm run lint     # ESLint
```

<br />

## Project Structure

```
src/
├── app/
│   ├── (auth)/        login, register
│   ├── (generic)/     feed, photos, profile, search, settings, privacy
│   ├── (chat)/        conversations
│   └── (admin)/       dashboard, photo and user management
├── components/
│   ├── admin/         sidebar, filter bar, photo preview
│   ├── chat/          conversation view, message bubbles, members panel
│   ├── home/          recent posts
│   ├── layout/        navbar, feed side navigation
│   └── providers/     MUI, React Query and Emotion providers
├── hooks/             React Query and utility hooks
├── lib/
│   ├── api/           axios instance and per-domain API modules
│   ├── chat/          chat types and helpers
│   ├── socket/        Socket.IO client
│   └── validators/    Zod schemas
└── store/             Zustand stores (auth, chat)

docs/ui/               README screenshots
```

The `@/*` alias maps to `./src/*`.

<br />

## Conventions

- Forms use React Hook Form with Zod schemas from `src/lib/validators/`.
- Server state goes through React Query. Client-only state goes through Zustand.
- API calls live in `src/lib/api/*.api.ts` and are consumed through hooks, not called directly from components.
- Run `npm run lint` before committing.

<br />

## Testing

There is no automated test suite yet. Check changes with:

```bash
npm run lint
npm run build
```

<br />

## License

No license file is included.
