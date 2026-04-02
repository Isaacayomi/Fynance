import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

import { initialBills } from "@/lib/constant";
import type { Bill, BillsState } from "@/types";

const initialState: BillsState = {
  items: [...initialBills],
};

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
});

export const { payBill, resetBillsState, setBills } = billsSlice.actions;

export default billsSlice.reducer;
