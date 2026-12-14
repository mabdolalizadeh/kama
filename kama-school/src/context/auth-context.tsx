import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';
import { getCurrentUser, login } from 'src/api/schools/school-api';

type Session = { accessToken: string; userId: string; roles: string[]; permissions: string[] };
type AuthContextValue = { session: Session | null; signIn(identifier: string, password: string): Promise<void>; signOut(): void };
const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(() => {
    const raw = localStorage.getItem('kama-school-session');
    return raw ? (JSON.parse(raw) as Session) : null;
  });
  const value = useMemo<AuthContextValue>(() => ({
    session,
    async signIn(identifier, password) {
      const tokens = await login(identifier, password);
      const current = await getCurrentUser(tokens.accessToken);
      const next = { accessToken: tokens.accessToken, userId: current.user.id, roles: current.roles, permissions: current.permissions };
      localStorage.setItem('kama-school-session', JSON.stringify(next));
      setSession(next);
    },
    signOut() { localStorage.removeItem('kama-school-session'); setSession(null); },
  }), [session]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error('useAuth must be used within AuthProvider');
  return value;
}
