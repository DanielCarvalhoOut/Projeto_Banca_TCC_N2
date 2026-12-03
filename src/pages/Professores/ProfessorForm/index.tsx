import { useState, type FormEvent } from 'react';
import Button from '../../../components/Button';
import CartaoEspelhado from '../../../components/CartaoEspelhado';
import Input from '../../../components/Input';
import Interruptor from '../../../components/Interruptor';
import Select from '../../../components/Select';
import type { TitulacaoProfessor } from '../../../models/Professor';
import { rotuloTitulacao } from '../../../utils/formatadores';
import type { LinhaProfessor } from '../ProfessorTable';

export interface DadosProfessor {
  nome: string;
  email: string;
  siape: string;
  titulacao: TitulacaoProfessor;
  areaAtuacao: string;
  externo: boolean;
  instituicaoOrigem: string;
}

interface ProfessorFormProps {
  professor: LinhaProfessor | null;
  emailsEmUso: string[];
  siapesEmUso: string[];
  salvando: boolean;
  aoSalvar: (dados: DadosProfessor) => void;
  aoCancelar: () => void;
}

const FORMATO_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const FORMATO_SIAPE = /^\d{6,8}$/;
const DOMINIO_INSTITUCIONAL = '@univ.edu.br';

const titulacoes = (Object.keys(rotuloTitulacao) as TitulacaoProfessor[]).map((t) => ({
  value: t,
  label: rotuloTitulacao[t],
}));

