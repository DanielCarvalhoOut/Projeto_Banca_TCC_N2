import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import type { Notificacao } from '../../models/Notificacao';
import Icon from '../Icon';
import ItemNotificacao from '../ItemNotificacao';

const LIMITE = 6;

export interface PainelNotificacoesProps {
  notificacoes: Notificacao[];
  naoLidas: number;
  erro: boolean;
  marcarComoLida: (id: number) => void;
  marcarTodasComoLidas: () => void;
}

export default function PainelNotificacoes({
  notificacoes,
  naoLidas,
  erro,
  marcarComoLida,
  marcarTodasComoLidas,
}: PainelNotificacoesProps) {
  const [aberto, setAberto] = useState(false);
  const areaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!aberto) return;
    const fecharAoClicarFora = (e: MouseEvent) => {
      if (areaRef.current && !areaRef.current.contains(e.target as Node)) setAberto(false);
    };
    const fecharComEsc = (e: KeyboardEvent) => e.key === 'Escape' && setAberto(false);
    document.addEventListener('mousedown', fecharAoClicarFora);
    document.addEventListener('keydown', fecharComEsc);
    return () => {
      document.removeEventListener('mousedown', fecharAoClicarFora);
      document.removeEventListener('keydown', fecharComEsc);
    };
  }, [aberto]);

  const rotulo = naoLidas > 0 ? `Notificações, ${naoLidas} não lida(s)` : 'Notificações';
  const recentes = notificacoes.slice(0, LIMITE);

  return (
    <div className="position-relative" ref={areaRef}>
      <button
        type="button"
        className={`icon-button sino ${aberto ? 'ativo' : ''}`}
        aria-label={rotulo}
        aria-haspopup="dialog"
        aria-expanded={aberto}
        onClick={() => setAberto((v) => !v)}
      >
        <Icon name="bell" />
        {naoLidas > 0 && (
          <span className="sino-contador" aria-hidden="true">
            {naoLidas > 9 ? '9+' : naoLidas}
          </span>
        )}
      </button>

      {aberto && (
        <div className="painel-notificacoes shadow" role="dialog" aria-label="Notificações">
          <div className="painel-notificacoes-topo">
            <div>
              <strong>Notificações</strong>
              <span className="text-secondary small d-block">
                {naoLidas > 0 ? `${naoLidas} não lida(s)` : 'Tudo lido'}
              </span>
            </div>
            {naoLidas > 0 && (
              <button type="button" className="item-notificacao-acao" onClick={marcarTodasComoLidas}>
                Marcar todas como lidas
              </button>
            )}
          </div>

          {erro ? (
            <p className="painel-notificacoes-vazio">Não foi possível carregar as notificações.</p>
          ) : recentes.length === 0 ? (
            <p className="painel-notificacoes-vazio">
              <Icon name="bell" tamanho="1.6em" />
              Nenhuma notificação por enquanto.
            </p>
          ) : (
            <ul className="lista-notificacoes painel-notificacoes-lista">
              {recentes.map((n) => (
                <ItemNotificacao key={n.id} notificacao={n} aoMarcarComoLida={marcarComoLida} />
              ))}
            </ul>
          )}

          <Link to="/notificacoes" className="painel-notificacoes-rodape" onClick={() => setAberto(false)}>
            Ver todas as notificações
            <Icon name="arrow-right" />
          </Link>
        </div>
      )}
    </div>
  );
}
