import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

import { initialTransactions, openingBalance } from "@/lib/constant";
import type { LedgerState, Transaction } from "@/types";

type MoneyEntryPayload = {
  name: string;
  category: string;
  amount: number;
  date?: string;
};

const createTransaction = (
  payload: MoneyEntryPayload,
  isPositive: boolean,
): Transaction => {
  // Keep IDs local and deterministic enough for the demo ledger.
  const id = `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;

  return {
    id,
    name: payload.name.trim(),
    category: payload.category.trim(),
    date:
      payload.date ??
      new Date().toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
      }),
    amount: Math.abs(payload.amount),
    isPositive,
  };
};

const initialState: LedgerState = {
  openingBalance,
  transactions: [...initialTransactions],
};

export const financeSlice = createSlice({
  name: "finance",
  initialState,
  reducers: {
    recordIncome(state, action: PayloadAction<MoneyEntryPayload>) {
      state.transactions.unshift(createTransaction(action.payload, true));
    },
    recordExpense(state, action: PayloadAction<MoneyEntryPayload>) {
      state.transactions.unshift(createTransaction(action.payload, false));
    },
    recordPotContribution(state, action: PayloadAction<MoneyEntryPayload>) {
      state.transactions.unshift(createTransaction(action.payload, false));
    },
    recordPotWithdrawal(state, action: PayloadAction<MoneyEntryPayload>) {
      state.transactions.unshift(createTransaction(action.payload, true));
    },
    resetLedgerState() {
      return {
        openingBalance,
        transactions: [...initialTransactions],
      };
    },
    setLedgerState(_: LedgerState, action: PayloadAction<LedgerState>) {
      return action.payload;
    },
  },
});

export const {
  recordExpense,
  recordIncome,
  recordPotContribution,
  recordPotWithdrawal,
  resetLedgerState,
  setLedgerState,
} = financeSlice.actions;

export default financeSlice.reducer;
