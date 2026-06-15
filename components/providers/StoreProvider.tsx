"use client";

import { useEffect, useMemo, type ReactNode } from "react";
import { Provider } from "react-redux";

import { onAuthChange } from "@/lib/auth";
import { makeStore } from "@/lib/store/store";
import { login, logout } from "@/lib/store/features/auth/authSlice";
import { fetchBills, resetBillsState } from "@/lib/store/features/bills/billsSlice";
import { fetchBudgets, resetBudgetsState } from "@/lib/store/features/budgets/budgetsSlice";
import { fetchTransactions, resetLedgerState } from "@/lib/store/features/finance/financeSlice";
import { fetchPots, resetPotsState } from "@/lib/store/features/pots/potsSlice";

export default function StoreProvider({
  children,
}: {
  children: ReactNode;
}) {
  const store = useMemo(() => makeStore(), []);

  useEffect(() => {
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

    return () => {
      unsubscribeAuth();
    };
  }, [store]);

  return <Provider store={store}>{children}</Provider>;
}