export default function ProfessorForm({
  professor,
  emailsEmUso,
  siapesEmUso,
  salvando,
  aoSalvar,
  aoCancelar,
}: ProfessorFormProps) {
  const [nome, setNome] = useState(professor?.nome ?? '');
  const [email, setEmail] = useState(professor?.email ?? '');
  const [siape, setSiape] = useState(professor?.siape ?? '');
  const [titulacao, setTitulacao] = useState<TitulacaoProfessor | ''>(professor?.titulacao ?? 'DOUTOR');
  const [areaAtuacao, setAreaAtuacao] = useState(professor?.areaAtuacao ?? '');
  const [externo, setExterno] = useState(professor?.externo ?? false);
  const [instituicao, setInstituicao] = useState(professor?.instituicaoOrigem ?? '');
  const [tentou, setTentou] = useState(false);

  const nomeLimpo = nome.trim();
  const emailLimpo = email.trim().toLowerCase();
  const siapeLimpo = siape.trim();
  const areaLimpa = areaAtuacao.trim();
  const instituicaoLimpa = instituicao.trim();

  const erroNome = nomeLimpo ? '' : 'Informe o nome.';

  let erroEmail = '';
  if (!emailLimpo) erroEmail = 'Informe o e-mail.';
  else if (!FORMATO_EMAIL.test(emailLimpo)) erroEmail = 'Esse e-mail parece incompleto.';
  else if (!externo && !emailLimpo.endsWith(DOMINIO_INSTITUCIONAL))
    erroEmail = `Professor interno usa o e-mail institucional (${DOMINIO_INSTITUCIONAL}).`;
  else if (emailsEmUso.includes(emailLimpo)) erroEmail = 'Esse e-mail já pertence a outro usuário.';

  let erroSiape = '';
  if (!externo && !siapeLimpo) erroSiape = 'Informe o SIAPE.';
  else if (siapeLimpo && !FORMATO_SIAPE.test(siapeLimpo)) erroSiape = 'O SIAPE tem de 6 a 8 números.';
  else if (siapeLimpo && siapesEmUso.includes(siapeLimpo)) erroSiape = 'Esse SIAPE já está cadastrado.';

  const erroTitulacao = titulacao ? '' : 'Selecione a titulação.';
  const erroArea = areaLimpa ? '' : 'Informe a área de atuação.';
  const erroInstituicao = externo && !instituicaoLimpa ? 'Informe a instituição de origem.' : '';

  const mostrar = (erro: string, imediato = false) => (tentou || imediato ? erro || undefined : undefined);

  const enviar = (e: FormEvent) => {
    e.preventDefault();
    setTentou(true);
    if (erroNome || erroEmail || erroSiape || erroTitulacao || erroArea || erroInstituicao || !titulacao) return;
    aoSalvar({
      nome: nomeLimpo,
      email: emailLimpo,
      siape: siapeLimpo,
      titulacao,
      areaAtuacao: areaLimpa,
      externo,
      instituicaoOrigem: externo ? instituicaoLimpa : '',
    });
  };

  return (
    <form className="card crud-formulario" onSubmit={enviar} noValidate>
      <div>
        <h2>{professor ? 'Editar professor' : 'Novo professor'}</h2>
        <p className="text-secondary small mb-0">
          {professor ? 'O acesso do professor continua o mesmo.' : 'O acesso é criado junto, com a senha inicial 123.'}
        </p>
      </div>

      <div className="previa-area">
        <CartaoEspelhado className="cartao-previa" inclinacaoMaxima={8}>
          <div className="cartao-previa-topo">
            <span className="mono">Prévia</span>
            <span>{externo ? `Externo${instituicaoLimpa ? ` · ${instituicaoLimpa}` : ''}` : 'Interno'}</span>
          </div>
          <span className={`cartao-previa-titulo ${nomeLimpo ? '' : 'sem-nome'}`}>{nomeLimpo || 'Nome do professor'}</span>
          <div className="cartao-previa-detalhes">
            <span>{titulacao ? rotuloTitulacao[titulacao] : 'Titulação'}</span>
            <span>{areaLimpa || 'Área de atuação'}</span>
            {siapeLimpo && <span>SIAPE {siapeLimpo}</span>}
          </div>
        </CartaoEspelhado>
      </div>

      <Input
        label="Nome"
        id="professor-nome"
        value={nome}
        onChange={(e) => setNome(e.target.value)}
        placeholder="Ex.: Profa. Dra. Joana Souza"
        error={mostrar(erroNome)}
        maxLength={80}
        required
      />
      <Input
        label="E-mail"
        id="professor-email"
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder={externo ? 'nome@instituicao.br' : `nome${DOMINIO_INSTITUCIONAL}`}
        error={mostrar(erroEmail, emailsEmUso.includes(emailLimpo))}
        required
      />
      <Interruptor rotulo="Professor externo" ligado={externo} aoAlternar={setExterno} />
      {externo && (
        <Input
          label="Instituição de origem"
          id="professor-instituicao"
          value={instituicao}
          onChange={(e) => setInstituicao(e.target.value)}
          placeholder="Ex.: UFG"
          error={mostrar(erroInstituicao)}
          maxLength={60}
          required
        />
      )}
      <div className="row g-2">
        <div className="col-sm-6">
          <Input
            label={externo ? 'SIAPE (opcional)' : 'SIAPE'}
            id="professor-siape"
            inputMode="numeric"
            value={siape}
            onChange={(e) => setSiape(e.target.value.replace(/\D/g, ''))}
            placeholder="Ex.: 1234567"
            error={mostrar(erroSiape, siapesEmUso.includes(siapeLimpo))}
            maxLength={8}
          />
        </div>
        <div className="col-sm-6">
          <Select
            label="Titulação"
            id="professor-titulacao"
            options={titulacoes}
            value={titulacao}
            onChange={(e) => setTitulacao(e.target.value as TitulacaoProfessor | '')}
            error={mostrar(erroTitulacao)}
          />
        </div>
      </div>
      <Input
        label="Área de atuação"
        id="professor-area"
        value={areaAtuacao}
        onChange={(e) => setAreaAtuacao(e.target.value)}
        placeholder="Ex.: Engenharia de Software"
        error={mostrar(erroArea)}
        maxLength={60}
        required
      />

      <div className="crud-formulario-acoes">
        <Button type="submit" variant="primary" disabled={salvando}>
          {salvando ? 'Salvando…' : professor ? 'Salvar alterações' : 'Cadastrar professor'}
        </Button>
        <Button variant="outline-secondary" onClick={aoCancelar} disabled={salvando}>
          {professor ? 'Cancelar edição' : 'Limpar'}
        </Button>
      </div>
    </form>
  );
}
