import Icon from '../Icon';

interface LogoProps {
  tamanho?: number;
  comNome?: boolean;
  className?: string;
}

export default function Logo({ tamanho = 34, comNome = true, className = '' }: LogoProps) {
  return (
    <span className={`logo ${className}`}>
      <span className="logo-icone" style={{ width: tamanho, height: tamanho }}>
        <Icon name="mortarboard" tamanho={Math.round(tamanho * 0.58)} />
      </span>
      {comNome && <span className="logo-nome">BancaTCC</span>}
    </span>
  );
}
