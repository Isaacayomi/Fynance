import {
  addTransaction,
  getBills,
  getTransactions,
  updateBill,
} from "@/lib/firestore";
import { createAsyncThunk, createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { setLedgerState } from "@/lib/store/features/finance/financeSlice";
import { initialBills } from "@/lib/constant";
import type { RootState } from "@/lib/store/store";
import type { Bill, BillsState, Transaction } from "@/types";

const initialState: BillsState = {
  items: [...initialBills],
};

export const fetchBills = createAsyncThunk<
  Bill[],
  string,
  { state: RootState }
>("bills/fetchBills", async (userId) => getBills(userId));

export const payBillOnFirestore = createAsyncThunk<
  { bills: Bill[]; transactions: Transaction[] },
  { userId: string; billId: number },
  { state: RootState }
>("bills/payBillOnFirestore", async ({ userId, billId }, thunkApi) => {
  const state = thunkApi.getState();
  const bill = state.bills.items.find((entry) => entry.id === billId);

  if (!bill) {
    throw new Error("Unable to find the bill you want to pay.");
  }

  await updateBill(userId, billId, { status: "paid" });
  await addTransaction(userId, {
    name: bill.name,
    category: "Recurring Bill",
    date: bill.date,
    amount: bill.amount,
    isPositive: false,
  });

  const [bills, transactions] = await Promise.all([
    getBills(userId),
    getTransactions(userId),
  ]);

  thunkApi.dispatch(
    setLedgerState({
      openingBalance: state.finance.openingBalance,
      transactions,
    }),
  );

  return { bills, transactions };
});

export const billsSlice = createSlice({
  name: "bills",
  initialState,
  reducers: {
    payBill(state, action: PayloadAction<number>) {
      const bill = state.items[action.payload];

      if (!bill || bill.status === "paid") {
        return;
      }

      bill.status = "paid";
    },
    resetBillsState() {
      return {
        items: [...initialBills],
      };
    },
    setBills(state, action: PayloadAction<Bill[]>) {
      state.items = action.payload;
    },
  },
  extraReducers(builder) {
    builder.addCase(fetchBills.fulfilled, (state, action) => {
      state.items = action.payload;
    });
    builder.addCase(payBillOnFirestore.fulfilled, (state, action) => {
      state.items = action.payload.bills;
    });
  },
});

export const { payBill, resetBillsState, setBills } = billsSlice.actions;

export default billsSlice.reducer;
