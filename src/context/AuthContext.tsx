import React, { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { Usuario, AuthContextType } from "../types";
import { authService } from "../services/authService";

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [cargando, setCargando] = useState<boolean>(true);

  useEffect(() => {
    const unsubscribe = authService.onAuthChange((user) => {
      setUsuario(user);
      setCargando(false);
    });

    return () => unsubscribe();
  }, []);

  const login = async (email: string, password: string) => {
    setCargando(true);
    try {
      const user = await authService.login(email, password);
      setUsuario(user);
    } finally {
      setCargando(false);
    }
  };

  const loginConGoogle = async () => {
    setCargando(true);
    try {
      const user = await authService.loginConGoogle();
      setUsuario(user);
    } finally {
      setCargando(false);
    }
  };

  const logout = async () => {
    setCargando(true);
    try {
      await authService.logout();
      setUsuario(null);
    } finally {
      setCargando(false);
    }
  };

  const registrar = async (email: string, password: string, nombre: string) => {
    setCargando(true);
    try {
      const user = await authService.registrar(email, password, nombre);
      setUsuario(user);
    } finally {
      setCargando(false);
    }
  };

  const value: AuthContextType = {
    usuario,
    cargando,
    login,
    loginConGoogle,
    logout,
    registrar,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth debe usarse dentro de un AuthProvider");
  }
  return context;
};
