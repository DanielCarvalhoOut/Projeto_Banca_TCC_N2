import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';
import { useAuth } from '../context/AuthContext';
import { NotificacoesProvider, useNotificacoes } from '../context/NotificacoesContext';
import { PeriodoVigenteProvider, usePeriodoVigente } from '../context/PeriodoVigenteContext';
import { useTema } from '../context/TemaContext';

function Estrutura() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { tema, alternarTema } = useTema();
  const periodo = usePeriodoVigente();
  const { notificacoes, naoLidas, erro, marcarComoLida, marcarTodasComoLidas } = useNotificacoes();

  const sair = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <div className="app-layout">
      <Sidebar perfil={user?.perfil ?? 'ALUNO'} rotaAtual={pathname} />
      <div className="main-content-wrapper">
        <Navbar
          user={user}
          periodoAtual={periodo?.descricao ?? '—'}
          temaEscuro={tema === 'escuro'}
          aoAlternarTema={alternarTema}
          aoSair={sair}
          notificacoes={{ notificacoes, naoLidas, erro, marcarComoLida, marcarTodasComoLidas }}
        />
        <div className="page-container subir" key={pathname}>
          <Outlet />
        </div>
      </div>
    </div>
  );
}

export default function AppLayout() {
  return (
    <PeriodoVigenteProvider>
      <NotificacoesProvider>
        <Estrutura />
      </NotificacoesProvider>
    </PeriodoVigenteProvider>
  );
}
