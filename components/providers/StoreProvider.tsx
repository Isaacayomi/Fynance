"use client";

import {
  useEffect,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { Provider } from "react-redux";

import { makeStore } from "@/lib/store/store";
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

    return unsubscribe;
  }, [store]);

  if (!store) {
    return null;
  }

  return <Provider store={store}>{children}</Provider>;
}
