import { Link } from 'react-router-dom';
import type { PerfilUsuario } from '../../models/Usuario';
import Icon, { type IconName } from '../Icon';
import Logo from '../Logo';

interface ItemMenu {
  rota: string;
  rotulo: string;
  icone: IconName;
}

const menus: Record<PerfilUsuario, ItemMenu[]> = {
  ALUNO: [
    { rota: '/painel-aluno', rotulo: 'Início', icone: 'house' },
    { rota: '/meu-tcc', rotulo: 'Meu TCC', icone: 'journal-text' },
    { rota: '/envio-pdf', rotulo: 'Envio do PDF', icone: 'cloud-arrow-up' },
    { rota: '/solicitar-banca', rotulo: 'Solicitar banca', icone: 'calendar-plus' },
  ],
  PROFESSOR: [
    { rota: '/painel', rotulo: 'Início', icone: 'house' },
    { rota: '/agenda-bancas', rotulo: 'Agenda de bancas', icone: 'calendar-week' },
    { rota: '/disponibilidade', rotulo: 'Minha disponibilidade', icone: 'clock' },
    { rota: '/aprovacao-pdf', rotulo: 'Orientandos e PDFs', icone: 'people' },
    { rota: '/avaliacao-banca', rotulo: 'Avaliação da banca', icone: 'clipboard-check' },
  ],
  COORDENADOR: [
    { rota: '/painel', rotulo: 'Início', icone: 'house' },
    { rota: '/agenda-bancas', rotulo: 'Agenda de bancas', icone: 'calendar-week' },
    { rota: '/salas', rotulo: 'Salas', icone: 'door-open' },
    { rota: '/periodos', rotulo: 'Períodos letivos', icone: 'calendar-range' },
    { rota: '/professores', rotulo: 'Professores', icone: 'person-badge' },
  ],
};

const rotuloPerfil: Record<PerfilUsuario, string> = {
  ALUNO: 'Área do aluno',
  PROFESSOR: 'Área do professor',
  COORDENADOR: 'Coordenação',
};

interface SidebarProps {
  perfil: PerfilUsuario;
  rotaAtual: string;
}

export default function Sidebar({ perfil, rotaAtual }: SidebarProps) {

  return (
    <aside className="sidebar">
      <Link to="/" className="sidebar-brand" aria-label="BancaTCC, página inicial">
        <Logo />
      </Link>

      <nav aria-label="Menu principal" className="d-flex flex-column flex-grow-1">
        <span className="sidebar-section">{rotuloPerfil[perfil]}</span>
        <ul className="sidebar-nav">
          {menus[perfil].map((item) => {
            const ativo = rotaAtual === item.rota;
            return (
              <li className="sidebar-item" key={item.rota}>
                <Link
                  to={item.rota}
                  className={`sidebar-link ${ativo ? 'active' : ''}`}
                  aria-current={ativo ? 'page' : undefined}
                >
                  <Icon name={item.icone} />
                  {item.rotulo}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="sidebar-footer mono">BancaTCC · v1.0</div>
    </aside>
  );
}
