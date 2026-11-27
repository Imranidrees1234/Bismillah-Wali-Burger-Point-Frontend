import { api } from "./api";
import { type TeamMember } from "@/data/team";
import { canSignIn } from "./staff";

export const DEMO_PASSWORD = "demo1234";

export const authService = {
  async login(
    email: string,
    password: string
  ): Promise<{ user: TeamMember; token: string }> {
    const result = (
      await api.post<{
        user: TeamMember;
        accessToken: string;
      }>("/auth/login", {
        email: email.trim().toLowerCase(),
        password,
      })
    ).data;

    if (!result.user || !result.accessToken) {
      throw new Error("Invalid login response from server.");
    }

    return {
      user: result.user,
      token: result.accessToken,
    };
  },
  async current(): Promise<TeamMember | null> {
    try {
      const user = (await api.get<TeamMember>("/auth/me")).data;
      return canSignIn(user) ? user : null;
    } catch (error) {
      // Only explicit authentication failures revoke a session; transient errors do not.
      if (typeof error === "object" && error && "response" in error) {
        const response = error.response as { status?: number };
        if (response.status === 401 || response.status === 403) return null;
      }
      throw error;
    }
  },
  async logout(): Promise<void> {
    await api.post("/auth/logout");
  },

  async forgotPassword(email: string): Promise<{ redirectUrl: string }> {
    const response = await api.post("/auth/forgot-password", { email });
    return response.data; // e.g. { success: true, redirectUrl: '/reset-password?email=...' }
  },
  async resetPassword(email: string, password: string): Promise<void> {
    await api.post("/auth/reset-password", { email, password });
  },
  
  async changePassword(currentPassword: string, newPassword: string): Promise<void> {
    await api.post("/auth/change-password", { currentPassword, newPassword });
  },
};