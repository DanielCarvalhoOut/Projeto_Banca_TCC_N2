import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from '../Sidebar';
import Navbar from '../Navbar';
import { NotificacoesProvider } from '../../context/NotificacoesContext';

export default function AppLayout() {
  const { pathname } = useLocation();
  return (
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
  );
}
