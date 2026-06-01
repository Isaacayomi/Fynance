# AGENT.md — Personal Finance Tracker

This file is the source of truth for Codex when working on this project.
Read this before making any changes, adding features, or refactoring anything.

---

## What this app is

A personal finance dashboard where users can track transactions, manage budgets,
save to pots, and monitor recurring bills. It is being migrated from a local demo
app (localStorage + seeded data) into a real, user-facing product backed by Firebase.

---

## Current stack

- **Framework:** Next.js (App Router)
- **Language:** TypeScript
- **Styling:** Tailwind CSS v4 + clsx + tailwind-merge
- **State:** Redux Toolkit + React Redux
- **Database:** Firestore (Firebase) — migration in progress
- **Auth:** Firebase Auth (Email/Password) — migration in progress
- **Charts:** Recharts
- **Animations:** Framer Motion
- **Notifications:** react-hot-toast
- **Icons:** lucide-react + components/icons.ts

---

## Exact project structure

```
finance-app/
├─ app/
│  ├─ layout.tsx               → root layout, loads font, wraps Redux provider, mounts toast host
│  ├─ globals.css              → CSS variables, theme tokens (--color-primary-dark, --color-beige-bg, etc.)
│  ├─ (auth)/
│  │  ├─ layout.tsx            → split marketing/auth shell
│  │  ├─ loading.tsx
│  │  ├─ login/page.tsx
│  │  └─ signup/page.tsx
│  └─ (dashboard)/
│     ├─ layout.tsx            → desktop sidebar, mobile bottom nav, auth guard, sign-out
│     ├─ loading.tsx
│     ├─ page.tsx              → overview/dashboard
│     ├─ budgets/
│     ├─ pots/
│     ├─ recurring-bills/
│     └─ transactions/
├─ components/
│  ├─ ui/                      → button, input, modal, skeleton, avatar primitives
│  ├─ charts/                  → Recharts helpers (pie-shape, pie-tooltip)
│  ├─ navigation/              → sidebar + mobile nav icons
│  ├─ providers/               → Redux StoreProvider (handles hydration + persistence)
│  └─ icons.ts                 → custom SVG icons
├─ lib/
│  ├─ auth.ts                  → auth logic (being replaced with Firebase Auth)
│  ├─ avatar.ts                → deterministic avatar selection
│  ├─ constant.ts              → nav definitions + seeded data (seeded data to be removed)
│  ├─ utils.ts                 → cn(), formatCurrency()
│  └─ store/                   → Redux store, slices, async thunks, typed hooks
├─ public/
│  ├─ assets/images/           → person portraits, logo images, auth illustration
│  └─ assets/Icons/            → dashboard nav icons
├─ types.ts                    → all shared TypeScript types
├─ package.json
├─ tsconfig.json
├─ next.config.ts
├─ eslint.config.mjs
└─ postcss.config.mjs
```

---

## Files to be added during Firebase migration

These do not exist yet. Create them in the locations below:

```
lib/
  ├─ firebase.ts       → Firebase app init, exports db and auth
  └─ firestore.ts      → All Firestore read/write functions per collection
```

Do not create them anywhere else.

---

## Firebase data structure

All user data is scoped under their Firebase UID. Never store data outside this path.

```
users/
  {userId}/
    transactions/
      {transactionId}
        - name: string
        - category: string
        - date: string (ISO)
        - amount: number
        - isPositive: boolean
        - createdAt: Timestamp
    budgets/
      {budgetId}
        - name: string
        - value: number
        - maximum: number
        - color: string
    pots/
      {potId}
        - title: string
        - saved: number
        - target: number
        - color: string
    bills/
      {billId}
        - name: string
        - date: string
        - amount: number
        - status: "paid" | "upcoming" | "due"
```

---

## Auth rules

