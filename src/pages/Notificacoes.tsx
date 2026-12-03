import { useState } from 'react';
import Alert from '../components/Alert';
import Button from '../components/Button';
import Card from '../components/Card';
import Carregando from '../components/Carregando';
import GrupoBotoes from '../components/GrupoBotoes';
import ItemNotificacao from '../components/ItemNotificacao';
import PageHeader from '../components/PageHeader';
import { useNotificacoes } from '../context/NotificacoesContext';
import type { TipoNotificacao } from '../models/Notificacao';
import { rotuloTipoNotificacao } from '../utils/formatadores';

type Filtro = 'TODAS' | 'NAO_LIDAS';
type FiltroTipo = TipoNotificacao | 'TODOS';

export default function Notificacoes() {
  const { notificacoes, naoLidas, carregando, erro, marcarComoLida, marcarTodasComoLidas } = useNotificacoes();
  const [filtro, setFiltro] = useState<Filtro>('TODAS');
  const [tipo, setTipo] = useState<FiltroTipo>('TODOS');

  const tiposPresentes = Array.from(new Set(notificacoes.map((n) => n.tipo)));
  const visiveis = notificacoes.filter(
    (n) => (filtro === 'TODAS' || !n.lida) && (tipo === 'TODOS' || n.tipo === tipo)
  );

  return (
    <div>
      <PageHeader
        eyebrow="Avisos"
        title="Notificações"
        subtitle="Convites, agendamentos, envios de PDF e resultados das bancas."
        actions={
          <Button variant="outline-secondary" onClick={marcarTodasComoLidas} disabled={naoLidas === 0}>
            Marcar todas como lidas
          </Button>
        }
      />

      {erro && <Alert variant="danger">Não foi possível carregar as notificações. Verifique se a API está rodando.</Alert>}

      <Card semCorpo className="cartao-notificacoes">
        <div className="cartao-notificacoes-filtros">
          <div className="filtro-leitura">
            <GrupoBotoes
              rotulo="Filtrar por leitura"
              opcoes={[
                { valor: 'TODAS', rotulo: `Todas (${notificacoes.length})` },
                { valor: 'NAO_LIDAS', rotulo: `Não lidas (${naoLidas})` },
              ]}
              valor={filtro}
              aoMudar={setFiltro}
            />
          </div>
          {tiposPresentes.length > 1 && (
            <div className="d-flex flex-wrap gap-2" role="group" aria-label="Filtrar por tipo">
              {(['TODOS', ...tiposPresentes] as FiltroTipo[]).map((t) => (
                <Button
                  key={t}
                  size="sm"
                  variant={tipo === t ? 'primary' : 'outline-secondary'}
                  aria-pressed={tipo === t}
                  onClick={() => setTipo(t)}
                >
                  {t === 'TODOS' ? 'Todos os tipos' : rotuloTipoNotificacao[t]}
                </Button>
              ))}
            </div>
          )}
        </div>

        {carregando ? (
          <Carregando />
        ) : visiveis.length === 0 ? (
          <p className="painel-notificacoes-vazio">
            {filtro === 'NAO_LIDAS' ? 'Nenhuma notificação não lida.' : 'Nenhuma notificação por enquanto.'}
          </p>
        ) : (
          <ul className="lista-notificacoes lista-notificacoes-pagina">
            {visiveis.map((n) => (
              <ItemNotificacao key={n.id} notificacao={n} aoMarcarComoLida={marcarComoLida} />
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
