import { createSlice, PayloadAction } from "@reduxjs/toolkit";

type UiState = {
  sidebarMinimized: boolean;
  loginShowPassword: boolean;
  signupShowPassword: boolean;
  transactionsSearchTerm: string;
  recurringBillsSearchTerm: string;
};

const initialState: UiState = {
  sidebarMinimized: false,
  loginShowPassword: false,
  signupShowPassword: false,
  transactionsSearchTerm: "",
  recurringBillsSearchTerm: "",
};

export const uiSlice = createSlice({
  name: "ui",
  initialState,
  reducers: {
    toggleSidebarMinimized(state) {
      state.sidebarMinimized = !state.sidebarMinimized;
    },
    setLoginShowPassword(state, action: PayloadAction<boolean>) {
      state.loginShowPassword = action.payload;
    },
    setSignupShowPassword(state, action: PayloadAction<boolean>) {
      state.signupShowPassword = action.payload;
    },
    setTransactionsSearchTerm(state, action: PayloadAction<string>) {
      state.transactionsSearchTerm = action.payload;
    },
    setRecurringBillsSearchTerm(state, action: PayloadAction<string>) {
      state.recurringBillsSearchTerm = action.payload;
    },
    resetUiState() {
      return initialState;
    },
  },
});

export const {
  resetUiState,
  setLoginShowPassword,
  setRecurringBillsSearchTerm,
  setSignupShowPassword,
  setTransactionsSearchTerm,
  toggleSidebarMinimized,
} = uiSlice.actions;

export default uiSlice.reducer;
