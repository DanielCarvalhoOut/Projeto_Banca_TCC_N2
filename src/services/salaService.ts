import { BaseService } from './BaseService';
import type { NovaSala, Sala } from '../models/Sala';

class SalaService extends BaseService<Sala, NovaSala> {
  constructor() {
    super('salas');
  }
}

export const salaService = new SalaService();
