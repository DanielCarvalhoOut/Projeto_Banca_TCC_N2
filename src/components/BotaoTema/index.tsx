import Icon from '../Icon';

interface BotaoTemaProps {
  escuro: boolean;
  aoAlternar: () => void;
  className?: string;
}

export default function BotaoTema({ escuro, aoAlternar, className = '' }: BotaoTemaProps) {
  return (
    <button
      type="button"
      className={`icon-button botao-tema ${className}`}
      onClick={aoAlternar}
      aria-label={escuro ? 'Usar tema claro' : 'Usar tema escuro'}
      aria-pressed={escuro}
      title={escuro ? 'Tema claro' : 'Tema escuro'}
    >
      <Icon name={escuro ? 'sun' : 'moon'} />
    </button>
  );
}
