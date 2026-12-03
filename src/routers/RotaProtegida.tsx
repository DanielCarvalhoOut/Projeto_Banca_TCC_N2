import { useEffect, type ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import type { PerfilUsuario } from '../models/Usuario';
import { ROTA_INICIAL, ROTAS } from './permissoes';

interface RotaProtegidaProps {
  perfis?: PerfilUsuario[];
  children: ReactNode;
}

export interface EstadoLogin {
  de?: string;
}

export default function RotaProtegida({ perfis, children }: RotaProtegidaProps) {
  const { user, validando, possuiAcesso, logout } = useAuth();
  const location = useLocation();

  const temChave = possuiAcesso();

  useEffect(() => {
    if (user && !temChave) logout();
  }, [user, temChave, logout]);

  if (validando) {
    return (
      <div className="d-flex justify-content-center align-items-center py-5">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Verificando acesso...</span>
        </div>
      </div>
    );
  }

  if (!user || !temChave) {
    const estado: EstadoLogin = { de: location.pathname };
    return <Navigate to={ROTAS.login} replace state={estado} />;
  }

  if (!possuiAcesso(perfis)) {
    return <Navigate to={ROTA_INICIAL[user.perfil]} replace />;
  }

  return <>{children}</>;
}

export function RedirecionarInicio() {
  const { user, possuiAcesso } = useAuth();
  if (!user || !possuiAcesso()) return <Navigate to={ROTAS.login} replace />;
  return <Navigate to={ROTA_INICIAL[user.perfil]} replace />;
}
