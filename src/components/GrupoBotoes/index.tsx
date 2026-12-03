interface OpcaoGrupo<T extends string> {
  valor: T;
  rotulo: string;
}

interface GrupoBotoesProps<T extends string> {
  rotulo: string;
  opcoes: OpcaoGrupo<T>[];
  valor: T;
  aoMudar: (valor: T) => void;
}

export default function GrupoBotoes<T extends string>({ rotulo, opcoes, valor, aoMudar }: GrupoBotoesProps<T>) {
  return (
    <div className="btn-group w-100 mb-3" role="group" aria-label={rotulo}>
      {opcoes.map((o) => (
        <button
          key={o.valor}
          type="button"
          className={`btn ${valor === o.valor ? 'btn-primary' : 'btn-outline-primary'}`}
          aria-pressed={valor === o.valor}
          onClick={() => aoMudar(o.valor)}
        >
          {o.rotulo}
        </button>
      ))}
    </div>
  );
}
