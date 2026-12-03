import { BaseService } from './BaseService';
import type { ArquivoTcc, NovoArquivoTcc, StatusArquivoTcc } from '../models/ArquivoTcc';

class ArquivoService extends BaseService<ArquivoTcc, NovoArquivoTcc> {
  constructor() {
    super('arquivos');
  }

  listarPorTccId(tccId: number): Promise<ArquivoTcc[]> {
    return this.listar({ tccId, _sort: 'versao', _order: 'desc' });
  }

  atualizarStatus(id: number, status: StatusArquivoTcc, observacao?: string): Promise<ArquivoTcc> {
    return this.atualizar(id, { status, observacao });
  }
}

export const arquivoService = new ArquivoService();
