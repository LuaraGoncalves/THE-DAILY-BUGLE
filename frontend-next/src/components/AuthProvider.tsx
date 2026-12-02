"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { AuthModal, type AuthMode } from "./AuthModal";

export interface Reader {
  name: string;
  email: string;
  is_subscriber: boolean;
}

interface AuthContextValue {
  user: Reader | null;
  openAuth: (mode: AuthMode) => void;
  signIn: (user: Reader) => void;
  signOut: () => void;
}

const STORAGE_KEY = "bugle_reader";
const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<Reader | null>(null);
  const [mode, setMode] = useState<AuthMode | null>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      // Lê o leitor salvo só depois de montar, para não divergir da renderização do servidor
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (saved) setUser(JSON.parse(saved));
    } catch {
      localStorage.removeItem(STORAGE_KEY);
    }
  }, []);

  const signIn = useCallback((reader: Reader) => {
    setUser(reader);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(reader));
  }, []);

  const signOut = useCallback(() => {
    setUser(null);
    localStorage.removeItem(STORAGE_KEY);
  }, []);

  const openAuth = useCallback((next: AuthMode) => setMode(next), []);

  return (
    <AuthContext.Provider value={{ user, openAuth, signIn, signOut }}>
      {children}
      {mode && (
        <AuthModal
          initialMode={mode}
          onClose={() => setMode(null)}
          onSuccess={(reader) => {
            signIn(reader);
            setMode(null);
          }}
        />
      )}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth precisa estar dentro de <AuthProvider>");
  return ctx;
}
