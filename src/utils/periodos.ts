import type { BadgeVariant } from '../components/Badge';
import type { PeriodoLetivo } from '../models/PeriodoLetivo';

export type SituacaoPeriodo = 'VIGENTE' | 'PLANEJADO' | 'ENCERRADO';

export const rotuloSituacaoPeriodo: Record<SituacaoPeriodo, string> = {
  VIGENTE: 'Vigente',
  PLANEJADO: 'Planejado',
  ENCERRADO: 'Encerrado',
};

export const varianteSituacaoPeriodo: Record<SituacaoPeriodo, BadgeVariant> = {
  VIGENTE: 'aprovado',
  PLANEJADO: 'solicitada',
  ENCERRADO: 'secondary',
};

export function hojeIso(): string {
  const d = new Date();
  const mes = String(d.getMonth() + 1).padStart(2, '0');
  const dia = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${mes}-${dia}`;
}

export function encontrarVigente(periodos: PeriodoLetivo[], hoje = hojeIso()): PeriodoLetivo | null {
  const abertos = periodos
    .filter((p) => p.prazoEnvioVersaoFinal >= hoje)
    .sort((a, b) => a.prazoEnvioVersaoFinal.localeCompare(b.prazoEnvioVersaoFinal));
  return abertos[0] ?? null;
}

export function situacaoDoPeriodo(periodo: PeriodoLetivo, vigente: PeriodoLetivo | null, hoje = hojeIso()): SituacaoPeriodo {
  if (periodo.prazoEnvioVersaoFinal < hoje) return 'ENCERRADO';
  return periodo.id === vigente?.id ? 'VIGENTE' : 'PLANEJADO';
}

export function diasEntre(inicioIso: string, fimIso: string): number {
  const umDia = 24 * 60 * 60 * 1000;
  return Math.round((Date.parse(fimIso) - Date.parse(inicioIso)) / umDia);
}
