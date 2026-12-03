import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from '../Sidebar';
import Navbar from '../Navbar';
import { NotificacoesProvider } from '../../context/NotificacoesContext';
import { PeriodoVigenteProvider } from '../../context/PeriodoVigenteContext';

export default function AppLayout() {
  const { pathname } = useLocation();
  return (
    <PeriodoVigenteProvider>
      <NotificacoesProvider>
        <div className="app-layout">
          <Sidebar />
          <div className="main-content-wrapper">
            <Navbar />
            <div className="page-container subir" key={pathname}>
              <Outlet />
            </div>
          </div>
        </div>
      </NotificacoesProvider>
    </PeriodoVigenteProvider>
  );
}
