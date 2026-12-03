import type { Notificacao, TipoNotificacao } from '../../models/Notificacao';
import { formatarDataHora, formatarQuando, rotuloTipoNotificacao } from '../../utils/formatadores';
import Icon, { type IconName } from '../Icon';

const iconePorTipo: Record<TipoNotificacao, IconName> = {
  CONVITE: 'people',
  AGENDAMENTO: 'calendar-week',
  LEMBRETE: 'clock',
  ENVIO_ARQUIVO: 'file-earmark-pdf',
  RESULTADO: 'clipboard-check',
};

interface ItemNotificacaoProps {
  notificacao: Notificacao;
  aoMarcarComoLida?: (id: number) => void;
}

export default function ItemNotificacao({ notificacao, aoMarcarComoLida }: ItemNotificacaoProps) {
  const { id, tipo, mensagem, lida, enviadaEm } = notificacao;
  return (
    <li className={`item-notificacao ${lida ? '' : 'nao-lida'}`}>
      <span className={`notificacao-icone tipo-${tipo.toLowerCase()}`}>
        <Icon name={iconePorTipo[tipo]} />
      </span>
      <span className="item-notificacao-corpo">
        <span className="item-notificacao-topo">
          <span className="item-notificacao-tipo">{rotuloTipoNotificacao[tipo]}</span>
          <time dateTime={enviadaEm} title={formatarDataHora(enviadaEm)}>
            {formatarQuando(enviadaEm)}
          </time>
        </span>
        <span className="item-notificacao-texto">{mensagem}</span>
        {!lida && aoMarcarComoLida && (
          <button type="button" className="item-notificacao-acao" onClick={() => aoMarcarComoLida(id)}>
            Marcar como lida
          </button>
        )}
      </span>
      {!lida && <span className="visually-hidden">Não lida</span>}
    </li>
  );
}
