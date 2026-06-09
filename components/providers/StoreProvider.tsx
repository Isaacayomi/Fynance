"use client";

import {
  useEffect,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { Provider } from "react-redux";

import { onAuthChange } from "@/lib/auth";
import { makeStore } from "@/lib/store/store";
import { login, logout } from "@/lib/store/features/auth/authSlice";
import { fetchBills, resetBillsState } from "@/lib/store/features/bills/billsSlice";
import { fetchBudgets, resetBudgetsState } from "@/lib/store/features/budgets/budgetsSlice";
import { fetchTransactions, resetLedgerState } from "@/lib/store/features/finance/financeSlice";
import { fetchPots, resetPotsState } from "@/lib/store/features/pots/potsSlice";
import { savePersistedAppState } from "@/lib/store/persist";

export default function StoreProvider({
  children,
}: {
  children: ReactNode;
}) {
  const isHydrated = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );

  // Keep the server and first client render aligned, then hydrate from storage.
  const store = useMemo(
    () => (isHydrated ? makeStore() : null),
    [isHydrated],
  );

  useEffect(() => {
    if (!store) {
      return;
    }

    const unsubscribeAuth = onAuthChange((user) => {
      if (user) {
        store.dispatch(login(user));
        store.dispatch(fetchTransactions(user.uid));
        store.dispatch(fetchBudgets(user.uid));
        store.dispatch(fetchPots(user.uid));
        store.dispatch(fetchBills(user.uid));
      } else {
        store.dispatch(logout());
        store.dispatch(resetLedgerState());
        store.dispatch(resetBudgetsState());
        store.dispatch(resetPotsState());
        store.dispatch(resetBillsState());
      }
    });

    // Persist the live dashboard state so reloads keep the latest numbers.
    const unsubscribe = store.subscribe(() => {
      const state = store.getState();

      savePersistedAppState({
        budgets: {
          items: state.budgets.items,
        },
        bills: {
          items: state.bills.items,
        },
        pots: {
          items: state.pots.items,
        },
        finance: state.finance,
        ui: {
          sidebarMinimized: state.ui.sidebarMinimized,
          transactionsSearchTerm: state.ui.transactionsSearchTerm,
          recurringBillsSearchTerm: state.ui.recurringBillsSearchTerm,
        },
      });
    });

    return () => {
      unsubscribeAuth();
      unsubscribe();
    };
  }, [store]);

  if (!store) {
    return null;
  }

  return <Provider store={store}>{children}</Provider>;
}
