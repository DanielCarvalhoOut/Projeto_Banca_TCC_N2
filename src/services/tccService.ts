import { BaseService } from './BaseService';
import type { NovoTcc, StatusTcc, Tcc } from '../models/Tcc';

class TccService extends BaseService<Tcc, NovoTcc> {
  constructor() {
    super('tccs');
  }

  override criar(dados: NovoTcc): Promise<Tcc> {
    return this.inserir({ ...dados, status: 'EM_ANDAMENTO', criadoEm: new Date().toISOString() });
  }

  buscarPorAlunoId(alunoId: number): Promise<Tcc[]> {
    return this.listar({ alunoId });
  }

  listarPorOrientadorId(orientadorId: number): Promise<Tcc[]> {
    return this.listar({ orientadorId });
  }

  listarPorCoorientadorId(coorientadorId: number): Promise<Tcc[]> {
    return this.listar({ coorientadorId });
  }

  listarPorPeriodoId(periodoId: number): Promise<Tcc[]> {
    return this.listar({ periodoId });
  }

  atualizarStatus(id: number, status: StatusTcc): Promise<Tcc> {
    return this.atualizar(id, { status });
  }
}

export const tccService = new TccService();
