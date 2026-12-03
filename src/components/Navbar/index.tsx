import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import type { PerfilUsuario } from '../../models/Usuario';
import { periodoService } from '../../services/periodoService';
import { encontrarVigente } from '../../utils/periodos';
import BotaoTema from '../BotaoTema';
import Icon from '../Icon';

const rotuloPerfil: Record<PerfilUsuario, string> = {
  ALUNO: 'Aluno',
  PROFESSOR: 'Professor',
  COORDENADOR: 'Coordenação',
};

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [aberto, setAberto] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const [periodoAtual, setPeriodoAtual] = useState('—');

  useEffect(() => {
    let ativo = true;
    periodoService
      .listar()
      .then((periodos) => {
        if (ativo) setPeriodoAtual(encontrarVigente(periodos)?.descricao ?? '—');
      })
      .catch(() => undefined);
    return () => {
      ativo = false;
    };
  }, []);

  useEffect(() => {
    if (!aberto) return;
    const fecharAoClicarFora = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setAberto(false);
    };
    const fecharComEsc = (e: KeyboardEvent) => e.key === 'Escape' && setAberto(false);
    document.addEventListener('mousedown', fecharAoClicarFora);
    document.addEventListener('keydown', fecharComEsc);
    return () => {
      document.removeEventListener('mousedown', fecharAoClicarFora);
      document.removeEventListener('keydown', fecharComEsc);
    };
  }, [aberto]);

  const inicial = user?.nome ? user.nome.replace(/^Prof[a]?\.\s*(Dr[a]?\.|Ma\.|Me\.)?\s*/, '').charAt(0).toUpperCase() : 'U';
  const perfil = rotuloPerfil[user?.perfil ?? 'ALUNO'];

  return (
    <header className="topbar">
      <span className="topbar-periodo">
        Período letivo<strong>{periodoAtual}</strong>
      </span>

      <div className="d-flex align-items-center gap-2">
        <BotaoTema />
        <button type="button" className="icon-button sino" aria-label="Notificações">
          <Icon name="bell" />
        </button>

        <div className="position-relative" ref={menuRef}>
          <button
            type="button"
            className="btn d-flex align-items-center gap-2 px-2 py-1 border-0"
            aria-haspopup="menu"
            aria-expanded={aberto}
            onClick={() => setAberto((v) => !v)}
          >
            <span className="text-end d-none d-sm-block lh-sm">
              <span className="d-block fw-semibold" style={{ fontSize: '0.9rem' }}>
                {user?.nome ?? 'Usuário'}
              </span>
              <span className="d-block text-secondary" style={{ fontSize: '0.75rem' }}>
                {perfil}
              </span>
            </span>
            <span className="user-avatar">{inicial}</span>
          </button>

          {aberto && (
            <ul className="dropdown-menu dropdown-menu-end show shadow-sm" style={{ right: 0, top: '100%' }} role="menu">
              <li className="dropdown-header">{user?.email}</li>
              <li>
                <hr className="dropdown-divider" />
              </li>
              <li role="none">
                <button
                  type="button"
                  role="menuitem"
                  className="dropdown-item small d-flex align-items-center gap-2"
                  onClick={() => {
                    logout();
                    navigate('/login', { replace: true });
                  }}
                >
                  <Icon name="box-arrow-right" />
                  Sair
                </button>
              </li>
            </ul>
          )}
        </div>
      </div>
    </header>
  );
}
