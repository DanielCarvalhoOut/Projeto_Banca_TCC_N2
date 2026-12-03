import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import type { Notificacao } from '../models/Notificacao';
import { notificacaoService } from '../services/notificacaoService';
import { useAuth } from './AuthContext';

const INTERVALO_ATUALIZACAO_MS = 30000;

interface NotificacoesContextType {
  notificacoes: Notificacao[];
  naoLidas: number;
  carregando: boolean;
  erro: boolean;
  recarregar: () => Promise<void>;
  marcarComoLida: (id: number) => Promise<void>;
  marcarTodasComoLidas: () => Promise<void>;
}

const NotificacoesContext = createContext<NotificacoesContextType | null>(null);

export function NotificacoesProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const { pathname } = useLocation();
  const [notificacoes, setNotificacoes] = useState<Notificacao[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState(false);

  const recarregar = useCallback(async () => {
    if (!user) return;
    try {
      setNotificacoes(await notificacaoService.listarPorUsuarioId(user.id));
      setErro(false);
    } catch {
      setErro(true);
    } finally {
      setCarregando(false);
    }
  }, [user]);

  useEffect(() => {
    recarregar();
  }, [recarregar, pathname]);

  useEffect(() => {
    const intervalo = window.setInterval(recarregar, INTERVALO_ATUALIZACAO_MS);
    return () => window.clearInterval(intervalo);
  }, [recarregar]);

  const marcarComoLida = useCallback(async (id: number) => {
    setNotificacoes((atuais) => atuais.map((n) => (n.id === id ? { ...n, lida: true } : n)));
    try {
      await notificacaoService.marcarComoLida(id);
    } catch {
      setNotificacoes((atuais) => atuais.map((n) => (n.id === id ? { ...n, lida: false } : n)));
    }
  }, []);

  const marcarTodasComoLidas = useCallback(async () => {
    const pendentes = notificacoes.filter((n) => !n.lida).map((n) => n.id);
    if (pendentes.length === 0) return;
    setNotificacoes((atuais) => atuais.map((n) => ({ ...n, lida: true })));
    try {
      await Promise.all(pendentes.map((id) => notificacaoService.marcarComoLida(id)));
    } catch {
      await recarregar();
    }
  }, [notificacoes, recarregar]);

  const naoLidas = notificacoes.filter((n) => !n.lida).length;

  return (
    <NotificacoesContext.Provider
      value={{ notificacoes, naoLidas, carregando, erro, recarregar, marcarComoLida, marcarTodasComoLidas }}
    >
      {children}
    </NotificacoesContext.Provider>
  );
}

export function useNotificacoes(): NotificacoesContextType {
  const contexto = useContext(NotificacoesContext);
  if (!contexto) throw new Error('useNotificacoes deve ser usado dentro de NotificacoesProvider');
  return contexto;
}
