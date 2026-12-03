import { BaseService } from './BaseService';
import type { NovoProfessor, Professor } from '../models/Professor';

class ProfessorService extends BaseService<Professor, NovoProfessor> {
  constructor() {
    super('professores');
  }

  buscarPorUsuarioId(usuarioId: number): Promise<Professor | null> {
    return this.buscarPrimeiro({ usuarioId });
  }
}

export const professorService = new ProfessorService();
