import { Navigate, Route, Routes } from 'react-router-dom';
import AppLayout from '../components/AppLayout';
import Login from '../pages/Login';
import PainelAluno from '../pages/PainelAluno';
import CadastroTcc from '../pages/CadastroTcc';
import EnvioPdf from '../pages/EnvioPdf';
import AprovacaoPdf from '../pages/AprovacaoPdf';
import SolicitarBanca from '../pages/SolicitarBanca';
import AgendaBancas from '../pages/AgendaBancas';
import AvaliacaoBanca from '../pages/AvaliacaoBanca';
import Salas from '../pages/Salas';
import Periodos from '../pages/Periodos';
import Professores from '../pages/Professores';

export const AppRouter = () => {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route element={<AppLayout />}>
        <Route path="/" element={<Navigate to="/painel-aluno" replace />} />
        <Route path="/painel-aluno" element={<PainelAluno />} />
        <Route path="/meu-tcc" element={<CadastroTcc />} />
        <Route path="/envio-pdf" element={<EnvioPdf />} />
        <Route path="/aprovacao-pdf" element={<AprovacaoPdf />} />
        <Route path="/solicitar-banca" element={<SolicitarBanca />} />
        <Route path="/agenda-bancas" element={<AgendaBancas />} />
        <Route path="/avaliacao-banca" element={<AvaliacaoBanca />} />
        <Route path="/salas" element={<Salas />} />
        <Route path="/periodos" element={<Periodos />} />
        <Route path="/professores" element={<Professores />} />
        <Route path="*" element={<Navigate to="/painel-aluno" replace />} />
      </Route>
    </Routes>
  );
};
