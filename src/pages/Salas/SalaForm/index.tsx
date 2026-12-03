import { useState, type FormEvent } from 'react';
import Button from '../../../components/Button';
import CartaoEspelhado from '../../../components/CartaoEspelhado';
import ControleNumerico from '../../../components/ControleNumerico';
import Input from '../../../components/Input';
import Interruptor from '../../../components/Interruptor';
import Select from '../../../components/Select';
import type { NovaSala, Sala } from '../../../models/Sala';

interface SalaFormProps {
  sala: Sala | null;
  salas: Sala[];
  salvando: boolean;
  aoSalvar: (dados: NovaSala) => void;
  aoCancelar: () => void;
}

const blocos = ['Bloco A', 'Bloco B', 'Bloco C'].map((b) => ({ value: b, label: b }));

export default function SalaForm({ sala, salas, salvando, aoSalvar, aoCancelar }: SalaFormProps) {
  const [nome, setNome] = useState(sala?.nome ?? '');
  const [bloco, setBloco] = useState(sala?.bloco ?? 'Bloco C');
  const [capacidade, setCapacidade] = useState(sala?.capacidade ?? 30);
  const [possuiProjetor, setPossuiProjetor] = useState(sala?.possuiProjetor ?? true);
  const [tentou, setTentou] = useState(false);

  const nomeLimpo = nome.trim();
  const repetido = salas.some(
    (s) => s.id !== sala?.id && s.nome.trim().toLowerCase() === nomeLimpo.toLowerCase()
  );
  let erroNome = '';
  if (!nomeLimpo) erroNome = 'Informe o nome da sala.';
  else if (repetido) erroNome = 'Já existe uma sala com esse nome.';

  const erroBloco = bloco ? '' : 'Selecione o bloco.';

  const enviar = (e: FormEvent) => {
    e.preventDefault();
    setTentou(true);
    if (erroNome || erroBloco) return;
    aoSalvar({ nome: nomeLimpo, bloco, capacidade, possuiProjetor });
  };

  return (
    <form className="card crud-formulario" onSubmit={enviar} noValidate>
      <div>
        <h2>{sala ? 'Editar sala' : 'Nova sala'}</h2>
        <p className="text-secondary small mb-0">A prévia muda enquanto você digita.</p>
      </div>

      <div className="previa-area">
        <CartaoEspelhado className="cartao-previa" inclinacaoMaxima={8}>
          <div className="cartao-previa-topo">
            <span className="mono">Prévia</span>
            <span>{bloco}</span>
          </div>
          <span className={`cartao-previa-titulo ${nomeLimpo ? '' : 'sem-nome'}`}>{nomeLimpo || 'Nome da sala'}</span>
          <div className="cartao-previa-detalhes">
            <span>{capacidade} lugares</span>
            <span>{possuiProjetor ? 'Com projetor' : 'Sem projetor'}</span>
          </div>
        </CartaoEspelhado>
      </div>

      <Input
        label="Nome"
        id="sala-nome"
        value={nome}
        onChange={(e) => setNome(e.target.value)}
        placeholder="Ex.: Sala 302"
        error={tentou || repetido ? erroNome : undefined}
        maxLength={60}
        required
      />
      <Select
        label="Bloco"
        id="sala-bloco"
        options={blocos}
        value={bloco}
        onChange={(e) => setBloco(e.target.value)}
        error={tentou ? erroBloco : undefined}
      />
      <ControleNumerico
        id="sala-capacidade"
        rotulo="Capacidade"
        valor={capacidade}
        aoMudar={setCapacidade}
        minimo={1}
        maximo={500}
        passo={5}
      />
      <Interruptor rotulo="Possui projetor" ligado={possuiProjetor} aoAlternar={setPossuiProjetor} />

      <div className="crud-formulario-acoes">
        <Button type="submit" variant="primary" disabled={salvando}>
          {salvando ? 'Salvando…' : sala ? 'Salvar alterações' : 'Cadastrar sala'}
        </Button>
        <Button variant="outline-secondary" onClick={aoCancelar} disabled={salvando}>
          {sala ? 'Cancelar edição' : 'Limpar'}
        </Button>
      </div>
    </form>
  );
}
