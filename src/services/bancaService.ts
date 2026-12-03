import { BaseService } from './BaseService';
import type { Banca, NovaBanca } from '../models/Banca';

class BancaService extends BaseService<Banca, NovaBanca> {
  constructor() {
    super('bancas');
  }

  listarPorTccId(tccId: number): Promise<Banca[]> {
    return this.listar({ tccId });
  }

  listarPorSalaId(salaId: number): Promise<Banca[]> {
    return this.listar({ salaId });
  }
}

export const bancaService = new BancaService();
