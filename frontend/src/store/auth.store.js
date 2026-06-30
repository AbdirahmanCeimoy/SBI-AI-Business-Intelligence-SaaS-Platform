import { create } from 'zustand';

/*
 * SECURITY: Access token lives in-memory only — never in localStorage/sessionStorage.
 * This prevents XSS token theft. On page refresh the user re-authenticates
 * (or a silent refresh endpoint can be added with httpOnly cookie later).
 */
export const useAuthStore = create((set) => ({
  token: null,
  user:  null,

  setAuth: (token, user) => set({ token, user }),

  updateUser: (user) => set((s) => ({ user: { ...s.user, ...user } })),

  logout: () => {
    set({ token: null, user: null });
  },
}));
