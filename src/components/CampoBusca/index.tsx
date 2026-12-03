import Icon from '../Icon';

interface CampoBuscaProps {
  id: string;
  rotulo: string;
  valor: string;
  aoMudar: (valor: string) => void;
  placeholder?: string;
}

export default function CampoBusca({ id, rotulo, valor, aoMudar, placeholder }: CampoBuscaProps) {
  return (
    <div className="campo-busca">
      <label htmlFor={id} className="visually-hidden">
        {rotulo}
      </label>
      <Icon name="search" className="campo-busca-icone" />
      <input
        id={id}
        type="search"
        className="form-control"
        value={valor}
        onChange={(e) => aoMudar(e.target.value)}
        placeholder={placeholder}
      />
    </div>
  );
}
