import { useTema } from '../../context/TemaContext';
import Icon from '../Icon';

interface BotaoTemaProps {
  className?: string;
}

export default function BotaoTema({ className = '' }: BotaoTemaProps) {
  const { tema, alternarTema } = useTema();
  const escuro = tema === 'escuro';
  return (
    <button
      type="button"
      className={`icon-button botao-tema ${className}`}
      onClick={alternarTema}
      aria-label={escuro ? 'Usar tema claro' : 'Usar tema escuro'}
      aria-pressed={escuro}
      title={escuro ? 'Tema claro' : 'Tema escuro'}
    >
      <Icon name={escuro ? 'sun' : 'moon'} />
    </button>
  );
}
