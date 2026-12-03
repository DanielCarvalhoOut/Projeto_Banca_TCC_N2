import { useState, type CSSProperties, type FormEvent } from 'react';
import Button from '../../../components/Button';
import CartaoEspelhado from '../../../components/CartaoEspelhado';
import Input from '../../../components/Input';
import {
  intervalosSeSobrepoem,
  type DisponibilidadeProfessor,
} from '../../../models/DisponibilidadeProfessor';
import { formatarData, formatarDuracao, rotuloDiaSemana } from '../../../utils/formatadores';

export interface DadosDisponibilidade {
  inicio: string;
  fim: string;
}

interface DisponibilidadeFormProps {
  disponibilidade: DisponibilidadeProfessor | null;
  existentes: DisponibilidadeProfessor[];
  janela: { inicio: string; fim: string } | null;
  salvando: boolean;
  aoSalvar: (dados: DadosDisponibilidade) => void;
  aoCancelar: () => void;
}

const HORA_ABRE = 7;
const HORA_FECHA = 22;
const MARCAS = [8, 12, 16, 20];

const atalhos = [
  { rotulo: 'Manhã', inicio: '08:00', fim: '12:00' },
  { rotulo: 'Tarde', inicio: '14:00', fim: '18:00' },
  { rotulo: 'Noite', inicio: '19:00', fim: '22:00' },
];

function emHoras(hora: string): number {
  const [h, m] = hora.split(':').map(Number);
  return h + m / 60;
}

function posicao(hora: string): CSSProperties {
  return { left: `${((emHoras(hora) - HORA_ABRE) / (HORA_FECHA - HORA_ABRE)) * 100}%` };
}

function faixa(inicio: string, fim: string): CSSProperties {
  const ini = Math.max(emHoras(inicio), HORA_ABRE);
  const fi = Math.min(emHoras(fim), HORA_FECHA);
  const total = HORA_FECHA - HORA_ABRE;
  return { left: `${((ini - HORA_ABRE) / total) * 100}%`, width: `${(Math.max(fi - ini, 0) / total) * 100}%` };
}

