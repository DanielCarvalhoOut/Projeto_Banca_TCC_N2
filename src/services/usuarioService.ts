import { BaseService } from './BaseService';
import type { NovoUsuario, Usuario } from '../models/Usuario';

class UsuarioService extends BaseService<Usuario, NovoUsuario> {
  constructor() {
    super('usuarios');
  }

  buscarPorEmail(email: string): Promise<Usuario[]> {
    return this.listar({ email });
  }

  autenticar(email: string, senha: string): Promise<Usuario | null> {
    return this.buscarPrimeiro({ email, senha, ativo: true });
  }
}

export const usuarioService = new UsuarioService();
