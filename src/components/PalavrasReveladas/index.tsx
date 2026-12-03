import { useEffect, useState } from 'react';

interface PalavrasReveladasProps {
  frase: string;
  destaques?: string[];
  intervalo?: number;
  className?: string;
}

function reduzirMovimento(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export default function PalavrasReveladas({
  frase,
  destaques = [],
  intervalo = 140,
  className = '',
}: PalavrasReveladasProps) {
  const palavras = frase.split(' ');
  const [acesas, setAcesas] = useState(() => (reduzirMovimento() ? palavras.length : 0));

  useEffect(() => {
    if (acesas >= palavras.length) return;
    const timer = window.setTimeout(() => setAcesas((n) => n + 1), intervalo);
    return () => window.clearTimeout(timer);
  }, [acesas, palavras.length, intervalo]);

  return (
    <span className={className} aria-label={frase}>
      {palavras.map((palavra, i) => {
        const acesa = i < acesas;
        const destaque = acesa && destaques.includes(palavra);
        return (
          <span
            key={i}
            aria-hidden="true"
            className={`palavra ${acesa ? 'palavra-acesa' : ''} ${destaque ? 'palavra-destaque' : ''}`}
          >
            {palavra}{' '}
          </span>
        );
      })}
    </span>
  );
}
