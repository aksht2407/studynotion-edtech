import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  signupData: null,
  loading: false,
  token: (() => {
    try {
      const token = localStorage.getItem("token");
      console.log("AUTH SLICE - Raw token from localStorage:", token);
      console.log("AUTH SLICE - Token length:", token ? token.length : 0);
      
      // If token is corrupted (too long), clear it
      if (token && token.length > 200) {
        console.log("AUTH SLICE - Token is corrupted, clearing it");
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        return null;
      }
      
      return token;
    } catch (error) {
      console.log("AUTH SLICE - Error getting token:", error);
      return null;
    }
  })(),
};

console.log("AUTH SLICE - Initial token from localStorage:", localStorage.getItem("token"));
console.log("AUTH SLICE - Parsed token:", initialState.token);

const authSlice = createSlice({
  name: "auth",
  initialState: initialState,
  reducers: {
    setSignupData(state, value) {
      state.signupData = value.payload;
    },
    setLoading(state, value) {
      state.loading = value.payload;
    },
    setToken(state, value) {
      state.token = value.payload;
    },
  },
});

export const { setSignupData, setLoading, setToken } = authSlice.actions;

export default authSlice.reducer;