"use client";

import React, {
  createContext,
  useContext,
  useReducer,
  useEffect,
  ReactNode,
} from "react";
import { AppState, Transaction, Role, AppFilters } from "@/types";
import { generateTransactions } from "@/lib/data";

type Action =
  | { type: "SET_ROLE"; payload: Role }
  | { type: "TOGGLE_THEME" }
  | { type: "ADD_TRANSACTION"; payload: Transaction }
  | { type: "UPDATE_TRANSACTION"; payload: Transaction }
  | { type: "DELETE_TRANSACTION"; payload: string }
  | { type: "SET_FILTER"; payload: Partial<AppFilters> }
  | { type: "RESET_FILTERS" }
  | { type: "HYDRATE"; payload: Partial<AppState> };

const DEFAULT_FILTERS: AppFilters = {
  search: "",
  type: "all",
  category: "all",
  dateFrom: "",
  dateTo: "",
  sortBy: "date",
  sortOrder: "desc",
};

const INITIAL_STATE: AppState = {
  transactions: [],
  role: "viewer",
  theme: "dark",
  filters: DEFAULT_FILTERS,
};

function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case "SET_ROLE":
      return { ...state, role: action.payload };
    case "TOGGLE_THEME":
      return { ...state, theme: state.theme === "dark" ? "light" : "dark" };
    case "ADD_TRANSACTION":
      return { ...state, transactions: [action.payload, ...state.transactions] };
    case "UPDATE_TRANSACTION":
      return {
        ...state,
        transactions: state.transactions.map((t) =>
          t.id === action.payload.id ? action.payload : t
        ),
      };
    case "DELETE_TRANSACTION":
      return {
        ...state,
        transactions: state.transactions.filter((t) => t.id !== action.payload),
      };
    case "SET_FILTER":
      return { ...state, filters: { ...state.filters, ...action.payload } };
    case "RESET_FILTERS":
      return { ...state, filters: DEFAULT_FILTERS };
    case "HYDRATE":
      return { ...state, ...action.payload };
    default:
      return state;
  }
}

interface Ctx {
  state: AppState;
  dispatch: React.Dispatch<Action>;
}

const AppContext = createContext<Ctx | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, INITIAL_STATE);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("finova_state");
      if (saved) {
        const parsed = JSON.parse(saved);
        dispatch({ type: "HYDRATE", payload: parsed });
      } else {
        dispatch({ type: "HYDRATE", payload: { transactions: generateTransactions() } });
      }
    } catch {
      dispatch({ type: "HYDRATE", payload: { transactions: generateTransactions() } });
    }
  }, []);

  useEffect(() => {
    if (state.transactions.length > 0) {
      try {
        localStorage.setItem(
          "finova_state",
          JSON.stringify({
            transactions: state.transactions,
            role: state.role,
            theme: state.theme,
          })
        );
      } catch {}
    }
  }, [state.transactions, state.role, state.theme]);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("dark", state.theme === "dark");
  }, [state.theme]);

  return <AppContext.Provider value={{ state, dispatch }}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}

export function useFilteredTransactions() {
  const { state } = useApp();
  const { transactions, filters } = state;

  return transactions
    .filter((t) => {
      if (filters.search) {
        const q = filters.search.toLowerCase();
        if (
          !t.category.toLowerCase().includes(q)
        )
          return false;
      }
      if (filters.type !== "all" && t.type !== filters.type) return false;
      if (filters.category !== "all" && t.category !== filters.category) return false;
      if (filters.dateFrom && t.date < filters.dateFrom) return false;
      if (filters.dateTo && t.date > filters.dateTo) return false;
      return true;
    })
    .sort((a, b) => {
      if (filters.sortBy === "date") {
        const diff = new Date(b.date).getTime() - new Date(a.date).getTime();
        return filters.sortOrder === "desc" ? diff : -diff;
      } else {
        const diff = b.amount - a.amount;
        return filters.sortOrder === "desc" ? diff : -diff;
      }
    });
}
