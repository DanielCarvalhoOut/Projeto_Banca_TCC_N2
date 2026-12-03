import type { CSSProperties } from 'react';
import CartaoEspelhado from '../CartaoEspelhado';
import ContadorAnimado from '../ContadorAnimado';
import Icon, { type IconName } from '../Icon';

interface CartaoResumoProps {
  rotulo: string;
  valor: number;
  icone: IconName;
  alerta?: boolean;
  atraso?: number;
}

export default function CartaoResumo({ rotulo, valor, icone, alerta = false, atraso = 0 }: CartaoResumoProps) {
  const estilo: CSSProperties = { animationDelay: `${atraso}s` };
  return (
    <div className="cartao-resumo-area subir" style={estilo}>
      <CartaoEspelhado className={`cartao-resumo ${alerta ? 'cartao-resumo-alerta' : ''}`} inclinacaoMaxima={8}>
        <span className="cartao-resumo-rotulo">
          <span className="cartao-resumo-icone">
            <Icon name={icone} />
          </span>
          {rotulo}
        </span>
        <ContadorAnimado valor={valor} className="cartao-resumo-valor" />
      </CartaoEspelhado>
    </div>
  );
}
