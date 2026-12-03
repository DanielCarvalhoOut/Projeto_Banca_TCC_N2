interface BotaoHorarioProps {
  horario: string;
  selecionado: boolean;
  onClick: () => void;
}

export default function BotaoHorario({ horario, selecionado, onClick }: BotaoHorarioProps) {
  return (
    <button
      type="button"
      className={`time-slot-btn ${selecionado ? 'time-slot-selected' : 'time-slot-available'}`}
      aria-pressed={selecionado}
      onClick={onClick}
    >
      {horario}
    </button>
  );
}
