import { useEffect, useRef, type CSSProperties } from 'react';

interface Particula {
  x: number;
  y: number;
  tamanho: number;
  profundidade: number;
  destaque: boolean;
  atraso: number;
}

function gerarParticulas(quantidade: number): Particula[] {
  let semente = 7;
  const aleatorio = () => {
    semente = (semente * 16807) % 2147483647;
    return (semente - 1) / 2147483646;
  };
  return Array.from({ length: quantidade }, () => {
    const profundidade = 0.2 + aleatorio() * 0.8;
    return {
      x: aleatorio() * 100,
      y: aleatorio() * 100,
      tamanho: 1 + profundidade * 2.4,
      profundidade,
      destaque: aleatorio() > 0.7,
      atraso: aleatorio() * 3,
    };
  });
}

const PARTICULAS = gerarParticulas(70);

export default function ParticulasParalaxe() {
  const camadaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const camada = camadaRef.current;
    if (!camada) return;
    if (!window.matchMedia('(pointer: fine) and (prefers-reduced-motion: no-preference)').matches) return;

    let quadro = 0;
    const mover = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      cancelAnimationFrame(quadro);
      quadro = requestAnimationFrame(() => {
        camada.style.setProperty('--fx', (e.clientX / window.innerWidth - 0.5).toFixed(3));
        camada.style.setProperty('--fy', (e.clientY / window.innerHeight - 0.5).toFixed(3));
      });
    };

    window.addEventListener('pointermove', mover);
    return () => {
      window.removeEventListener('pointermove', mover);
      cancelAnimationFrame(quadro);
    };
  }, []);

  return (
    <div ref={camadaRef} className="particulas" aria-hidden="true">
      {PARTICULAS.map((p, i) => {
        const estilo = {
          left: `${p.x}%`,
          top: `${p.y}%`,
          width: `${p.tamanho.toFixed(1)}px`,
          height: `${p.tamanho.toFixed(1)}px`,
          '--profundidade': p.profundidade.toFixed(2),
        } as CSSProperties;
        return (
          <span key={i} className="particula" style={estilo}>
            <span
              className={`particula-ponto ${p.destaque ? 'particula-destaque' : ''}`}
              style={{ animationDelay: `${p.atraso.toFixed(2)}s` }}
            />
          </span>
        );
      })}
    </div>
  );
}
