import { configureStore } from "@reduxjs/toolkit";

import authReducer from "./features/auth/authSlice";
import budgetsReducer from "./features/budgets/budgetsSlice";
import billsReducer from "./features/bills/billsSlice";
import financeReducer from "./features/finance/financeSlice";
import potsReducer from "./features/pots/potsSlice";
import uiReducer from "./features/ui/uiSlice";

export const makeStore = () => {
  return configureStore({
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
export type RootState = ReturnType<AppStore["getState"]>;
export type AppDispatch = AppStore["dispatch"];
