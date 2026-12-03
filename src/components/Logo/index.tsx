interface LogoProps {
  tamanho?: number;
  comNome?: boolean;
  className?: string;
}

export default function Logo({ tamanho = 34, comNome = true, className = '' }: LogoProps) {
  return (
    <span className={`logo ${className}`}>
      <span className="logo-icone" style={{ width: tamanho, height: tamanho }}>
        <svg
          width={Math.round(tamanho * 0.5)}
          height={Math.round(tamanho * 0.5)}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M22 10 12 5 2 10l10 5 10-5z" />
          <path d="M6 12v5c3 2 9 2 12 0v-5" />
        </svg>
      </span>
      {comNome && <span className="logo-nome">BancaTCC</span>}
    </span>
  );
}
