import { Link } from 'react-router-dom';
import Button from '../../../components/Button';
import Icon, { type IconName } from '../../../components/Icon';
import type { PapelMembroBanca } from '../../../models/MembroBanca';
import { formatarDataHora } from '../../../utils/formatadores';

export interface Acao {
  id: string;
  icone: IconName;
  titulo: string;
  descricao: string;
  rota: string;
  rotuloBotao: string;
  urgente?: boolean;
}

export interface ConvitePendente {
  membroId: number;
  papel: PapelMembroBanca;
  alunoNome: string;
  titulo: string;
  dataHoraInicio: string;
}

interface ListaAcoesProps {
  acoes: Acao[];
  convites: ConvitePendente[];
  respondendo: number | null;
  aoResponder: (convite: ConvitePendente, aceitar: boolean) => void;
}

const rotuloPapel: Record<PapelMembroBanca, string> = {
  PRESIDENTE: 'presidente',
  AVALIADOR: 'avaliador(a)',
  SUPLENTE: 'suplente',
};

export default function ListaAcoes({ acoes, convites, respondendo, aoResponder }: ListaAcoesProps) {
  if (acoes.length === 0 && convites.length === 0) {
    return (
      <div className="painel-vazio">
        <Icon name="check-circle" tamanho="1.8em" />
        <strong>Nada pendente por aqui.</strong>
        <span className="text-secondary small">Quando surgir algo para você fazer, aparece nesta lista.</span>
      </div>
    );
  }

  return (
    <ul className="lista-acoes">
      {convites.map((c) => (
        <li key={`convite-${c.membroId}`} className="acao-item urgente">
          <span className="acao-icone">
            <Icon name="people" />
          </span>
          <span className="acao-corpo">
            <strong>Convite para banca como {rotuloPapel[c.papel]}</strong>
            <span className="text-secondary small">
              {c.alunoNome} · “{c.titulo}” · {formatarDataHora(c.dataHoraInicio)}
            </span>
          </span>
          <span className="acao-botoes">
            <Button size="sm" variant="primary" disabled={respondendo !== null} onClick={() => aoResponder(c, true)}>
              {respondendo === c.membroId ? 'Salvando…' : 'Aceitar'}
            </Button>
            <Button
              size="sm"
              variant="outline-danger"
              disabled={respondendo !== null}
              onClick={() => aoResponder(c, false)}
            >
              Recusar
            </Button>
          </span>
        </li>
      ))}
      {acoes.map((a) => (
        <li key={a.id} className={`acao-item ${a.urgente ? 'urgente' : ''}`}>
          <span className="acao-icone">
            <Icon name={a.icone} />
          </span>
          <span className="acao-corpo">
            <strong>{a.titulo}</strong>
            <span className="text-secondary small">{a.descricao}</span>
          </span>
          <span className="acao-botoes">
            <Link to={a.rota} className="btn btn-sm btn-outline-primary">
              {a.rotuloBotao}
              <Icon name="arrow-right" className="ms-1" />
            </Link>
          </span>
        </li>
      ))}
    </ul>
  );
}
