const BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3001';

const TENTATIVAS = 5;
const ESPERA_ENTRE_TENTATIVAS_MS = 400;

const esperar = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function buscarComRepeticao(url: string, options: RequestInit): Promise<Response> {
  for (let tentativa = 1; ; tentativa++) {
    try {
      return await fetch(url, options);
    } catch (erro) {
      if (tentativa >= TENTATIVAS) throw erro;
      await esperar(ESPERA_ENTRE_TENTATIVAS_MS * tentativa);
    }
  }
}

export async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const resp = await buscarComRepeticao(`${BASE_URL}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  if (!resp.ok) throw new Error(`Erro ${resp.status} em ${path}`);
  return resp.json() as Promise<T>;
}

export type Filtro = Record<string, string | number | boolean>;

export function montarQuery(filtro?: Filtro): string {
  if (!filtro) return '';
  const params = new URLSearchParams();
  Object.entries(filtro).forEach(([chave, valor]) => params.append(chave, String(valor)));
  const query = params.toString();
  return query ? `?${query}` : '';
}
