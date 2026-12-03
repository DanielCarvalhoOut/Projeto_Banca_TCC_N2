import { useState, type FormEvent } from 'react';
import Button from '../../../components/Button';
import CartaoEspelhado from '../../../components/CartaoEspelhado';
import Input from '../../../components/Input';
import type { NovoPeriodoLetivo, PeriodoLetivo } from '../../../models/PeriodoLetivo';
import { formatarData } from '../../../utils/formatadores';
import { diasEntre } from '../../../utils/periodos';

interface PeriodoFormProps {
  periodo: PeriodoLetivo | null;
  periodos: PeriodoLetivo[];
  salvando: boolean;
  aoSalvar: (dados: NovoPeriodoLetivo) => void;
  aoCancelar: () => void;
}

const FORMATO_DESCRICAO = /^\d{4}-[12]$/;

export default function PeriodoForm({ periodo, periodos, salvando, aoSalvar, aoCancelar }: PeriodoFormProps) {
  const [descricao, setDescricao] = useState(periodo?.descricao ?? '');
  const [prazoPreBanca, setPrazoPreBanca] = useState(periodo?.prazoEnvioPreBanca ?? '');
  const [inicioAgendamento, setInicioAgendamento] = useState(periodo?.inicioAgendamento ?? '');
  const [fimAgendamento, setFimAgendamento] = useState(periodo?.fimAgendamento ?? '');
  const [prazoFinal, setPrazoFinal] = useState(periodo?.prazoEnvioVersaoFinal ?? '');
  const [tentou, setTentou] = useState(false);

  const descricaoLimpa = descricao.trim();
  const repetido = periodos.some((p) => p.id !== periodo?.id && p.descricao === descricaoLimpa);

  let erroDescricao = '';
  if (!descricaoLimpa) erroDescricao = 'Informe o período.';
  else if (!FORMATO_DESCRICAO.test(descricaoLimpa)) erroDescricao = 'Use o formato ano-semestre, ex.: 2027-1.';
  else if (repetido) erroDescricao = 'Esse período já está cadastrado.';

  const erroPreBanca = prazoPreBanca ? '' : 'Informe o prazo da pré-banca.';

  let erroInicio = '';
  if (!inicioAgendamento) erroInicio = 'Informe o início.';
  else if (prazoPreBanca && inicioAgendamento < prazoPreBanca) erroInicio = 'Deve ser depois do prazo da pré-banca.';

  let erroFim = '';
  if (!fimAgendamento) erroFim = 'Informe o fim.';
  else if (inicioAgendamento && fimAgendamento < inicioAgendamento) erroFim = 'Deve ser depois do início.';

  let erroFinal = '';
  if (!prazoFinal) erroFinal = 'Informe o prazo da versão final.';
  else if (fimAgendamento && prazoFinal < fimAgendamento) erroFinal = 'Deve ser depois do fim do agendamento.';

  const mostrar = (erro: string, valor: string) => (tentou || valor ? erro || undefined : undefined);

  const enviar = (e: FormEvent) => {
    e.preventDefault();
    setTentou(true);
    if (erroDescricao || erroPreBanca || erroInicio || erroFim || erroFinal) return;
    aoSalvar({
      descricao: descricaoLimpa,
      prazoEnvioPreBanca: prazoPreBanca,
      inicioAgendamento,
      fimAgendamento,
      prazoEnvioVersaoFinal: prazoFinal,
    });
  };

  const marcos = [
    { rotulo: 'Pré-banca', data: prazoPreBanca },
    { rotulo: 'Abre agenda', data: inicioAgendamento },
    { rotulo: 'Fecha agenda', data: fimAgendamento },
    { rotulo: 'Versão final', data: prazoFinal },
  ];
  const janelaDias = inicioAgendamento && fimAgendamento && !erroFim ? diasEntre(inicioAgendamento, fimAgendamento) + 1 : null;

  return (
    <form className="card crud-formulario" onSubmit={enviar} noValidate>
      <div>
        <h2>{periodo ? 'Editar período' : 'Novo período'}</h2>
        <p className="text-secondary small mb-0">As datas seguem a ordem das etapas do TCC.</p>
      </div>

      <div className="previa-area">
        <CartaoEspelhado className="cartao-previa" inclinacaoMaxima={8}>
          <div className="cartao-previa-topo">
            <span className="mono">Prévia</span>
            <span>{janelaDias ? `${janelaDias} dia(s) de agenda` : 'Defina as datas'}</span>
          </div>
          <span className={`cartao-previa-titulo ${descricaoLimpa ? '' : 'sem-nome'}`}>
            {descricaoLimpa || 'Ano-semestre'}
          </span>
          <ol className="linha-tempo-previa">
            {marcos.map((m) => (
              <li key={m.rotulo} className={m.data ? 'preenchido' : ''}>
                <span className="linha-tempo-ponto" aria-hidden="true" />
                <span className="linha-tempo-rotulo">{m.rotulo}</span>
                <span className="linha-tempo-data">{m.data ? formatarData(m.data) : '--/--'}</span>
              </li>
            ))}
          </ol>
        </CartaoEspelhado>
      </div>

      <Input
        label="Período"
        id="periodo-descricao"
        value={descricao}
        onChange={(e) => setDescricao(e.target.value)}
        placeholder="Ex.: 2027-1"
        error={tentou || repetido ? erroDescricao || undefined : undefined}
        maxLength={6}
        required
      />
      <Input
        label="Prazo de envio da pré-banca"
        id="periodo-pre-banca"
        type="date"
        value={prazoPreBanca}
        onChange={(e) => setPrazoPreBanca(e.target.value)}
        error={tentou ? erroPreBanca || undefined : undefined}
        required
      />
      <div className="row g-2">
        <div className="col-sm-6">
          <Input
            label="Início do agendamento"
            id="periodo-inicio"
            type="date"
            value={inicioAgendamento}
            onChange={(e) => setInicioAgendamento(e.target.value)}
            error={mostrar(erroInicio, inicioAgendamento)}
            required
          />
        </div>
        <div className="col-sm-6">
          <Input
            label="Fim do agendamento"
            id="periodo-fim"
            type="date"
            value={fimAgendamento}
            onChange={(e) => setFimAgendamento(e.target.value)}
            error={mostrar(erroFim, fimAgendamento)}
            required
          />
        </div>
      </div>
      <Input
        label="Prazo de envio da versão final"
        id="periodo-final"
        type="date"
        value={prazoFinal}
        onChange={(e) => setPrazoFinal(e.target.value)}
        error={mostrar(erroFinal, prazoFinal)}
        required
      />

      <div className="crud-formulario-acoes">
        <Button type="submit" variant="primary" disabled={salvando}>
          {salvando ? 'Salvando…' : periodo ? 'Salvar alterações' : 'Cadastrar período'}
        </Button>
        <Button variant="outline-secondary" onClick={aoCancelar} disabled={salvando}>
          {periodo ? 'Cancelar edição' : 'Limpar'}
        </Button>
      </div>
    </form>
  );
}
