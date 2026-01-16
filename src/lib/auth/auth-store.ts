/**
 * Zustand store for authentication state
 * Provides reactive auth state across the app
 */

import { create } from 'zustand';
import { User } from '@/types/auth.types';
import { getCurrentUser, logout as logoutUser } from './mock-auth';

interface AuthState {
  user: User | null;
  isLoading: boolean;
  initialize: () => void;
  setUser: (user: User | null) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isLoading: true,
  
  initialize: () => {
    const user = getCurrentUser();
    set({ user, isLoading: false });
  },
  
  setUser: (user) => {
    set({ user, isLoading: false });
  },
  
  logout: () => {
    logoutUser();
    set({ user: null, isLoading: false });
  },
}));
