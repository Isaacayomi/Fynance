import { createSlice, PayloadAction } from "@reduxjs/toolkit";

import type { AuthUser } from "@/types";

export type AuthState = {
  isAuthenticated: boolean;
  user: AuthUser | null;
  isReady: boolean;
};

const initialState: AuthState = {
  isAuthenticated: false,
  user: null,
  isReady: false,
};

export const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    login: (state, action: PayloadAction<AuthUser>) => {
      state.isAuthenticated = true;
      state.user = action.payload;
      state.isReady = true;
    },
    logout: (state) => {
      state.isAuthenticated = false;
      state.user = null;
      state.isReady = true;
    },
  },
});

export const { login, logout } = authSlice.actions;
export default authSlice.reducer;
