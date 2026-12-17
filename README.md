# HAWALEINA — Campus Companion Website

**HAWALEINA** ("Around Us" in Arabic) is a responsive university campus website built with **React, TypeScript, Vite, Tailwind CSS, and Firebase** for university students and staff. It adapts cleanly across desktop, laptop, tablet, and mobile browsers.

It solves three everyday university problems:

1. **FEIN (فين) – Campus Location Finder** — Search any lecture hall, classroom, laboratory, office, or campus service and get clear step-by-step directions in **both English and Arabic**, along with building/floor/room details, nearby landmarks, popular places, and recently searched history (text-only directions — no maps or GPS).
2. **Lost & Found** — A Facebook-style campus feed where students post lost or found items with photos, filter by All/Lost/Found, search by **keywords or visual photo similarity**, mark their own posts as resolved, delete posts, and message each other in 1-on-1 private chat.
3. **Maintenance Report & Staff Dashboard** — Upload or capture a photo of a damaged facility (electrical socket, light, chair, door, water leak), describe the issue and location, and track its status in **My Reports**. Designated maintenance staff (`role: "staff"`) can review incoming reports and update status (`received` → `in_progress` → `fixed`).

---

## Design & Tech Stack

- **Centralized Theme (`src/theme.ts` & `src/styles/theme.css`)**:
  - Background cream: `#FAF5EA`
  - Card sand: `#EFE2CC`
  - Primary brown: `#8B5E3C`
  - Dark brown: `#4A3426`
  - Accent terracotta: `#C0703A`
  - Body text: `#2E2118`
  - Muted text: `#6B5B4B`
- **Tech Stack**:
  - React 19 + TypeScript + Vite
  - Tailwind CSS v4 (`@tailwindcss/vite`)
  - React Router (`react-router-dom`)
  - Lucide React icons
  - Firebase v11 (Authentication, Cloud Firestore with `onSnapshot`, Firebase Storage)
  - HTML5 Canvas image compression (`1080px` max width, JPEG `0.7`) and client-side visual signature matching

---

## Project Folder Structure

```text
hawaleina/
├── index.html
├── package.json
├── vite.config.ts
├── tsconfig.json
├── .env.example
├── firestore.rules
├── storage.rules
├── firestore.indexes.json
└── src/
    ├── main.tsx
    ├── App.tsx
    ├── theme.ts                  # Centralized colors, radii, shadows, typography
    ├── config.ts                 # Firebase env loader & app constants
    ├── types.ts                  # Shared TypeScript interfaces
    ├── styles/
    │   └── theme.css             # Tailwind CSS entry + CSS theme tokens & animations
    ├── context/
    │   └── AuthContext.tsx
    ├── hooks/
    │   └── useUnreadCount.ts
    ├── navigation/
    │   ├── AppRouter.tsx
    │   └── ProtectedRoute.tsx
    ├── data/
    │   └── places.ts             # 20 local FEIN campus locations (EN & AR directions)
    ├── services/
    │   ├── firebase.ts           # Firebase initialization & persistence
    │   ├── auth.ts               # Username auth + atomic usernames registry transaction
    │   ├── posts.ts              # Lost & Found feed, search, photo similarity, CRUD
    │   ├── chat.ts               # 1-on-1 conversations, messages, unread counts
    │   ├── maintenance.ts        # Maintenance reports & staff status updates
    │   ├── storage.ts            # Image compression & Firebase Storage upload
    │   └── demoStore.ts          # Automatic Local Demo Mode when .env is absent
    ├── utils/
    │   ├── format.ts             # Validation & time formatting helpers
    │   └── imageSimilarity.ts    # Client-side dHash + color histogram photo matching
    ├── components/
    │   ├── AnimatedLogo.tsx
    │   ├── Button.tsx
    │   ├── Card.tsx
    │   ├── ChatBubble.tsx
    │   ├── EmptyState.tsx
    │   ├── ImageUploader.tsx
    │   ├── Input.tsx
    │   ├── Loading.tsx
    │   ├── Navbar.tsx
    │   ├── PhotoAndDescription.tsx
    │   ├── PostCard.tsx
    │   ├── PostPreviewBanner.tsx
    │   └── Sidebar.tsx
    └── pages/
        ├── Landing.tsx
        ├── Login.tsx
        ├── Register.tsx
        ├── Home.tsx
        ├── Fein.tsx
        ├── LostFoundFeed.tsx
        ├── LostFoundPost.tsx
        ├── LostFoundSearch.tsx
        ├── Inbox.tsx
        ├── Chat.tsx
        ├── MaintenanceReport.tsx
        ├── MyReports.tsx
        ├── StaffMaintenance.tsx
        └── Success.tsx
```

