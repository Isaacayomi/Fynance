import { configureStore } from "@reduxjs/toolkit";

import { loadAuthSession } from "@/lib/auth";
import { loadPersistedAppState } from "@/lib/store/persist";

import authReducer from "./features/auth/authSlice";
import budgetsReducer from "./features/budgets/budgetsSlice";
import billsReducer from "./features/bills/billsSlice";
import financeReducer from "./features/finance/financeSlice";
import potsReducer from "./features/pots/potsSlice";
import uiReducer from "./features/ui/uiSlice";

export const makeStore = () => {
  const session = loadAuthSession();
  const persistedState = loadPersistedAppState();

  const preloadedState: Record<string, unknown> = {
    ...(persistedState ?? {}),
  };

  if (session) {
    preloadedState.auth = {
      isAuthenticated: true,
      user: session,
    };
  }

  return configureStore({
    preloadedState: Object.keys(preloadedState).length
      ? (preloadedState as never)
      : undefined,
    reducer: {
      auth: authReducer,
      budgets: budgetsReducer,
      bills: billsReducer,
      finance: financeReducer,
      pots: potsReducer,
      ui: uiReducer,
    },
  });
};

// Infer the type of makeStore
export type AppStore = ReturnType<typeof makeStore>;
// Infer the `RootState` and `AppDispatch` types from the store itself
export type RootState = ReturnType<AppStore['getState']>;
export type AppDispatch = AppStore['dispatch'];
