import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  user: null,
  accessToken: null,
  status: "checking",
  error: null,
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    sessionChecking(state) {
      state.status = "checking";
      state.error = null;
    },
    sessionAuthenticated(state, action) {
      state.user = action.payload.user;
      state.accessToken = action.payload.accessToken;
      state.status = "authenticated";
      state.error = null;
    },
    sessionFailed(state, action) {
      state.user = null;
      state.accessToken = null;
      state.status = "unauthenticated";
      state.error = action.payload || null;
    },
    sessionEnded() {
      return { ...initialState, status: "unauthenticated" };
    },
  },
});

export const { sessionChecking, sessionAuthenticated, sessionFailed, sessionEnded } = authSlice.actions;
export default authSlice.reducer;
