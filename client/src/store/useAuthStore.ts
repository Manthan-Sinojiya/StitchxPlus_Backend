import { create } from 'zustand';
import { User } from '@stitchx/shared';

interface AuthState {
  user: User | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  setAuth: (user: User, accessToken: string) => void;
  clearAuth: () => void;
  setLoading: (isLoading: boolean) => void;
}

const purgeConfidentialData = () => {
  try {
    localStorage.removeItem('stitchx_user');
    localStorage.removeItem('stitchx_access_token');
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  } catch (_e) {
    // Ignore in non-browser/SSR environments
  }
};

// Actively purge any legacy confidential data from localStorage
purgeConfidentialData();

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  accessToken: null,
  isAuthenticated: false,
  isLoading: true,
  setAuth: (user: User, accessToken: string) => {
    // Privacy & Security: Confidential user profile & JWT kept in memory only
    purgeConfidentialData();
    set({
      user,
      accessToken,
      isAuthenticated: true,
      isLoading: false,
    });
    // Dynamically import to avoid circular dependency
    import('./useCartStore').then(({ useCartStore }) => {
      useCartStore.getState().mergeCart();
    });
  },
  clearAuth: () => {
    purgeConfidentialData();
    set({
      user: null,
      accessToken: null,
      isAuthenticated: false,
      isLoading: false,
    });
  },
  setLoading: (isLoading: boolean) => set({ isLoading }),
}));

