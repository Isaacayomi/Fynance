import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

import type { AuthFormState, UiState } from "@/types";

const initialLoginForm: AuthFormState = {
  email: "",
  password: "",
  error: "",
};

const initialSignupForm: AuthFormState = {
  name: "",
  email: "",
  password: "",
  error: "",
};

const initialState: UiState = {
  sidebarMinimized: false,
  loginShowPassword: false,
  signupShowPassword: false,
  loginForm: initialLoginForm,
  signupForm: initialSignupForm,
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
    setLoginEmail(state, action: PayloadAction<string>) {
      state.loginForm.email = action.payload;
    },
    setLoginPassword(state, action: PayloadAction<string>) {
      state.loginForm.password = action.payload;
    },
    setLoginError(state, action: PayloadAction<string>) {
      state.loginForm.error = action.payload;
    },
    resetLoginForm(state) {
      state.loginForm = { ...initialLoginForm };
    },
    setSignupName(state, action: PayloadAction<string>) {
      state.signupForm.name = action.payload;
    },
    setSignupEmail(state, action: PayloadAction<string>) {
      state.signupForm.email = action.payload;
    },
    setSignupPassword(state, action: PayloadAction<string>) {
      state.signupForm.password = action.payload;
    },
    setSignupError(state, action: PayloadAction<string>) {
      state.signupForm.error = action.payload;
    },
    resetSignupForm(state) {
      state.signupForm = { ...initialSignupForm };
    },
    setTransactionsSearchTerm(state, action: PayloadAction<string>) {
      state.transactionsSearchTerm = action.payload;
    },
    setRecurringBillsSearchTerm(state, action: PayloadAction<string>) {
      state.recurringBillsSearchTerm = action.payload;
    },
    resetUiState() {
      return {
        ...initialState,
        loginForm: { ...initialLoginForm },
        signupForm: { ...initialSignupForm },
      };
    },
  },
});

export const {
  resetLoginForm,
  resetSignupForm,
  resetUiState,
  setLoginEmail,
  setLoginError,
  setLoginPassword,
  setLoginShowPassword,
  setSignupEmail,
  setSignupError,
  setSignupName,
  setSignupPassword,
  setSignupShowPassword,
  setRecurringBillsSearchTerm,
  setTransactionsSearchTerm,
  toggleSidebarMinimized,
} = uiSlice.actions;

export default uiSlice.reducer;
