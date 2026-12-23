import { createContext, useContext, useState, useEffect, type ReactNode } from 'react';
import { api, clearApiCache, setActiveCompanyIdForCache } from '../lib/api';

export interface User {
  id: string;
  username: string;
  email: string;
  roles: string[];
  employeeId?: string | null;
  organizationId: string | null;
  organizationName: string | null;
  companyId: string | null;
  companyName: string | null;
  effectivePermissions: string[];
  profilePhotoId: string | null;
  companyLogoId: string | null;
  primaryColor?: string | null;
  secondaryColor?: string | null;
  sidebarColor?: string | null;
  mfaEnabled?: boolean;
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (user: User) => void;
  logout: () => Promise<void>;
  refetchUser: () => Promise<void>;
  selectedCompanyId: string | null;
  setSelectedCompanyId: (id: string | null) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [selectedCompanyId, setSelectedCompanyIdState] = useState<string | null>(null);

  // AUD-017: Always clear API cache on company switch to prevent cross-company cache poisoning
  const setSelectedCompanyId = (id: string | null) => {
    setSelectedCompanyIdState(id);
    setActiveCompanyIdForCache(id);
  };

  const fetchUser = async () => {
    try {
      const userData = await api.get('/auth/me', { skipCache: true });
      setUser(userData);
      if (userData.companyId) {
        setSelectedCompanyId(userData.companyId);
      }
    } catch {
      setUser(null);
      setSelectedCompanyId(null);
    }
  };

  useEffect(() => {
    const initAuth = async () => {
      await fetchUser();
      setIsLoading(false);
    };
    initAuth();
  }, []);

  useEffect(() => {
    const LEGACY_PRIMARY_DEFAULTS = new Set(['#2563eb', '#792359', '#5d1944']);
    const primary = user?.primaryColor?.trim();
    if (primary && !LEGACY_PRIMARY_DEFAULTS.has(primary.toLowerCase())) {
      document.documentElement.style.setProperty('--primary', primary);
      document.documentElement.style.setProperty('--sidebar-primary', primary);
      document.documentElement.style.setProperty('--ring', primary);
    } else {
      document.documentElement.style.removeProperty('--primary');
      document.documentElement.style.removeProperty('--sidebar-primary');
      document.documentElement.style.removeProperty('--ring');
    }

    // Keep EdgeStone Enterprise Light neutral secondary/sidebar defaults intact
    document.documentElement.style.removeProperty('--secondary');
    document.documentElement.style.removeProperty('--sidebar-bg');
  }, [user?.primaryColor, user?.secondaryColor, user?.sidebarColor]);

  const login = (userData: User) => {
    clearApiCache();
    setUser(userData);
    setSelectedCompanyId(userData.companyId || null);
  };

  const logout = async () => {
    try {
      await api.post('/auth/logout');
    } catch (error) {
      console.error('Logout failed', error);
    } finally {
      clearApiCache();
      setUser(null);
      setSelectedCompanyId(null);
      window.location.href = '/login';
    }
  };

  const refetchUser = async () => {
    await fetchUser();
  };

  return (
    <AuthContext.Provider value={{
      user,
      isAuthenticated: !!user,
      isLoading,
      login,
      logout,
      refetchUser,
      selectedCompanyId,
      setSelectedCompanyId
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
