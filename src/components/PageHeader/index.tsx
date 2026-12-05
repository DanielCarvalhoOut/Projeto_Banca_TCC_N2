import { useEffect, type ReactNode } from 'react';

interface PageHeaderProps {
  eyebrow: string;
  title: string;
  tituloAba?: string;
  subtitle?: ReactNode;
  actions?: ReactNode;
}

const TITULO_PADRAO = 'BancaTCC · Agendamento de bancas de TCC';

export default function PageHeader({ eyebrow, title, tituloAba, subtitle, actions }: PageHeaderProps) {
  useEffect(() => {
    document.title = `${tituloAba ?? title} · BancaTCC`;
    return () => {
      document.title = TITULO_PADRAO;
    };
  }, [tituloAba, title]);

  return (
    <header className="page-header">
      <div className="page-header-texto">
        <span className="eyebrow">{eyebrow}</span>
        <h1 className="page-title">{title}</h1>
        {subtitle && <p className="page-subtitle">{subtitle}</p>}
      </div>
      {actions && <div className="page-header-acoes">{actions}</div>}
    </header>
  );
}
