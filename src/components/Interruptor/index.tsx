interface InterruptorProps {
  rotulo: string;
  ligado: boolean;
  aoAlternar: (ligado: boolean) => void;
}

export default function Interruptor({ rotulo, ligado, aoAlternar }: InterruptorProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={ligado}
      className={`interruptor ${ligado ? 'ligado' : ''}`}
      onClick={() => aoAlternar(!ligado)}
    >
      {rotulo}
      <span className="interruptor-trilho" aria-hidden="true">
        <span className="interruptor-bolinha" />
      </span>
    </button>
  );
}
