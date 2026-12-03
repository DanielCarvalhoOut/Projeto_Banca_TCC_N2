import { montarQuery, request, type Filtro } from './api';

export abstract class BaseService<T extends { id: number }, N = Omit<T, 'id'>> {
  protected constructor(protected readonly recurso: string) {}

  listar(filtro?: Filtro): Promise<T[]> {
    return request<T[]>(`/${this.recurso}${montarQuery(filtro)}`);
  }

  buscarPorId(id: number): Promise<T> {
    return request<T>(`/${this.recurso}/${id}`);
  }

  async buscarPrimeiro(filtro: Filtro): Promise<T | null> {
    const encontrados = await this.listar(filtro);
    return encontrados[0] ?? null;
  }

  criar(dados: N): Promise<T> {
    return this.inserir(dados);
  }

  atualizar(id: number, dados: Partial<T>): Promise<T> {
    return request<T>(`/${this.recurso}/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(dados),
    });
  }

  substituir(id: number, dados: T): Promise<T> {
    return request<T>(`/${this.recurso}/${id}`, { method: 'PUT', body: JSON.stringify(dados) });
  }

  async excluir(id: number): Promise<void> {
    await request<unknown>(`/${this.recurso}/${id}`, { method: 'DELETE' });
  }

  protected inserir(corpo: N | Omit<T, 'id'>): Promise<T> {
    return request<T>(`/${this.recurso}`, {
      method: 'POST',
      body: JSON.stringify(corpo),
    });
  }
}
