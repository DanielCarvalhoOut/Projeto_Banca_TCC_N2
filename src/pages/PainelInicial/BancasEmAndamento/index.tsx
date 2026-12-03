import Badge from '../../../components/Badge';
import type { Banca } from '../../../models/Banca';
import { rotuloDiaSemana, rotuloStatusBanca, varianteStatusBanca } from '../../../utils/formatadores';

export interface BancaResumo {
  banca: Banca;
  alunoNome: string;
  titulo: string;
  local: string;
}

interface BancasEmAndamentoProps {
  bancas: BancaResumo[];
}

export default function BancasEmAndamento({ bancas }: BancasEmAndamentoProps) {
  if (bancas.length === 0) {
    return <p className="painel-vazio text-secondary small">Nenhuma banca solicitada ou confirmada no momento.</p>;
  }

  return (
    <ul className="lista-bancas-painel">
      {bancas.map(({ banca, alunoNome, titulo, local }) => (
        <li key={banca.id}>
          <span className="lista-bancas-data">
            <span className="text-capitalize">{rotuloDiaSemana(banca.dataHoraInicio)}</span>
            <strong className="mono">{banca.dataHoraInicio.slice(11, 16)}</strong>
          </span>
          <span className="lista-bancas-corpo">
            <strong>{alunoNome}</strong>
            <span className="text-secondary small">{titulo}</span>
            <span className="text-secondary small">{local}</span>
          </span>
          <Badge variant={varianteStatusBanca[banca.status]}>{rotuloStatusBanca[banca.status]}</Badge>
        </li>
      ))}
    </ul>
  );
}