export default function DisponibilidadeForm({
  disponibilidade,
  existentes,
  janela,
  salvando,
  aoSalvar,
  aoCancelar,
}: DisponibilidadeFormProps) {
  const [data, setData] = useState(disponibilidade?.inicio.slice(0, 10) ?? '');
  const [horaInicio, setHoraInicio] = useState(disponibilidade?.inicio.slice(11, 16) ?? '');
  const [horaFim, setHoraFim] = useState(disponibilidade?.fim.slice(11, 16) ?? '');
  const [tentou, setTentou] = useState(false);

  const inicio = data && horaInicio ? `${data}T${horaInicio}:00` : '';
  const fim = data && horaFim ? `${data}T${horaFim}:00` : '';

  let erroData = '';
  if (!data) erroData = 'Informe o dia.';
  else if (janela && (data < janela.inicio || data > janela.fim)) {
    erroData = `Escolha um dia entre ${formatarData(janela.inicio)} e ${formatarData(janela.fim)}.`;
  }

  const erroInicio = horaInicio ? '' : 'Informe o início.';

  let erroFim = '';
  if (!horaFim) erroFim = 'Informe o fim.';
  else if (horaInicio && horaFim <= horaInicio) erroFim = 'Deve ser depois do início.';
  else if (horaInicio && emHoras(horaFim) - emHoras(horaInicio) < 1) erroFim = 'Informe pelo menos 1 hora.';

  const doDia = existentes.filter((d) => d.id !== disponibilidade?.id && d.inicio.slice(0, 10) === data);
  const sobreposto =
    inicio && fim && !erroFim ? doDia.find((d) => intervalosSeSobrepoem({ inicio, fim }, d)) : undefined;
  const erroSobreposicao = sobreposto
    ? `Já existe um horário das ${sobreposto.inicio.slice(11, 16)} às ${sobreposto.fim.slice(11, 16)} nesse dia.`
    : '';

  const mostrar = (erro: string, valor: string) => (tentou || valor ? erro || undefined : undefined);

  const enviar = (e: FormEvent) => {
    e.preventDefault();
    setTentou(true);
    if (erroData || erroInicio || erroFim || erroSobreposicao) return;
    aoSalvar({ inicio, fim });
  };

  const usarAtalho = (ini: string, fi: string) => {
    setHoraInicio(ini);
    setHoraFim(fi);
  };

  const intervaloValido = horaInicio && horaFim && !erroFim;

  return (
    <form className="card crud-formulario" onSubmit={enviar} noValidate>
      <div>
        <h2>{disponibilidade ? 'Editar horário' : 'Novo horário'}</h2>
        <p className="text-secondary small mb-0">
          {janela
            ? `Agendamento aberto de ${formatarData(janela.inicio)} a ${formatarData(janela.fim)}.`
            : 'Nenhum período com agendamento aberto.'}
        </p>
      </div>

      <div className="previa-area">
        <CartaoEspelhado className="cartao-previa" inclinacaoMaxima={8}>
          <div className="cartao-previa-topo">
            <span className="mono">Prévia</span>
            <span>{intervaloValido ? formatarDuracao(`2000-01-01T${horaInicio}:00`, `2000-01-01T${horaFim}:00`) : 'Defina o horário'}</span>
          </div>
          <span className={`cartao-previa-titulo text-capitalize ${data ? '' : 'sem-nome'}`}>
            {data ? rotuloDiaSemana(data) : 'Dia'}
          </span>
          <div className="barra-dia" aria-hidden="true">
            <div className="barra-dia-trilho">
              {doDia.map((d) => (
                <span key={d.id} className="barra-dia-faixa" style={faixa(d.inicio.slice(11, 16), d.fim.slice(11, 16))} />
              ))}
              {intervaloValido && (
                <span
                  className={`barra-dia-faixa atual ${sobreposto ? 'conflito' : ''}`}
                  style={faixa(horaInicio, horaFim)}
                />
              )}
            </div>
            <div className="barra-dia-escala">
              {MARCAS.map((h) => {
                const hora = `${String(h).padStart(2, '0')}:00`;
                return (
                  <span key={h} style={posicao(hora)}>
                    {h}h
                  </span>
                );
              })}
            </div>
          </div>
          <div className="cartao-previa-detalhes">
            <span>{intervaloValido ? `${horaInicio} às ${horaFim}` : '--:-- às --:--'}</span>
            <span>{doDia.length > 0 ? `${doDia.length} outro(s) horário(s) no dia` : 'Sem outros horários no dia'}</span>
          </div>
        </CartaoEspelhado>
      </div>

      <Input
        label="Dia"
        id="disp-data"
        type="date"
        value={data}
        min={janela?.inicio}
        max={janela?.fim}
        onChange={(e) => setData(e.target.value)}
        error={mostrar(erroData, data)}
        required
      />

      <div className="mb-3">
        <span className="form-label d-block">Atalhos</span>
        <div className="d-flex gap-2 flex-wrap">
          {atalhos.map((a) => (
            <Button
              key={a.rotulo}
              variant={horaInicio === a.inicio && horaFim === a.fim ? 'primary' : 'outline-secondary'}
              size="sm"
              onClick={() => usarAtalho(a.inicio, a.fim)}
            >
              {a.rotulo} · {a.inicio.slice(0, 2)}h–{a.fim.slice(0, 2)}h
            </Button>
          ))}
        </div>
      </div>

      <div className="row g-2">
        <div className="col-sm-6">
          <Input
            label="Início"
            id="disp-inicio"
            type="time"
            step={1800}
            value={horaInicio}
            onChange={(e) => setHoraInicio(e.target.value)}
            error={mostrar(erroInicio, horaInicio)}
            required
          />
        </div>
        <div className="col-sm-6">
          <Input
            label="Fim"
            id="disp-fim"
            type="time"
            step={1800}
            value={horaFim}
            onChange={(e) => setHoraFim(e.target.value)}
            error={mostrar(erroFim, horaFim) ?? (erroSobreposicao || undefined)}
            required
          />
        </div>
      </div>

      <div className="crud-formulario-acoes">
        <Button type="submit" variant="primary" disabled={salvando}>
          {salvando ? 'Salvando…' : disponibilidade ? 'Salvar alterações' : 'Adicionar horário'}
        </Button>
        <Button variant="outline-secondary" onClick={aoCancelar} disabled={salvando}>
          {disponibilidade ? 'Cancelar edição' : 'Limpar'}
        </Button>
      </div>
    </form>
  );
}
