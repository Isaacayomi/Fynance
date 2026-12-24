"use client";

import { useEffect, useMemo, type ReactNode } from "react";
import { Provider } from "react-redux";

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
    let cancelled = false;
    let generation = 0;
    let unsubscribeAuth: (() => void) | undefined;
    let unsubscribeCollections: Array<() => void> = [];

    const clearCollectionListeners = () => {
      unsubscribeCollections.forEach((unsubscribe) => unsubscribe());
      unsubscribeCollections = [];
    };

    // Firebase Auth/Firestore are code-split out of the initial bundle
    // (Lighthouse flagged ~256 KiB of unused JS on the login route) and
    // loaded after first paint; Firestore only loads once a user is known.
    import("@/lib/auth").then(({ onAuthChange }) => {
      if (cancelled) return;

      unsubscribeAuth = onAuthChange((user) => {
        const currentGeneration = ++generation;
        clearCollectionListeners();

        if (user) {
          store.dispatch(login(user));
          import("@/lib/firestore").then(
            ({
              subscribeToBills,
              subscribeToBudgets,
              subscribeToPots,
              subscribeToTransactions,
            }) => {
              if (cancelled || currentGeneration !== generation) return;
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
            },
          );
        } else {
          store.dispatch(logout());
          store.dispatch(resetLedgerState());
          store.dispatch(resetBudgetsState());
          store.dispatch(resetPotsState());
          store.dispatch(resetBillsState());
        }
      });
    });

    return () => {
      cancelled = true;
      generation += 1;
      clearCollectionListeners();
      unsubscribeAuth?.();
    };
  }, [store]);

  return (
    <Provider store={store}>
      {children}
    </Provider>
  );
}
