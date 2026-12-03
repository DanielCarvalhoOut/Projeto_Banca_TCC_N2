import { BaseService } from './BaseService';
import type { Avaliacao, NovaAvaliacao } from '../models/Avaliacao';

class AvaliacaoService extends BaseService<Avaliacao, NovaAvaliacao> {
  constructor() {
    super('avaliacoes');
  }

  listarPorMembroBancaId(membroBancaId: number): Promise<Avaliacao[]> {
    return this.listar({ membroBancaId });
  }
}

export const avaliacaoService = new AvaliacaoService();
