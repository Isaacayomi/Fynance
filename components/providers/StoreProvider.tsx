"use client";

import { useEffect, useMemo, type ReactNode } from "react";
import { Provider } from "react-redux";

import { onAuthChange } from "@/lib/auth";
import {
  subscribeToBills,
  subscribeToBudgets,
  subscribeToPots,
  subscribeToTransactions,
} from "@/lib/firestore";
import { makeStore } from "@/lib/store/store";
import { login, logout } from "@/lib/store/features/auth/authSlice";
import { resetBillsState, setBills } from "@/lib/store/features/bills/billsSlice";
import {
  resetBudgetsState,
  setBudgets,
} from "@/lib/store/features/budgets/budgetsSlice";
import {
  resetLedgerState,
  setLedgerState,
} from "@/lib/store/features/finance/financeSlice";
import { resetPotsState, setPots } from "@/lib/store/features/pots/potsSlice";

export default function StoreProvider({
  children,
}: {
  children: ReactNode;
}) {
  const store = useMemo(() => makeStore(), []);

  useEffect(() => {
    let unsubscribeCollections: Array<() => void> = [];

    const clearCollectionListeners = () => {
      unsubscribeCollections.forEach((unsubscribe) => unsubscribe());
      unsubscribeCollections = [];
    };

    const unsubscribeAuth = onAuthChange((user) => {
      clearCollectionListeners();

      if (user) {
        store.dispatch(login(user));
        unsubscribeCollections = [
          subscribeToTransactions(user.uid, (transactions) => {
            store.dispatch(
              setLedgerState({
                openingBalance: store.getState().finance.openingBalance,
                transactions,
              }),
            );
          }),
          subscribeToBudgets(user.uid, (budgets) => {
            store.dispatch(setBudgets(budgets));
          }),
          subscribeToPots(user.uid, (pots) => {
            store.dispatch(setPots(pots));
          }),
          subscribeToBills(user.uid, (bills) => {
            store.dispatch(setBills(bills));
          }),
        ];
      } else {
        store.dispatch(logout());
        store.dispatch(resetLedgerState());
        store.dispatch(resetBudgetsState());
        store.dispatch(resetPotsState());
        store.dispatch(resetBillsState());
      }
    });

    return () => {
      clearCollectionListeners();
      unsubscribeAuth();
    };
  }, [store]);

  return (
    <Provider store={store}>
      {children}
    </Provider>
  );
}
