import { BaseService } from './BaseService';
import type {
  DisponibilidadeProfessor,
  NovaDisponibilidade,
} from '../models/DisponibilidadeProfessor';

class DisponibilidadeService extends BaseService<DisponibilidadeProfessor, NovaDisponibilidade> {
  constructor() {
    super('disponibilidades');
  }

  listarPorProfessorId(professorId: number): Promise<DisponibilidadeProfessor[]> {
    return this.listar({ professorId });
  }
}

export const disponibilidadeService = new DisponibilidadeService();
