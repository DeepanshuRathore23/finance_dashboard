import { Transaction, TransactionCategory, MonthlyData, CategoryData } from "@/types";

/* -------------------- CONSTANTS -------------------- */

export const CATEGORY_COLORS: Record<TransactionCategory, string> = {
  "Food & Dining": "#fb923c",
  Transport: "#60a5fa",
  Shopping: "#f472b6",
  Entertainment: "#c084fc",
  Health: "#34d399",
  Housing: "#fbbf24",
  Utilities: "#94a3b8",
  Salary: "#4ade80",
  Freelance: "#22d3ee",
  Investment: "#a78bfa",
  Education: "#38bdf8",
  Travel: "#fb7185",
  Other: "#64748b",
};

const EXPENSE_CATEGORIES: TransactionCategory[] = [
  "Food & Dining","Transport","Shopping","Entertainment","Health",
  "Housing","Utilities","Travel","Education","Other",
];

const MERCHANTS: Record<TransactionCategory, string[]> = {
  "Food & Dining": ["Zomato","Swiggy","McDonald's"],
  Transport: ["Uber","Ola","IRCTC"],
  Shopping: ["Amazon","Flipkart","Myntra"],
  Entertainment: ["Netflix","Spotify","YouTube Premium"],
  Health: ["Apollo Pharmacy","Practo"],
  Housing: ["House Rent","OYO"],
  Utilities: ["Airtel","Jio"],
  Salary: ["Employer Payroll"],
  Freelance: ["Upwork","Razorpay"],
  Investment: ["Zerodha","Groww"],
  Education: ["Udemy","Coursera"],
  Travel: ["MakeMyTrip","Airbnb"],
  Other: ["ATM","Misc"],
};

/* -------------------- HELPERS -------------------- */

const rand = (min: number, max: number) =>
  Math.floor(Math.random() * (max - min + 1)) + min;

const id = () => Math.random().toString(36).slice(2);

/* -------------------- GENERATE DATA -------------------- */

export function generateTransactions(): Transaction[] {
  const txns: Transaction[] = [];

  for (let i = 0; i < 6; i++) {
    const date = new Date(2026, 2 - i); // March backwards
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, "0");

    // Salary
    txns.push({
      id: id(),
      date: `${y}-${m}-01`,
      amount: rand(85000, 120000),
      category: "Salary",
      type: "income",
      description: "Salary",
      merchant: "Employer Payroll",
    });

    // Random expenses
    for (let j = 0; j < rand(15, 25); j++) {
      const cat = EXPENSE_CATEGORIES[rand(0, EXPENSE_CATEGORIES.length - 1)];
      const merchant = MERCHANTS[cat][0];

      txns.push({
        id: id(),
        date: `${y}-${m}-${String(rand(1, 28)).padStart(2, "0")}`,
        amount: rand(200, 5000),
        category: cat,
        type: "expense",
        description: merchant,
        merchant,
      });
    }
  }

  return txns.sort((a, b) => +new Date(b.date) - +new Date(a.date));
}

/* -------------------- MONTHLY DATA -------------------- */

export function getMonthlyData(txns: Transaction[]): MonthlyData[] {
  const map: Record<string, MonthlyData> = {};

  txns.forEach((t) => {
    const d = new Date(t.date);
    const key = `${d.getFullYear()}-${d.getMonth()}`;

    if (!map[key]) {
      map[key] = { month: "", income: 0, expenses: 0, balance: 0 };
    }

    if (t.type === "income") map[key].income += t.amount;
    else map[key].expenses += t.amount;
  });

  return Object.values(map).map((m) => ({
    ...m,
    balance: m.income - m.expenses,
  }));
}

/* -------------------- CATEGORY DATA -------------------- */

export function getCategoryData(txns: Transaction[]): CategoryData[] {
  const map: Record<string, number> = {};

  txns
    .filter((t) => t.type === "expense")
    .forEach((t) => {
      map[t.category] = (map[t.category] || 0) + t.amount;
    });

  const total = Object.values(map).reduce((a, b) => a + b, 0);

  return Object.entries(map).map(([cat, amount]) => ({
    category: cat as TransactionCategory,
    amount,
    count: 0,
    percentage: total ? (amount / total) * 100 : 0,
    color: CATEGORY_COLORS[cat as TransactionCategory],
  }));
}

/* -------------------- FORMAT -------------------- */

export const formatINR = (amt: number) =>
  amt >= 100000 ? `₹${(amt / 100000).toFixed(1)}L`
  : amt >= 1000 ? `₹${(amt / 1000).toFixed(1)}K`
  : `₹${amt}`;

export const formatINRFull = (amt: number) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" }).format(amt);

/* -------------------- CLASS JOIN -------------------- */

export const cn = (...c: any[]) => c.filter(Boolean).join(" ");