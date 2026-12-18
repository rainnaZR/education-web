import { create } from 'zustand';
import type { UserInfo } from '@education/api';
import { createStorage, TOKEN_KEY, USER_KEY } from '@education/common';

const storage = createStorage(import.meta.env.VITE_STORAGE_PREFIX);

interface AuthState {
  token: string | null;
  user: UserInfo | null;
  setToken: (token: string) => void;
  setUser: (user: UserInfo) => void;
  clearAuth: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  token: storage.get<string>(TOKEN_KEY),
  user: storage.get<UserInfo>(USER_KEY),
  setToken: (token) => {
    storage.set(TOKEN_KEY, token);
    set({ token });
  },
  setUser: (user) => {
    storage.set(USER_KEY, user);
    set({ user });
  },
  clearAuth: () => {
    storage.remove(TOKEN_KEY);
    storage.remove(USER_KEY);
    set({ token: null, user: null });
  },
}));

export function getToken(): string | null {
  return useAuthStore.getState().token;
}
