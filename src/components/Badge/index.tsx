import type { ReactNode } from 'react';

export type BadgeVariant =
  | 'primary'
  | 'secondary'
  | 'success'
  | 'danger'
  | 'warning'
  | 'info'
  | 'light'
  | 'dark'
  | 'apto-banca'
  | 'solicitada'
  | 'confirmada'
  | 'realizada'
  | 'cancelada'
  | 'rejeitado'
  | 'aprovado';

interface BadgeProps {
  children: ReactNode;
  variant?: BadgeVariant;
  className?: string;
}

const classesDeStatus: Partial<Record<BadgeVariant, string>> = {
  'apto-banca': 'badge-solicitada',
  solicitada: 'badge-solicitada',
  confirmada: 'badge-confirmada',
  realizada: 'badge-realizada',
  aprovado: 'badge-realizada',
  cancelada: 'badge-cancelada',
  rejeitado: 'badge-rejeitado',
};

export default function Badge({ children, variant = 'secondary', className = '' }: BadgeProps) {
  const classeStatus = classesDeStatus[variant];
  if (classeStatus) {
    return <span className={`badge-status ${classeStatus} ${className}`}>{children}</span>;
  }
  return <span className={`badge text-bg-${variant} ${className}`}>{children}</span>;
}
