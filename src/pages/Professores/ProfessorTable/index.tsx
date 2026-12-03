import BotaoIcone from '../../../components/BotaoIcone';
import Table, { type Column } from '../../../components/Table';
import type { Professor } from '../../../models/Professor';
import { rotuloTitulacao } from '../../../utils/formatadores';

export interface LinhaProfessor extends Professor {
  nome: string;
  email: string;
  orientacoes: number;
}

interface ProfessorTableProps {
  professores: LinhaProfessor[];
  total: number;
  busca: string;
  carregando: boolean;
  idEmEdicao?: number;
  aoEditar: (professor: LinhaProfessor) => void;
  aoExcluir: (professor: LinhaProfessor) => void;
}

const colunas: Column<LinhaProfessor>[] = [
  {
    header: 'Professor',
    render: (p) => (
      <span className="d-flex flex-column">
        <span className="fw-semibold">{p.nome}</span>
        <span className="small text-secondary">{p.email}</span>
      </span>
    ),
  },
  {
    header: 'Titulação e área',
    render: (p) => (
      <span className="d-flex flex-column">
        <span>{rotuloTitulacao[p.titulacao]}</span>
        <span className="small text-secondary">{p.areaAtuacao}</span>
      </span>
    ),
  },
  {
    header: 'Vínculo',
    render: (p) => (
      <span className={`indicador ${p.externo ? 'indicador-nao' : 'indicador-sim'} text-nowrap`}>
        {p.externo ? `Externo · ${p.instituicaoOrigem}` : 'Interno'}
      </span>
    ),
  },
  { header: 'Orientações', render: (p) => p.orientacoes },
];

export default function ProfessorTable({
  professores,
  total,
  busca,
  carregando,
  idEmEdicao,
  aoEditar,
  aoExcluir,
}: ProfessorTableProps) {
  return (
    <section className="card crud-lista" aria-label="Professores cadastrados">
      <div className="crud-lista-topo">
        <h2>Professores cadastrados</h2>
        <span className="text-secondary small">
          {professores.length === total ? `${total} professor(es)` : `${professores.length} de ${total} professor(es)`}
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
          data={professores}
          mensagemVazia={busca ? `Nenhum professor encontrado para "${busca}".` : 'Nenhum professor cadastrado.'}
          rowClassName={(p) => (p.id === idEmEdicao ? 'linha-em-edicao' : '')}
          renderActions={(p) => (
            <span className="acoes-linha">
              <BotaoIcone icone="pencil" rotulo={`Editar ${p.nome}`} variante="editar" onClick={() => aoEditar(p)} />
              <BotaoIcone icone="trash" rotulo={`Excluir ${p.nome}`} variante="excluir" onClick={() => aoExcluir(p)} />
            </span>
          )}
        />
      )}
    </section>
  );
}
