import { BaseService } from './BaseService';
import type { AtaBanca, NovaAta } from '../models/AtaBanca';

class AtaService extends BaseService<AtaBanca, NovaAta> {
  constructor() {
    super('atas');
  }

  listarPorBancaId(bancaId: number): Promise<AtaBanca[]> {
    return this.listar({ bancaId });
  }
}

export const ataService = new AtaService();
