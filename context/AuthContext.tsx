import React, {
  createContext,
  useState,
  useContext,
  useEffect,
  useCallback,
  useRef,
} from 'react';
import { User, UserRole, WriterApplication } from '../types';
import { readJSON } from '../utils/storage';

interface AuthContextType {
  user: User | null;
  /** Demo authentication only: no password is stored. Returns the signed-in user. */
  login: (email: string, password?: string, remember?: boolean) => Promise<User>;
  register: (name: string, email: string, password?: string, remember?: boolean) => Promise<void>;
  logout: () => void;
  upgradeToWriter: (userId?: string) => void;
  refreshRole: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const USER_KEY = 'lutterme_user';
const APPLICATIONS_KEY = 'lutterme_applications';
const ADMIN_EMAIL = 'admin@lutterme.gh';
/** Demo-only admin credential. Checked in memory; never persisted. */
const ADMIN_PASSWORD = 'ADMIN';

const normalizeEmail = (email: string) => email.trim().toLowerCase();

const validUser = (value: unknown): User | null => {
  if (!value || typeof value !== 'object') return null;
  const candidate = value as Partial<User>;
  if (!candidate.id || !candidate.email || !candidate.name) return null;
  const role: UserRole =
    candidate.role === 'admin' || candidate.role === 'writer' || candidate.role === 'user'
      ? candidate.role
      : 'user';
  return { id: candidate.id, email: candidate.email, name: candidate.name, role };
};

const readSession = (): { user: User | null; remember: boolean } => {
  try {
    const local = localStorage.getItem(USER_KEY);
    const session = sessionStorage.getItem(USER_KEY);
    const raw = local || session;
    return { user: raw ? validUser(JSON.parse(raw)) : null, remember: !!local };
  } catch (error) {
    console.warn('Could not restore session:', error);
    return { user: null, remember: true };
  }
};

const persistSession = (user: User | null, remember: boolean) => {
  try {
    localStorage.removeItem(USER_KEY);
    sessionStorage.removeItem(USER_KEY);
    if (user) {
      (remember ? localStorage : sessionStorage).setItem(USER_KEY, JSON.stringify(user));
    }
  } catch (error) {
    console.warn('Could not save session:', error);
  }
};

const approvedApplicationFor = (email: string): WriterApplication | undefined => {
  const applications = readJSON<WriterApplication[]>(APPLICATIONS_KEY, []);
  if (!Array.isArray(applications)) return undefined;
  return applications.find(
    app =>
      app.status === 'approved' &&
      app.userEmail &&
      normalizeEmail(app.userEmail) === normalizeEmail(email)
  );
};

const delay = (ms: number) => new Promise<void>(resolve => setTimeout(resolve, ms));

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [session] = useState(readSession);
  const [user, setUser] = useState<User | null>(session.user);
  const rememberRef = useRef(session.remember);

  useEffect(() => {
    persistSession(user, rememberRef.current);
  }, [user]);

  const refreshRole = useCallback(() => {
    setUser(current => {
      if (!current || current.role !== 'user') return current;
      const application = approvedApplicationFor(current.email);
      return application ? { ...current, role: 'writer' as UserRole } : current;
    });
  }, []);

  useEffect(() => {
    const handleStorage = (event: StorageEvent) => {
      if (event.key === APPLICATIONS_KEY || event.key === USER_KEY) {
        refreshRole();
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, [refreshRole]);

  const login = useCallback(
    async (email: string, password?: string, remember = true): Promise<User> => {
      await delay(400);

      const normalized = normalizeEmail(email);
      if (!normalized) throw new Error('Please enter your email address.');

      const isAdmin = normalized === ADMIN_EMAIL;
      if (isAdmin && password?.trim() !== ADMIN_PASSWORD) {
        throw new Error('Incorrect admin password. Use the demo admin password ADMIN.');
      }

      const application = approvedApplicationFor(normalized);
      const role: UserRole = isAdmin
        ? 'admin'
        : application || normalized.startsWith('writer')
          ? 'writer'
          : 'user';

      const nextUser: User = {
        id: application?.userId || (isAdmin ? 'u-admin' : `u-${normalized.replace(/[^a-z0-9]/g, '')}`),
        name: isAdmin ? 'Administrator' : application?.userName || normalized.split('@')[0] || 'Member',
        email: normalized,
        role,
      };

      rememberRef.current = remember;
      setUser(nextUser);
      return nextUser;
    },
    []
  );

  const register = useCallback(
    async (name: string, email: string, _password?: string, remember = true) => {
      await delay(400);

      const normalized = normalizeEmail(email);
      if (!normalized) throw new Error('Please enter your email address.');

      const nextUser: User = {
        id: `u-${normalized.replace(/[^a-z0-9]/g, '')}`,
        name: name.trim() || normalized.split('@')[0] || 'Member',
        email: normalized,
        role: 'user',
      };

      rememberRef.current = remember;
      setUser(nextUser);
    },
    []
  );

  const logout = useCallback(() => {
    setUser(null);
    persistSession(null, rememberRef.current);
  }, []);

  const upgradeToWriter = useCallback((userId?: string) => {
    setUser(current => {
      if (!current || current.role !== 'user') return current;
      if (userId && current.id !== userId) return current;
      return { ...current, role: 'writer' };
    });
  }, []);

  return (
    <AuthContext.Provider
      value={{ user, login, register, logout, upgradeToWriter, refreshRole }}
    >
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
