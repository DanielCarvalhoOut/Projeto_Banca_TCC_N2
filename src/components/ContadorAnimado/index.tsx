import { useEffect, useRef, useState } from 'react';

interface ContadorAnimadoProps {
  valor: number;
  duracao?: number;
  digitos?: number;
  className?: string;
}

function suavizar(t: number): number {
  return 1 - Math.pow(1 - t, 4);
}

export default function ContadorAnimado({ valor, duracao = 1500, digitos = 2, className = '' }: ContadorAnimadoProps) {
  const [exibido, setExibido] = useState(0);
  const anteriorRef = useRef(0);

  useEffect(() => {
    const inicio = anteriorRef.current;
    anteriorRef.current = valor;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || inicio === valor) {
      setExibido(valor);
      return;
    }

    let quadro = 0;
    const comeco = performance.now();
    const passo = (agora: number) => {
      const t = Math.min(1, (agora - comeco) / duracao);
      setExibido(Math.round(inicio + (valor - inicio) * suavizar(t)));
      if (t < 1) quadro = requestAnimationFrame(passo);
    };
    quadro = requestAnimationFrame(passo);
    return () => cancelAnimationFrame(quadro);
  }, [valor, duracao]);

  return (
    <span className={className} aria-label={String(valor)}>
      <span aria-hidden="true">{String(exibido).padStart(digitos, '0')}</span>
    </span>
  );
}
