import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import type { Usuario } from '../models/Usuario';
import { usuarioService } from '../services/usuarioService';

interface AuthContextType {
  user: Usuario | null;
  login: (email: string, senha: string) => Promise<boolean>;
  logout: () => void;
  setUserDirectly: (user: Usuario) => void;
}

const defaultUser: Usuario = {
  id: 1,
  nome: 'Mariana Oliveira',
  email: 'mariana@univ.edu.br',
  perfil: 'ALUNO',
  ativo: true,
};

const AuthContext = createContext<AuthContextType>({
  user: defaultUser,
  login: async () => false,
  logout: () => {},
  setUserDirectly: () => {},
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<Usuario | null>(() => {
    const saved = localStorage.getItem('bancatcc_user');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        return defaultUser;
      }
    }
    return defaultUser;
  });

  useEffect(() => {
    if (user) {
      localStorage.setItem('bancatcc_user', JSON.stringify(user));
    } else {
      localStorage.removeItem('bancatcc_user');
    }
  }, [user]);

  const login = async (email: string, senha: string): Promise<boolean> => {
    const encontrado = await usuarioService.autenticar(email, senha);
    if (!encontrado) return false;
    setUser(encontrado);
    return true;
  };

  const logout = () => {
    setUser(null);
  };

  const setUserDirectly = (newUser: Usuario) => {
    setUser(newUser);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, setUserDirectly }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
