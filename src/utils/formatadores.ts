import type { BadgeVariant } from '../components/Badge';
import type { StatusArquivoTcc, TipoArquivoTcc } from '../models/ArquivoTcc';
import type { ResultadoBanca, StatusBanca } from '../models/Banca';
import type { TipoNotificacao } from '../models/Notificacao';
import type { TitulacaoProfessor } from '../models/Professor';
import type { StatusTcc } from '../models/Tcc';

export function formatarTamanho(bytes: number): string {
  return `${(bytes / (1024 * 1024)).toFixed(1).replace('.', ',')} MB`;
}

export function formatarDataHora(iso: string): string {
  return new Date(iso).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' });
}

export function formatarData(iso: string): string {
  const [ano, mes, dia] = iso.slice(0, 10).split('-');
  return `${dia}/${mes}/${ano}`;
}

export const rotuloTipoArquivo: Record<TipoArquivoTcc, string> = {
  PRE_BANCA: 'Pré-banca',
  VERSAO_CORRIGIDA: 'Versão corrigida',
  VERSAO_FINAL: 'Versão final',
};

export const rotuloStatusArquivo: Record<StatusArquivoTcc, string> = {
  PENDENTE: 'Pendente',
  APROVADO_ORIENTADOR: 'Aprovado pelo orientador',
  REJEITADO: 'Rejeitado',
  PUBLICADO: 'Publicado',
};

export const rotuloStatusBanca: Record<StatusBanca, string> = {
  SOLICITADA: 'Solicitada',
  REAGENDADA: 'Reagendada',
  CONFIRMADA: 'Confirmada',
  REALIZADA: 'Realizada',
  CANCELADA: 'Cancelada',
};

export const rotuloResultado: Record<ResultadoBanca, string> = {
  APROVADO: 'Aprovado',
  APROVADO_COM_RESSALVAS: 'Aprovado com ressalvas',
  REPROVADO: 'Reprovado',
};

export const rotuloStatusTcc: Record<StatusTcc, string> = {
  EM_ANDAMENTO: 'Em andamento',
  APTO_BANCA: 'Apto para banca',
  AGENDADO: 'Banca agendada',
  APROVADO: 'Aprovado',
  APROVADO_COM_RESSALVAS: 'Aprovado com ressalvas',
  REPROVADO: 'Reprovado',
  CONCLUIDO: 'Concluído',
};

export const varianteStatusArquivo: Record<StatusArquivoTcc, BadgeVariant> = {
  PENDENTE: 'warning',
  APROVADO_ORIENTADOR: 'aprovado',
  REJEITADO: 'rejeitado',
  PUBLICADO: 'info',
};

export const varianteStatusBanca: Record<StatusBanca, BadgeVariant> = {
  SOLICITADA: 'solicitada',
  REAGENDADA: 'warning',
  CONFIRMADA: 'confirmada',
  REALIZADA: 'realizada',
  CANCELADA: 'cancelada',
};

export const varianteResultado: Record<ResultadoBanca, BadgeVariant> = {
  APROVADO: 'aprovado',
  APROVADO_COM_RESSALVAS: 'warning',
  REPROVADO: 'rejeitado',
};

export const varianteStatusTcc: Record<StatusTcc, BadgeVariant> = {
  EM_ANDAMENTO: 'warning',
  APTO_BANCA: 'apto-banca',
  AGENDADO: 'confirmada',
  APROVADO: 'aprovado',
  APROVADO_COM_RESSALVAS: 'aprovado',
  REPROVADO: 'rejeitado',
  CONCLUIDO: 'realizada',
};

export const rotuloTitulacao: Record<TitulacaoProfessor, string> = {
  ESPECIALISTA: 'Especialização',
  MESTRE: 'Mestrado',
  DOUTOR: 'Doutorado',
};

export function rotuloDiaSemana(iso: string): string {
  return new Date(`${iso.slice(0, 10)}T00:00:00`).toLocaleDateString('pt-BR', {
    weekday: 'short',
    day: '2-digit',
    month: '2-digit',
  });
}

export function formatarDuracao(inicioIso: string, fimIso: string): string {
  const minutos = Math.round((new Date(fimIso).getTime() - new Date(inicioIso).getTime()) / 60000);
  const horas = Math.floor(minutos / 60);
  const resto = minutos % 60;
  if (horas === 0) return `${resto} min`;
  return resto === 0 ? `${horas} h` : `${horas} h ${resto} min`;
}

export const rotuloTipoNotificacao: Record<TipoNotificacao, string> = {
  CONVITE: 'Convite',
  AGENDAMENTO: 'Agendamento',
  LEMBRETE: 'Lembrete',
  ENVIO_ARQUIVO: 'Envio de PDF',
  RESULTADO: 'Resultado',
};

export function formatarQuando(iso: string, agora = Date.now()): string {
  const minutos = Math.floor((agora - new Date(iso).getTime()) / 60000);
  if (minutos < 1) return 'agora';
  if (minutos < 60) return `há ${minutos} min`;
  const horas = Math.floor(minutos / 60);
  if (horas < 24) return `há ${horas} h`;
  const dias = Math.floor(horas / 24);
  if (dias === 1) return 'ontem';
  if (dias < 7) return `há ${dias} dias`;
  return formatarData(iso);
}
