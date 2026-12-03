import type { PerfilUsuario } from '../models/Usuario';

export const ROTAS = {
  login: '/login',
  painelAluno: '/painel-aluno',
  painel: '/painel',
  meuTcc: '/meu-tcc',
  envioPdf: '/envio-pdf',
  solicitarBanca: '/solicitar-banca',
  aprovacaoPdf: '/aprovacao-pdf',
  avaliacaoBanca: '/avaliacao-banca',
  agendaBancas: '/agenda-bancas',
  salas: '/salas',
  periodos: '/periodos',
  professores: '/professores',
  disponibilidade: '/disponibilidade',
  notificacoes: '/notificacoes',
  ataBanca: '/atas/:bancaId',
} as const;

export const PERFIS_DA_ROTA: Record<string, PerfilUsuario[]> = {
  [ROTAS.painelAluno]: ['ALUNO'],
  [ROTAS.painel]: ['PROFESSOR', 'COORDENADOR'],
  [ROTAS.meuTcc]: ['ALUNO'],
  [ROTAS.envioPdf]: ['ALUNO'],
  [ROTAS.solicitarBanca]: ['ALUNO'],
  [ROTAS.aprovacaoPdf]: ['PROFESSOR'],
  [ROTAS.avaliacaoBanca]: ['PROFESSOR'],
  [ROTAS.agendaBancas]: ['PROFESSOR', 'COORDENADOR'],
  [ROTAS.salas]: ['COORDENADOR'],
  [ROTAS.periodos]: ['COORDENADOR'],
  [ROTAS.professores]: ['COORDENADOR'],
  [ROTAS.disponibilidade]: ['PROFESSOR'],
  [ROTAS.notificacoes]: ['ALUNO', 'PROFESSOR', 'COORDENADOR'],
  [ROTAS.ataBanca]: ['PROFESSOR', 'COORDENADOR'],
};

export const ROTA_INICIAL: Record<PerfilUsuario, string> = {
  ALUNO: ROTAS.painelAluno,
  PROFESSOR: ROTAS.painel,
  COORDENADOR: ROTAS.painel,
};

export function podeAcessar(perfil: PerfilUsuario, rota: string): boolean {
  const perfis = PERFIS_DA_ROTA[rota];
  return perfis !== undefined && perfis.includes(perfil);
}
