import { BaseService } from './BaseService';
import type { NovoPeriodoLetivo, PeriodoLetivo } from '../models/PeriodoLetivo';

class PeriodoService extends BaseService<PeriodoLetivo, NovoPeriodoLetivo> {
  constructor() {
    super('periodos');
  }
}

export const periodoService = new PeriodoService();
