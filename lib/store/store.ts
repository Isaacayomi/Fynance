import { configureStore } from "@reduxjs/toolkit";

import { loadAuthSession } from "@/lib/auth";

import authReducer from "./features/auth/authSlice";
import budgetsReducer from "./features/budgets/budgetsSlice";
import potsReducer from "./features/pots/potsSlice";
import uiReducer from "./features/ui/uiSlice";

export const makeStore = () => {
  const session = loadAuthSession();

  return configureStore({
    preloadedState: session
      ? {
          auth: {
            isAuthenticated: true,
            user: session,
          },
        }
      : undefined,
    reducer: {
      auth: authReducer,
      budgets: budgetsReducer,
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
