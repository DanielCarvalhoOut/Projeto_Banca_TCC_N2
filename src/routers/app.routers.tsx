import type { ReactElement } from 'react';
import { Route, Routes } from 'react-router-dom';
import AppLayout from '../components/AppLayout';
import Login from '../pages/Login';
import PainelAluno from '../pages/PainelAluno';
import PainelInicial from '../pages/PainelInicial';
import CadastroTcc from '../pages/CadastroTcc';
import EnvioPdf from '../pages/EnvioPdf';
import AprovacaoPdf from '../pages/AprovacaoPdf';
import SolicitarBanca from '../pages/SolicitarBanca';
import AgendaBancas from '../pages/AgendaBancas';
import AvaliacaoBanca from '../pages/AvaliacaoBanca';
import AtaBanca from '../pages/AtaBanca';
import Salas from '../pages/Salas';
import Periodos from '../pages/Periodos';
import Professores from '../pages/Professores';
import Disponibilidade from '../pages/Disponibilidade';
import Notificacoes from '../pages/Notificacoes';
import RotaProtegida, { RedirecionarInicio } from './RotaProtegida';
import { PERFIS_DA_ROTA, ROTAS } from './permissoes';

const paginas: Array<{ rota: string; elemento: ReactElement }> = [
  { rota: ROTAS.painelAluno, elemento: <PainelAluno /> },
  { rota: ROTAS.painel, elemento: <PainelInicial /> },
  { rota: ROTAS.meuTcc, elemento: <CadastroTcc /> },
  { rota: ROTAS.envioPdf, elemento: <EnvioPdf /> },
  { rota: ROTAS.solicitarBanca, elemento: <SolicitarBanca /> },
  { rota: ROTAS.aprovacaoPdf, elemento: <AprovacaoPdf /> },
  { rota: ROTAS.avaliacaoBanca, elemento: <AvaliacaoBanca /> },
  { rota: ROTAS.agendaBancas, elemento: <AgendaBancas /> },
  { rota: ROTAS.salas, elemento: <Salas /> },
  { rota: ROTAS.periodos, elemento: <Periodos /> },
  { rota: ROTAS.professores, elemento: <Professores /> },
  { rota: ROTAS.disponibilidade, elemento: <Disponibilidade /> },
  { rota: ROTAS.notificacoes, elemento: <Notificacoes /> },
  { rota: ROTAS.ataBanca, elemento: <AtaBanca /> },
];

export const AppRouter = () => {
  return (
    <Routes>
      <Route path={ROTAS.login} element={<Login />} />
      <Route
        element={
          <RotaProtegida>
            <AppLayout />
          </RotaProtegida>
        }
      >
        <Route path="/" element={<RedirecionarInicio />} />
        {paginas.map(({ rota, elemento }) => (
          <Route
            key={rota}
            path={rota}
            element={<RotaProtegida perfis={PERFIS_DA_ROTA[rota]}>{elemento}</RotaProtegida>}
          />
        ))}
        <Route path="*" element={<RedirecionarInicio />} />
      </Route>
    </Routes>
  );
};
