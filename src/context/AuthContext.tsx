import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { PerfilUsuario, Usuario } from '../models/Usuario';
import { usuarioService } from '../services/usuarioService';

const CHAVE_STORAGE = 'bancatcc_sessao';
const DURACAO_SESSAO_MS = 8 * 60 * 60 * 1000;

export interface Sessao {
  usuario: Usuario;
  chave: string;
  expiraEm: number;
}

interface AuthContextType {
  user: Usuario | null;
  chave: string | null;
  validando: boolean;
  login: (email: string, senha: string) => Promise<Usuario | null>;
  logout: () => void;
  possuiAcesso: (perfisPermitidos?: PerfilUsuario[]) => boolean;
}

function gerarChave(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID();
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
}

function ehSessao(valor: unknown): valor is Sessao {
  if (typeof valor !== 'object' || valor === null) return false;
  const s = valor as Partial<Sessao>;
  return (
    typeof s.chave === 'string' &&
    s.chave.length > 0 &&
    typeof s.expiraEm === 'number' &&
    typeof s.usuario === 'object' &&
    s.usuario !== null &&
    typeof s.usuario.id === 'number' &&
    typeof s.usuario.perfil === 'string'
  );
}

function lerSessaoSalva(): Sessao | null {
  try {
    const salvo = localStorage.getItem(CHAVE_STORAGE);
    if (!salvo) return null;
    const sessao: unknown = JSON.parse(salvo);
    if (!ehSessao(sessao) || sessao.expiraEm <= Date.now()) {
      localStorage.removeItem(CHAVE_STORAGE);
      return null;
    }
    return sessao;
  } catch {
    return null;
  }
}

function salvarSessao(sessao: Sessao | null) {
  try {
    if (sessao) localStorage.setItem(CHAVE_STORAGE, JSON.stringify(sessao));
    else localStorage.removeItem(CHAVE_STORAGE);
  } catch {
  }
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  chave: null,
  validando: false,
  login: async () => null,
  logout: () => {},
  possuiAcesso: () => false,
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const [sessao, setSessao] = useState<Sessao | null>(lerSessaoSalva);
  const [validando, setValidando] = useState<boolean>(() => sessao !== null);

  useEffect(() => {
    const salva = sessao;
    if (!salva) return;
    let ativo = true;
    usuarioService
      .buscarPorId(salva.usuario.id)
      .then((real) => {
        const confere =
          real.ativo && real.perfil === salva.usuario.perfil && real.email === salva.usuario.email;
        if (ativo && !confere) {
          salvarSessao(null);
          setSessao(null);
        }
      })
      .catch(() => {
        if (ativo) {
          salvarSessao(null);
          setSessao(null);
        }
      })
      .finally(() => ativo && setValidando(false));
    return () => {
      ativo = false;
    };
  }, []);

  const login = async (email: string, senha: string): Promise<Usuario | null> => {
    const encontrado = await usuarioService.autenticar(email, senha);
    if (!encontrado) return null;
    const { senha: _senha, ...usuario } = encontrado;
    void _senha;
    const nova: Sessao = { usuario, chave: gerarChave(), expiraEm: Date.now() + DURACAO_SESSAO_MS };
    salvarSessao(nova);
    setSessao(nova);
    return usuario;
  };

  const logout = () => {
    salvarSessao(null);
    setSessao(null);
  };

  const possuiAcesso = (perfisPermitidos?: PerfilUsuario[]): boolean => {
    if (!sessao) return false;
    const salva = lerSessaoSalva();
    if (!salva || salva.chave !== sessao.chave || salva.usuario.id !== sessao.usuario.id) {
      return false;
    }
    return !perfisPermitidos || perfisPermitidos.includes(sessao.usuario.perfil);
  };

  return (
    <AuthContext.Provider
      value={{ user: sessao?.usuario ?? null, chave: sessao?.chave ?? null, validando, login, logout, possuiAcesso }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
