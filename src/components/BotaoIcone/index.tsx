import Icon, { type IconName } from '../Icon';

interface BotaoIconeProps {
  icone: IconName;
  rotulo: string;
  variante?: 'editar' | 'excluir' | 'neutro';
  onClick: () => void;
  disabled?: boolean;
}

export default function BotaoIcone({ icone, rotulo, variante = 'neutro', onClick, disabled }: BotaoIconeProps) {
  return (
    <button
      type="button"
      className={`botao-icone botao-icone-${variante}`}
      aria-label={rotulo}
      title={rotulo}
      onClick={onClick}
      disabled={disabled}
    >
      <Icon name={icone} />
    </button>
  );
}
