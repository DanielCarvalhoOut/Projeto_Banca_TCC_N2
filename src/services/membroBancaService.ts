import { BaseService } from './BaseService';
import type { MembroBanca, NovoMembroBanca } from '../models/MembroBanca';

class MembroBancaService extends BaseService<MembroBanca, NovoMembroBanca> {
  constructor() {
    super('membrosBanca');
  }

  listarPorBancaId(bancaId: number): Promise<MembroBanca[]> {
    return this.listar({ bancaId });
  }

  listarPorProfessorId(professorId: number): Promise<MembroBanca[]> {
    return this.listar({ professorId });
  }
}

export const membroBancaService = new MembroBancaService();
