import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { TeamMember } from "@/data/team";

interface AuthState { user: TeamMember | null; hydrated: boolean }
const initialState: AuthState = { user: null, hydrated: false };

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    hydrateAuth: (s, a: PayloadAction<TeamMember | null>) => { s.user = a.payload; s.hydrated = true; },
    signedIn: (s, a: PayloadAction<TeamMember>) => { s.user = a.payload; },
    signedOut: (s) => { s.user = null; },
  },
});

export const { hydrateAuth, signedIn, signedOut } = authSlice.actions;
export default authSlice.reducer;
