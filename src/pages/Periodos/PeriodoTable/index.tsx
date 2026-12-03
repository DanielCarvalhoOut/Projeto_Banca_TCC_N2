import Badge from '../../../components/Badge';
import BotaoIcone from '../../../components/BotaoIcone';
import Table, { type Column } from '../../../components/Table';
import type { PeriodoLetivo } from '../../../models/PeriodoLetivo';
import { formatarData } from '../../../utils/formatadores';
import { rotuloSituacaoPeriodo, varianteSituacaoPeriodo, type SituacaoPeriodo } from '../../../utils/periodos';

export interface LinhaPeriodo extends PeriodoLetivo {
  situacao: SituacaoPeriodo;
  quantidadeTccs: number;
}

interface PeriodoTableProps {
  periodos: LinhaPeriodo[];
  total: number;
  busca: string;
  carregando: boolean;
  idEmEdicao?: number;
  aoEditar: (periodo: PeriodoLetivo) => void;
  aoExcluir: (periodo: LinhaPeriodo) => void;
}

const diaMes = (iso: string) => formatarData(iso).slice(0, 5);

const colunas: Column<LinhaPeriodo>[] = [
  {
    header: 'Período',
    render: (p) => (
      <span className="d-flex flex-column text-nowrap">
        <span className="fw-semibold">{p.descricao}</span>
        <span className="small text-secondary">{p.quantidadeTccs} TCC(s)</span>
      </span>
    ),
  },
  { header: 'Pré-banca', render: (p) => <span className="text-nowrap">{formatarData(p.prazoEnvioPreBanca)}</span> },
  {
    header: 'Agenda',
    render: (p) => (
      <span className="text-nowrap">
        {diaMes(p.inicioAgendamento)} – {diaMes(p.fimAgendamento)}
      </span>
    ),
  },
  { header: 'Versão final', render: (p) => <span className="text-nowrap">{formatarData(p.prazoEnvioVersaoFinal)}</span> },
  {
    header: 'Situação',
    render: (p) => <Badge variant={varianteSituacaoPeriodo[p.situacao]}>{rotuloSituacaoPeriodo[p.situacao]}</Badge>,
  },
];

export default function PeriodoTable({
  periodos,
  total,
  busca,
  carregando,
  idEmEdicao,
  aoEditar,
  aoExcluir,
}: PeriodoTableProps) {
  return (
    <section className="card crud-lista" aria-label="Períodos cadastrados">
      <div className="crud-lista-topo">
        <h2>Períodos cadastrados</h2>
        <span className="text-secondary small">
          {periodos.length === total ? `${total} período(s)` : `${periodos.length} de ${total} período(s)`}
        </span>
      </div>
      {carregando ? (
        <div className="d-flex justify-content-center py-5">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Carregando...</span>
          </div>
        </div>
      ) : (
        <Table
          columns={colunas}
          data={periodos}
          mensagemVazia={busca ? `Nenhum período encontrado para "${busca}".` : 'Nenhum período cadastrado.'}
          rowClassName={(p) => (p.id === idEmEdicao ? 'linha-em-edicao' : '')}
          renderActions={(p) => (
            <span className="acoes-linha">
              <BotaoIcone icone="pencil" rotulo={`Editar ${p.descricao}`} variante="editar" onClick={() => aoEditar(p)} />
              <BotaoIcone icone="trash" rotulo={`Excluir ${p.descricao}`} variante="excluir" onClick={() => aoExcluir(p)} />
            </span>
          )}
        />
      )}
    </section>
  );
}