- Auth is handled entirely by Firebase Auth (Email/Password)
- lib/auth.ts will export: registerUser, loginUser, logoutUser, onAuthChange
- On auth state change, dispatch Redux actions and fetch all user data from Firestore
- app/(dashboard)/layout.tsx guards unauthenticated users and redirects to /login
- Never use localStorage for auth sessions — that was the old demo approach

---

## Redux slices (lib/store/)

Each slice maps to a Firestore collection. Follow this pattern consistently:

```
state.auth        → current user (uid, name, email) + isAuthenticated
state.finance     → openingBalance + transactions array
state.budgets     → budget items + modal/form state
state.pots        → pot items + modal/form/amount state
state.bills       → bill items
state.ui          → sidebar state, search terms, password visibility
```

Initial state for all data slices must be empty arrays, not seeded constants.
Data is populated via async thunks after Firebase auth confirms a user.

Async thunk pattern to follow:

```ts
export const fetchTransactions = createAsyncThunk(
  "finance/fetchTransactions",
  async (userId: string) => await getTransactions(userId),
);
```

---

## Firestore service layer (lib/firestore.ts)

All Firestore operations go through lib/firestore.ts only.
Never call Firestore directly from a component or Redux slice.

Function naming convention:

- get[Collection] → fetch all docs for a user
- add[Entity] → create a new doc
- update[Entity] → update an existing doc
- delete[Entity] → delete a doc

Always pass userId as the first argument to every function.

---

## Key types (types.ts)

```ts
Transaction  → id, name, category, date, amount, isPositive
Budget       → id, name, value, maximum, color
Pot          → id, title, saved, target, color
Bill         → id, name, date, amount, status
AuthUser     → uid, name, email
```

Never bypass these types. If a new field is needed, update types.ts first.

---

## Agent integration plan (upcoming)

Do not build these yet unless explicitly instructed.
This section exists so Codex understands the direction and avoids architectural
decisions that would conflict with it.

### 1. Auto-categorization

- Trigger: user adds a new transaction
- Action: call Anthropic API with merchant name + amount
- Result: returns suggested category, pre-fills the category field
- Model: claude-sonnet-4-20250514

### 2. Monthly summary

- Trigger: button on dashboard or end-of-month cron
- Action: reads all transactions for current month from Firestore
- Result: plain-English spending breakdown shown as a dashboard card

### 3. Anomaly detection

- Trigger: on login
- Action: compares this week's spend per category vs last week
- Result: flags significant increases as a toast or alert card

### 4. Budget advisor

- Trigger: on dashboard load
- Action: reads budget limits vs actual spend to date
- Result: projects which categories will overshoot by month end, shown inline

### Agent rules

- Always use claude-sonnet-4-20250514 as the model
- Always scope agent calls to the authenticated user's data only
- Agent features are additive — never modify core CRUD flows
- Agent responses are suggestions, not automatic overwrites (user confirms first)

---

## What NOT to do

- Do not use localStorage for any data or auth (legacy pattern, fully replaced)
- Do not import seeded data from lib/constant.ts (nav config only)
- Do not call Firestore directly from components — use lib/firestore.ts
- Do not add new packages without checking if an existing utility covers it
- Do not hardcode user IDs or mock data in production code paths
- Do not create new Redux slices for agent features — extend existing ones

---

## Environment variables

All config values live in .env.local. Never hardcode them.

```
NEXT_PUBLIC_FIREBASE_API_KEY
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN
NEXT_PUBLIC_FIREBASE_PROJECT_ID
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID
NEXT_PUBLIC_FIREBASE_APP_ID
NEXT_PUBLIC_ANTHROPIC_API_KEY   ← for agent features when ready
```

---

## Current build status

| Area                                | Status      |
| ----------------------------------- | ----------- |
| Merge conflict in pots/page.tsx     | Done        |
| Transactions sort/filter/pagination | Done        |
| lib/firebase.ts setup               | In progress |
| Firebase Auth migration             | In progress |
| Firestore data migration            | In progress |
| Manual transaction entry            | Pending     |
| Agent features                      | Planned     |
