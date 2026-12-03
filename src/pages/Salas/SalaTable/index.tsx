import BotaoIcone from '../../../components/BotaoIcone';
import Table, { type Column } from '../../../components/Table';
import type { Sala } from '../../../models/Sala';

interface SalaTableProps {
  salas: Sala[];
  total: number;
  busca: string;
  carregando: boolean;
  idEmEdicao?: number;
  aoEditar: (sala: Sala) => void;
  aoExcluir: (sala: Sala) => void;
}

const colunas: Column<Sala>[] = [
  { header: 'Nome', render: (s) => <span className="fw-semibold">{s.nome}</span> },
  { header: 'Bloco', accessor: 'bloco' },
  { header: 'Capacidade', render: (s) => `${s.capacidade} pessoas` },
  {
    header: 'Projetor',
    render: (s) => (
      <span className={`indicador ${s.possuiProjetor ? 'indicador-sim' : 'indicador-nao'}`}>
        {s.possuiProjetor ? 'Sim' : 'Não'}
      </span>
    ),
  },
];

export default function SalaTable({ salas, total, busca, carregando, idEmEdicao, aoEditar, aoExcluir }: SalaTableProps) {
  return (
    <section className="card crud-lista" aria-label="Salas cadastradas">
      <div className="crud-lista-topo">
        <h2>Salas cadastradas</h2>
        <span className="text-secondary small">
          {salas.length === total ? `${total} sala(s)` : `${salas.length} de ${total} sala(s)`}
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
          data={salas}
          mensagemVazia={busca ? `Nenhuma sala encontrada para "${busca}".` : 'Nenhuma sala cadastrada.'}
          rowClassName={(s) => (s.id === idEmEdicao ? 'linha-em-edicao' : '')}
          renderActions={(s) => (
            <span className="acoes-linha">
              <BotaoIcone icone="pencil" rotulo={`Editar ${s.nome}`} variante="editar" onClick={() => aoEditar(s)} />
              <BotaoIcone icone="trash" rotulo={`Excluir ${s.nome}`} variante="excluir" onClick={() => aoExcluir(s)} />
            </span>
          )}
        />
      )}
    </section>
  );
}