---

## Step-by-Step Firebase Setup Guide

### 1. Create a Firebase Project
1. Go to the [Firebase Console](https://console.firebase.google.com/) and sign in.
2. Click **Add project**, name it `hawaleina-campus`, and finish creating it.

### 2. Enable Email/Password Authentication
1. Open **Build → Authentication → Get started**.
2. Go to **Sign-in method**, enable **Email/Password**, and click **Save**.
   > *Note:* Users log in with a **Username**; HAWALEINA maps it internally to `<username>@hawaleina.app`.

### 3. Create Cloud Firestore Database
1. Open **Build → Firestore Database → Create database**.
2. Choose **Start in production mode** and select your closest region.

### 4. Enable Firebase Storage
1. Open **Build → Storage → Get started**.
2. Start in **Production mode** and finish setup.

### 5. Register a Web App & Copy Config into `.env`
1. Click **Project settings (gear icon) → Your apps → Web (`</>`)** to register the web app.
2. Copy `.env.example` to `.env` and fill in your 6 keys:
   ```env
   VITE_FIREBASE_API_KEY=...
   VITE_FIREBASE_AUTH_DOMAIN=...
   VITE_FIREBASE_PROJECT_ID=...
   VITE_FIREBASE_STORAGE_BUCKET=...
   VITE_FIREBASE_MESSAGING_SENDER_ID=...
   VITE_FIREBASE_APP_ID=...
   ```

### 6. Deploy Security Rules & Firestore Indexes
- **Using Firebase CLI**:
  ```bash
  npm install -g firebase-tools
  firebase login
  firebase deploy --only firestore:rules,firestore:indexes,storage
  ```
- **Or manually in Firebase Console**:
  - Paste `firestore.rules` into **Firestore Database → Rules** and click **Publish**.
  - Paste `storage.rules` into **Storage → Rules** and click **Publish**.
  - Add the composite indexes from `firestore.indexes.json` under **Firestore Database → Indexes**.

### Granting Maintenance Staff Access
To allow a user to access `/staff/maintenance`, set `role: "staff"` on their document in Firestore (`users/{uid}`).

---

## Installing & Running Locally

### 1. Install Dependencies
```bash
npm install
```

### 2. Start Development Server
```bash
npm run dev
```
If `.env` is not configured yet, HAWALEINA automatically runs in **Local Demo Mode** (using `localStorage` with seeded student & maintenance staff demo accounts) so every page can be tested right away. Once `.env` is configured, it uses your live Firebase backend.

### 3. Build for Production
```bash
npm run typecheck
npm run build
```
Static production files are generated in `dist/` (configure SPA fallback `/* -> /index.html` on your host).

---

## Customizing Locations & Theme

- **Add or edit FEIN campus locations & Arabic/English directions**: Edit `CAMPUS_PLACES` in `src/data/places.ts`.
- **Change website colors, typography, or spacing**: Edit `src/theme.ts` and matching CSS variables in `src/styles/theme.css`.

---

## Next Steps (Future Improvements)

- **Push Notifications**: Add Web Push (`firebase/messaging`) + Cloud Functions for real-time message alerts.
- **Real Indoor Campus Maps**: Optional floor-by-floor SVG diagrams as a separate future enhancement.
- **Expanded Campus Directory**: Add department schedules and faculty office hours to `src/data/places.ts`.
