import { useEffect, useRef, type PointerEvent, type ReactNode } from 'react';

interface CartaoEspelhadoProps {
  children: ReactNode;
  className?: string;
  inclinacaoMaxima?: number;
}

const PROPRIEDADES = ['--mx', '--my', '--rx', '--ry'];

function permiteMovimento(): boolean {
  return window.matchMedia('(pointer: fine) and (prefers-reduced-motion: no-preference)').matches;
}

export default function CartaoEspelhado({ children, className = '', inclinacaoMaxima = 6 }: CartaoEspelhadoProps) {
  const cartaoRef = useRef<HTMLDivElement>(null);
  const quadroRef = useRef(0);

  useEffect(() => () => cancelAnimationFrame(quadroRef.current), []);

  const mover = (e: PointerEvent<HTMLDivElement>) => {
    const cartao = cartaoRef.current;
    if (!cartao || e.pointerType !== 'mouse' || !permiteMovimento()) return;
    const area = cartao.getBoundingClientRect();
    const x = (e.clientX - area.left) / area.width;
    const y = (e.clientY - area.top) / area.height;

    cancelAnimationFrame(quadroRef.current);
    quadroRef.current = requestAnimationFrame(() => {
      cartao.classList.add('cartao-espelhado-ativo');
      cartao.style.setProperty('--mx', `${(x * 100).toFixed(1)}%`);
      cartao.style.setProperty('--my', `${(y * 100).toFixed(1)}%`);
      cartao.style.setProperty('--ry', `${((x - 0.5) * 2 * inclinacaoMaxima).toFixed(2)}deg`);
      cartao.style.setProperty('--rx', `${((0.5 - y) * 2 * inclinacaoMaxima).toFixed(2)}deg`);
    });
  };

  const sair = () => {
    const cartao = cartaoRef.current;
    cancelAnimationFrame(quadroRef.current);
    if (!cartao) return;
    cartao.classList.remove('cartao-espelhado-ativo');
    PROPRIEDADES.forEach((p) => cartao.style.removeProperty(p));
  };

  return (
    <div ref={cartaoRef} className={`cartao-espelhado ${className}`} onPointerMove={mover} onPointerLeave={sair}>
      <span className="cartao-espelhado-brilho" aria-hidden="true" />
      <span className="cartao-espelhado-reflexo" aria-hidden="true" />
      <div className="cartao-espelhado-conteudo">{children}</div>
    </div>
  );
}
