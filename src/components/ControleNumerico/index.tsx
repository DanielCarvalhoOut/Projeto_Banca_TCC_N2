import Icon from '../Icon';

interface ControleNumericoProps {
  id: string;
  rotulo: string;
  valor: number;
  aoMudar: (valor: number) => void;
  minimo?: number;
  maximo?: number;
  passo?: number;
}

export default function ControleNumerico({
  id,
  rotulo,
  valor,
  aoMudar,
  minimo = 1,
  maximo = 500,
  passo = 1,
}: ControleNumericoProps) {
  const limitar = (n: number) => Math.min(maximo, Math.max(minimo, n));

  return (
    <div className="mb-3">
      <span id={`${id}-rotulo`} className="form-label d-block">
        {rotulo}
      </span>
      <div className="controle-numerico" role="group" aria-labelledby={`${id}-rotulo`}>
        <button
          type="button"
          className="controle-numerico-botao"
          aria-label={`Diminuir ${rotulo.toLowerCase()}`}
          onClick={() => aoMudar(limitar(valor - passo))}
          disabled={valor <= minimo}
        >
          <Icon name="dash-lg" />
        </button>
        <input
          id={id}
          type="number"
          className="controle-numerico-valor"
          value={valor}
          min={minimo}
          max={maximo}
          aria-labelledby={`${id}-rotulo`}
          onChange={(e) => aoMudar(limitar(Number(e.target.value) || minimo))}
        />
        <button
          type="button"
          className="controle-numerico-botao"
          aria-label={`Aumentar ${rotulo.toLowerCase()}`}
          onClick={() => aoMudar(limitar(valor + passo))}
          disabled={valor >= maximo}
        >
          <Icon name="plus-lg" />
        </button>
      </div>
    </div>
  );
}
