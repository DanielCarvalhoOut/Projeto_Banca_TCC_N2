import { BaseService } from './BaseService';
import type { NovaNotificacao, Notificacao } from '../models/Notificacao';

class NotificacaoService extends BaseService<Notificacao, NovaNotificacao> {
  constructor() {
    super('notificacoes');
  }

  listarPorUsuarioId(usuarioId: number): Promise<Notificacao[]> {
    return this.listar({ usuarioId, _sort: 'enviadaEm', _order: 'desc' });
  }

  marcarComoLida(id: number): Promise<Notificacao> {
    return this.atualizar(id, { lida: true });
  }
}

export const notificacaoService = new NotificacaoService();
