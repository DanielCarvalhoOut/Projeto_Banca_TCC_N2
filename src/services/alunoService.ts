import { BaseService } from './BaseService';
import type { Aluno, NovoAluno } from '../models/Aluno';

class AlunoService extends BaseService<Aluno, NovoAluno> {
  constructor() {
    super('alunos');
  }

  buscarPorUsuarioId(usuarioId: number): Promise<Aluno | null> {
    return this.buscarPrimeiro({ usuarioId });
  }
}

export const alunoService = new AlunoService();
