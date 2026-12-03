interface CarregandoProps {
  texto?: string;
}

export default function Carregando({ texto = 'Carregando...' }: CarregandoProps) {
  return (
    <div className="d-flex justify-content-center align-items-center py-5">
      <div className="spinner-border text-primary" role="status">
        <span className="visually-hidden">{texto}</span>
      </div>
    </div>
  );
}
