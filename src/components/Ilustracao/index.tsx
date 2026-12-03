type NomeIlustracao = 'envio' | 'vazio' | 'agenda';

interface IlustracaoProps {
  nome: NomeIlustracao;
  largura?: number;
  className?: string;
}

function Envio() {
  return (
    <>
      <ellipse cx="80" cy="112" rx="54" ry="6" className="ilu-sombra" />
      <g transform="rotate(-9 62 62)">
        <rect x="34" y="22" width="52" height="68" rx="7" className="ilu-papel-fundo" />
      </g>
      <path d="M58 16h36l18 18v62a7 7 0 0 1-7 7H58a7 7 0 0 1-7-7V23a7 7 0 0 1 7-7z" className="ilu-papel" />
      <path d="M94 16v12a6 6 0 0 0 6 6h12" className="ilu-dobra" />
      <rect x="60" y="44" width="30" height="5" rx="2.5" className="ilu-linha" />
      <rect x="60" y="55" width="40" height="5" rx="2.5" className="ilu-linha" />
      <rect x="60" y="66" width="24" height="5" rx="2.5" className="ilu-linha" />
      <rect x="60" y="80" width="26" height="13" rx="4" className="ilu-etiqueta" />
      <text x="73" y="89.5" textAnchor="middle" className="ilu-etiqueta-texto">
        PDF
      </text>
      <circle cx="118" cy="82" r="17" className="ilu-circulo" />
      <path d="M118 90V74m-7 7 7-7 7 7" className="ilu-seta" />
      <path d="M24 40c4-8 12-10 16-4-6 2-10 6-16 4z" className="ilu-folha" />
      <path d="M136 30c6-5 13-3 14 3-5 0-9 2-14-3z" className="ilu-folha" />
      <circle cx="140" cy="54" r="2.5" className="ilu-ponto" />
      <circle cx="30" cy="70" r="2" className="ilu-ponto" />
    </>
  );
}

function Vazio() {
  return (
    <>
      <ellipse cx="80" cy="112" rx="56" ry="6" className="ilu-sombra" />
      <path d="M30 44a7 7 0 0 1 7-7h26l9 9h51a7 7 0 0 1 7 7v48a7 7 0 0 1-7 7H37a7 7 0 0 1-7-7z" className="ilu-papel-fundo" />
      <path d="M80 70c0-16 8-28 22-34-2 16-9 27-22 34z" className="ilu-folha" />
      <path d="M80 72c0-12-6-21-17-25 1 12 7 20 17 25z" className="ilu-folha-escura" />
      <path d="M80 72v14" className="ilu-caule" />
      <path d="M26 62h108l-9 41a7 7 0 0 1-7 6H42a7 7 0 0 1-7-6z" className="ilu-papel" />
      <rect x="62" y="80" width="36" height="5" rx="2.5" className="ilu-linha" />
      <circle cx="132" cy="34" r="3" className="ilu-ponto" />
      <circle cx="28" cy="40" r="2" className="ilu-ponto" />
    </>
  );
}

function Agenda() {
  return (
    <>
      <ellipse cx="80" cy="112" rx="54" ry="6" className="ilu-sombra" />
      <rect x="30" y="24" width="92" height="80" rx="10" className="ilu-papel" />
      <path d="M30 34a10 10 0 0 1 10-10h72a10 10 0 0 1 10 10v12H30z" className="ilu-topo" />
      <rect x="48" y="16" width="6" height="16" rx="3" className="ilu-caule" />
      <rect x="98" y="16" width="6" height="16" rx="3" className="ilu-caule" />
      {[0, 1, 2, 3].map((c) =>
        [0, 1, 2].map((l) => (
          <rect
            key={`${c}-${l}`}
            x={42 + c * 19}
            y={56 + l * 15}
            width="12"
            height="9"
            rx="2.5"
            className={c === 2 && l === 1 ? 'ilu-etiqueta' : 'ilu-linha'}
          />
        ))
      )}
      <circle cx="122" cy="92" r="17" className="ilu-circulo" />
      <path d="m114 92 5 5 10-10" className="ilu-seta" />
      <path d="M138 38c6-5 13-3 14 3-5 0-9 2-14-3z" className="ilu-folha" />
    </>
  );
}

const desenhos: Record<NomeIlustracao, () => JSX.Element> = {
  envio: Envio,
  vazio: Vazio,
  agenda: Agenda,
};

export default function Ilustracao({ nome, largura = 160, className = '' }: IlustracaoProps) {
  const Desenho = desenhos[nome];
  return (
    <svg
      className={`ilustracao ${className}`}
      width={largura}
      height={(largura * 120) / 160}
      viewBox="0 0 160 120"
      fill="none"
      aria-hidden="true"
    >
      <Desenho />
    </svg>
  );
}
