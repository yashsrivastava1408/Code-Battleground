'use client';

import { create } from 'zustand';

interface AuthUser {
  id: string;
  username: string;
  email: string;
  rating: number;
}

interface AuthState {
  user: AuthUser | null;
  setSession: (input: { user: AuthUser; accessToken: string }) => void;
  logout: () => void;
  hydrate: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  setSession: ({ user, accessToken }) => {
    window.localStorage.setItem('accessToken', accessToken);
    window.localStorage.setItem('user', JSON.stringify(user));
    set({ user });
  },
  logout: () => {
    window.localStorage.removeItem('accessToken');
    window.localStorage.removeItem('user');
    set({ user: null });
  },
  hydrate: () => {
    const rawUser = window.localStorage.getItem('user');
    set({ user: rawUser ? (JSON.parse(rawUser) as AuthUser) : null });
  },
}));
