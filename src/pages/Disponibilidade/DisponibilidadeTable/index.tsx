import BotaoIcone from '../../../components/BotaoIcone';
import Carregando from '../../../components/Carregando';
import Table, { type Column } from '../../../components/Table';
import type { DisponibilidadeProfessor } from '../../../models/DisponibilidadeProfessor';
import { formatarDuracao, rotuloDiaSemana } from '../../../utils/formatadores';

export interface LinhaDisponibilidade extends DisponibilidadeProfessor {
  bancasNoHorario: number;
  passado: boolean;
}

interface DisponibilidadeTableProps {
  linhas: LinhaDisponibilidade[];
  carregando: boolean;
  idEmEdicao?: number;
  aoEditar: (disponibilidade: DisponibilidadeProfessor) => void;
  aoExcluir: (disponibilidade: DisponibilidadeProfessor) => void;
}

const colunas: Column<LinhaDisponibilidade>[] = [
  {
    header: 'Dia',
    render: (d) => (
      <span className="d-flex flex-column">
        <span className="fw-semibold text-capitalize">{rotuloDiaSemana(d.inicio)}</span>
        {d.passado && <span className="text-secondary small">Já passou</span>}
      </span>
    ),
  },
  {
    header: 'Horário',
    render: (d) => (
      <span className="mono">
        {d.inicio.slice(11, 16)} – {d.fim.slice(11, 16)}
      </span>
    ),
  },
  { header: 'Duração', render: (d) => formatarDuracao(d.inicio, d.fim) },
  {
    header: 'Bancas',
    render: (d) => (
      <span className={`indicador ${d.bancasNoHorario > 0 ? 'indicador-sim' : 'indicador-nao'}`}>
        {d.bancasNoHorario > 0 ? `${d.bancasNoHorario} marcada(s)` : 'Livre'}
      </span>
    ),
  },
];

export default function DisponibilidadeTable({
  linhas,
  carregando,
  idEmEdicao,
  aoEditar,
  aoExcluir,
}: DisponibilidadeTableProps) {
  return (
    <section className="card crud-lista" aria-label="Horários disponíveis">
      <div className="crud-lista-topo">
        <h2>Meus horários</h2>
        <span className="text-secondary small">{linhas.length} intervalo(s)</span>
      </div>
      {carregando ? (
        <Carregando />
      ) : (
        <Table
          columns={colunas}
          data={linhas}
          mensagemVazia="Nenhum horário cadastrado. Os alunos só conseguem marcar banca nos horários informados aqui."
          rowClassName={(d) => (d.id === idEmEdicao ? 'linha-em-edicao' : '')}
          renderActions={(d) => {
            const descricao = `${rotuloDiaSemana(d.inicio)}, ${d.inicio.slice(11, 16)} às ${d.fim.slice(11, 16)}`;
            return (
              <span className="acoes-linha">
                <BotaoIcone icone="pencil" rotulo={`Editar ${descricao}`} variante="editar" onClick={() => aoEditar(d)} />
                <BotaoIcone icone="trash" rotulo={`Excluir ${descricao}`} variante="excluir" onClick={() => aoExcluir(d)} />
              </span>
            );
          }}
        />
      )}
    </section>
  );
}
