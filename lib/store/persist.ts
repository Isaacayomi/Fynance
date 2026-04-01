import type { BillsState, Budget, FinanceState, Pot, UiState } from "@/types";

const APP_STATE_KEY = "finance-app-state";

type PersistedUiState = Pick<
  UiState,
  "sidebarMinimized" | "transactionsSearchTerm" | "recurringBillsSearchTerm"
>;

export type PersistedAppState = {
  budgets?: {
    items: Budget[];
  };
  bills?: BillsState;
  pots?: {
    items: Pot[];
  };
  finance?: FinanceState;
  ui?: PersistedUiState;
};

function canUseStorage() {
  return typeof window !== "undefined";
}

function readJSON<T>(key: string, fallback: T): T {
  if (!canUseStorage()) {
    return fallback;
  }

  const rawValue = window.localStorage.getItem(key);
  if (!rawValue) {
    return fallback;
  }

  try {
    return JSON.parse(rawValue) as T;
  } catch {
    return fallback;
  }
}

function writeJSON<T>(key: string, value: T) {
  if (!canUseStorage()) {
    return;
  }

  window.localStorage.setItem(key, JSON.stringify(value));
}

export function loadPersistedAppState() {
  return readJSON<PersistedAppState | undefined>(APP_STATE_KEY, undefined);
}

export function savePersistedAppState(state: PersistedAppState) {
  writeJSON(APP_STATE_KEY, state);
}
