import { BaseService } from './BaseService';
import type { Curso, NovoCurso } from '../models/Curso';

class CursoService extends BaseService<Curso, NovoCurso> {
  constructor() {
    super('cursos');
  }
}

export const cursoService = new CursoService();
