# Instant Code Debug Helper

A React + Firebase web app that analyzes code snippets, gives issue/suggestion feedback, and lets authenticated users save, review, and manage their debugging sessions.

---

## Table of Contents

- [What this project does](#what-this-project-does)
- [Core capabilities](#core-capabilities)
- [How the app works (end-to-end)](#how-the-app-works-end-to-end)
- [Tech stack](#tech-stack)
- [Project structure](#project-structure)
- [Routes and access rules](#routes-and-access-rules)
- [Data model (Firestore)](#data-model-firestore)
- [Environment variables](#environment-variables)
- [Local setup](#local-setup)
- [Firebase setup checklist](#firebase-setup-checklist)
- [Run, build, and preview](#run-build-and-preview)
- [Deploy to Firebase Hosting](#deploy-to-firebase-hosting)
- [Troubleshooting](#troubleshooting)
- [Known limitations](#known-limitations)
- [Security notes](#security-notes)
- [Future improvements](#future-improvements)

---

## What this project does

This app helps users debug code snippets quickly:

1. User pastes code.
2. User chooses a language.
3. App analyzes the snippet.
4. App shows:
   - likely correctness,
   - summary,
   - detected issues,
   - suggestions.
5. If user is logged in, they can save the result to history and review it later.

The app supports **dual analysis modes**:

- **Guest mode (not logged in):** local heuristic checks only.
- **Authenticated mode (logged in):** attempts Gemini AI analysis first, then falls back to guest heuristic if AI fails.

---

## Core capabilities

### 1) Authentication (Firebase Auth)
- Email/password sign-up and login.
- Protected pages redirect unauthenticated users to `/login`.
- Logout action is protected with a confirmation modal.
- Password update is available in Settings.

### 2) Code Analysis
- Supports JavaScript, Python, Java, and C++ selection in UI.
- **Guest heuristic engine** checks for:
  - unbalanced brackets,
  - very short snippets,
  - null/undefined usage hints,
  - nested loops hint,
  - long snippet modularization hint,
  - `var` usage,
  - `console.log` traces.
- **AI mode (Gemini):** asks for structured JSON containing correctness, summary, issues, suggestions, and issue type.

### 3) Session Persistence (Firestore)
Authenticated users can save analyses including:
- source code,
- summary/issues/suggestions,
- issue type tag,
- language,
- confidence score (1–5),
- created timestamp.

### 4) Dashboard
- Total sessions
- Correctness percentage
- Top issue tag
- Top language
- Search/filter quick view of recent sessions

### 5) History Management
- Search and multi-filter by language, status, and tag.
- Rename session summary.
- Delete session with confirmation modal.
- Expand/collapse code and details.

### 6) UX details
- Toast notifications for success/error actions.
- Lazy-loaded route pages with Suspense fallback.
- Consistent terracotta theme via Tailwind extension.

---

## How the app works (end-to-end)

```text
UI (Home page)
  └─> analyzeCode(code, language, isAuthenticated)
         ├─ if logged in:
         │    └─> analyzeWithAI() via Gemini API
         │          └─ parse strict JSON response
         │
         └─ fallback:
              └─ local heuristic checks

Result shown in DebugOutput
  └─ if logged in:
       └─ SaveButton -> saveDebugSession() -> Firestore

Saved data
  ├─ Dashboard: aggregated metrics + quick filters
  └─ History: full list, rename, delete (with confirmation)
```

---

## Tech stack

- **Frontend:** React 18, React Router v6
- **Build tool:** Vite 5
- **Styling:** Tailwind CSS 3 + PostCSS + Autoprefixer
- **Auth & DB:** Firebase Auth + Firestore
- **AI provider:** Gemini Flash API (direct browser call in current implementation)
- **Hosting:** Firebase Hosting

---

## Project structure

```text
src/
  components/
    auth/           # login/signup form components
    debug/          # code input, result view, save session controls
    layout/         # app shell, route guard, modal, toast
  config/
    firebase.js     # Firebase app/auth/firestore initialization
  context/
    AuthContext.jsx # auth state provider using onAuthStateChanged
  hooks/
    useAuth.js      # auth context hook
  pages/
    Home.jsx        # analyze code workflow
    Dashboard.jsx   # metrics + quick history preview
    History.jsx     # manage saved sessions
    Settings.jsx    # password update
    Login.jsx/Register.jsx
    Plans.jsx
  services/
    analyzeService.js   # orchestrates AI + fallback logic
    aiService.js        # Gemini API integration
    authService.js      # Firebase auth wrappers
    firestoreService.js # CRUD for sessions
```

---

## Routes and access rules

| Route | Page | Access |
|---|---|---|
| `/` | Home (analyze code) | Public |
| `/login` | Login | Public |
| `/register` | Register | Public |
| `/dashboard` | Dashboard | Auth required |
| `/history` | History | Auth required |
| `/settings` | Settings | Auth required |
| `/plans` | Plans | Public |

Protected routes are wrapped in `ProtectedRoute` and redirect to `/login` if no authenticated user exists.

---

## Data model (Firestore)

Each user has a subcollection:

```text
users/{userId}/sessions/{sessionId}
```

Session document shape:

```json
{
  "code": "string",
  "summary": "string",
  "issues": ["string"],
  "suggestions": ["string"],
  "isLikelyCorrect": true,
  "language": "JavaScript",
  "confidence": 3,
  "tag": "Logic Error",
  "createdAt": "Firestore serverTimestamp"
}
```

---

## Environment variables

Create a `.env` file at project root with:

```dotenv
VITE_FIREBASE_API_KEY=your_firebase_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id
VITE_GEMINI_API_KEY=your_gemini_api_key
```

> Important: Do not commit real keys to public repositories.

---

## Local setup

### Prerequisites
- Node.js 18+
- npm 9+
- A Firebase project (Auth + Firestore enabled)
- A Gemini API key

### Installation

```bash
npm install
```

### Configure env

1. Create `.env` in root.
2. Paste the variables from [Environment variables](#environment-variables).

### Start dev server

```bash
npm run dev
```

Then open the local Vite URL (typically `http://localhost:5173`).

---

## Firebase setup checklist

1. Create/select Firebase project.
2. Enable **Authentication → Email/Password**.
3. Enable **Firestore Database**.
4. Add a **Web App** in Firebase project settings.
5. Copy Firebase config values into `.env`.
6. Ensure Firestore security rules allow user-scoped read/write as needed.

Example concept for rules (adapt before production):

```txt
Allow user to read/write only: users/{uid}/sessions/** where request.auth.uid == uid
```

---

## Run, build, and preview

```bash
npm run dev      # start development server
npm run build    # create production build in dist/
npm run preview  # preview built app locally
npm run lint     # run eslint (if configured)
```

---

## Deploy to Firebase Hosting

This repo already includes `firebase.json` configured to serve from `dist/` and rewrite SPA routes to `index.html`.

### Typical deployment flow

```bash
npm run build
firebase login
firebase use --add   # first-time project mapping if needed
firebase deploy
```

---

## Troubleshooting

### 1) `Missing VITE_GEMINI_API_KEY`
- Add `VITE_GEMINI_API_KEY` to `.env`.
- Restart dev server after editing env files.

### 2) AI call fails / quota exceeded
- App should fall back to guest heuristic mode for logged-in users.
- Check browser console for API status code details.

### 3) Firestore permission errors
- Verify Firestore rules for authenticated user access.
- Confirm `currentUser.uid` maps to your expected path.

### 4) Protected pages always redirect to login
- Confirm user is authenticated in Firebase Auth.
- Ensure `AuthProvider` wraps Router tree (already done in this app).

### 5) Password update fails with recent-login error
- Re-authenticate by logging out/in, then retry in Settings.

---

## Known limitations

- Gemini call is made directly from frontend; production apps should proxy via secure backend.
- `confidence` is user input, not model confidence.
- Heuristic analyzer is intentionally basic and not a full parser/linter.
- Plans page is UI-only (buttons disabled).

---

## Security notes

- Move AI requests to a server-side endpoint before production release.
- Restrict Firebase keys by domain and API scopes where possible.
- Keep Firestore rules least-privileged and user-scoped.
- Never store secrets in git history.

---

## Future improvements

- Backend API route for AI analysis with rate limiting.
- Stronger language-specific static analysis (AST/lint integration).
- Session export/share options.
- Pagination for very large histories.
- Unit/integration tests for services and route guards.

---

## License

No license file is currently included in this repository.
Add one if you plan to distribute or open-source this project.
