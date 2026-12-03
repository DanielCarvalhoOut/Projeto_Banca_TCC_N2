import type { ReactNode } from 'react';

interface CardProps {
  title?: string;
  children: ReactNode;
  className?: string;
  semCorpo?: boolean;
}

export default function Card({ title, children, className = '', semCorpo = false }: CardProps) {
  return (
    <div className={`card shadow-sm ${className}`}>
      {title && <div className="card-header bg-white fw-bold">{title}</div>}
      {semCorpo ? children : <div className="card-body">{children}</div>}
    </div>
  );
}
