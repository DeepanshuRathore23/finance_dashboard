# Finova — Finance Dashboard

A clean, interactive personal finance dashboard built with **Next.js 14**, **TypeScript**, and **Tailwind CSS**.

---

## 🚀 Quick Start

```bash
# Install dependencies
npm install

# Start development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) — it auto-redirects to `/dashboard`.

---

## 🛠 Tech Stack

| Layer | Choice |
|---|---|
| Framework | Next.js 14 (App Router) |
| Language | TypeScript (strict mode) |
| Styling | Tailwind CSS + CSS custom properties |
| Charts | Recharts |
| Icons | Lucide React |
| State | React Context + useReducer |
| Persistence | localStorage |
| Fonts | Syne (display) + Outfit (body) + JetBrains Mono |

---

## 📁 Project Structure

```
finance-dashboard/
├── app/
│   ├── layout.tsx           # Root layout + AppProvider
│   ├── globals.css          # Design system (tokens, utilities, animations)
│   ├── page.tsx             # Redirects → /dashboard
│   ├── dashboard/
│   │   └── page.tsx         # Overview: summary cards + charts + recent transactions
│   ├── transactions/
│   │   └── page.tsx         # Full transactions table with CRUD + filters
│   └── insights/
│       └── page.tsx         # Analytics, observations, radar + area charts
├── components/
│   ├── layout/
│   │   └── Sidebar.tsx      # Responsive sidebar (desktop fixed, mobile overlay)
│   ├── charts/
│   │   ├── BalanceChart.tsx # Area (balance trend) + Bar (income vs expense)
│   │   └── CategoryChart.tsx# Interactive donut chart with progress bars
│   └── ui/
│       ├── SummaryCards.tsx  # 4 KPI stat cards
│       ├── RecentTransactions.tsx
│       └── TransactionModal.tsx # Add / Edit form with validation
├── lib/
│   ├── context.tsx          # AppContext, useApp, useFilteredTransactions
│   └── data.ts              # Mock data generator, formatters, category helpers
└── types/
    └── index.ts             # Shared TypeScript interfaces
```

---

## ✨ Features

### Dashboard Overview
- **4 KPI Cards**: Total Balance, Monthly Income, Monthly Expenses, Savings
- Month-over-month percentage change badges (up/down)
- **Balance Trend** — 6-month area chart
- **Income vs Expenses** — grouped bar chart
- **Category Donut** — interactive with hover details and progress bars
- Recent Transactions widget

### Transactions
- Full table with: date, merchant, description, category, type, amount
- **Search** by merchant / description / category
- **Filter** by type (income/expense) and category
- **Date range** filter (from / to)
- **Sort** by date or amount (asc/desc)
- Result count + totals in header
- Mobile card view (responsive)
- **Admin only**: Add, Edit, Delete with confirmation dialog

### Role-Based UI (RBAC simulation)
- **Viewer**: read-only — no add/edit/delete buttons visible
- **Admin**: full CRUD access, Export CSV button
- Toggle in sidebar — persisted to localStorage
- Visual badge shows current role

### Insights
- Savings Rate, Avg Daily Spend, Expense Change, Income Change KPIs
- **Smart Observations**: AI-style callouts (good/warn) based on your data patterns
- Savings Over Time area chart
- **Spending Radar** — visual profile across top categories
- Category breakdown table with progress bars
- Monthly comparison table (6 months)

### Optional Enhancements Implemented
- ✅ Dark / Light mode (toggle in sidebar, persisted)
- ✅ localStorage persistence (transactions, role, theme)
- ✅ CSV export (Admin role only)
- ✅ Animations & transitions (staggered entry, hover effects, scale-in modals)
- ✅ Responsive design (mobile sidebar overlay, card-based mobile table)
- ✅ Empty state handling (no data, no filter results)

---

## 🏗 Architecture Decisions

### State Management
- **React Context + useReducer** — chosen for simplicity without over-engineering. The reducer pattern gives Redux-like predictability (action types, immutable updates) without adding a dependency.
- `useFilteredTransactions()` is a derived selector hook — computed from state on every render but memoization can be added trivially with `useMemo`.
- All state slices: `transactions`, `role`, `theme`, `filters`.

### Data Layer
- Mock data is generated once on first load via `generateTransactions()` — produces ~130 realistic transactions over 6 months in INR.
- Data persists via `localStorage` so edits survive page refreshes.
- Category colors, emoji, merchant lists are centralised in `lib/data.ts`.

### Design System
- CSS custom properties (not Tailwind's config) drive all colors, so dark/light mode is a single `classList.toggle` on `<html>`.
- Tailwind handles layout/spacing; semantic utility classes (`card`, `btn`, `input`, `badge`, `nav-item`) in `globals.css` handle component styles — a deliberate separation.
- Typography: `Syne` (geometric display) for headings, `Outfit` (humanist) for body, `JetBrains Mono` for numbers — provides character without being noisy.

---

## 🗝 Key Assumptions
- Reference date is **March 31, 2026** (aligns with mock data)
- Currency: Indian Rupee (₹), formatted in the en-IN locale
- No backend; all data is client-side
- Role switching is intentionally simple — no auth, just a UI demonstration
