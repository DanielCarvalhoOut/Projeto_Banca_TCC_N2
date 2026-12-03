import { useCallback, useEffect, useState } from 'react';
import Alert from '../../components/Alert';
import CartaoResumo from '../../components/CartaoResumo';
import ModalConfirmacao from '../../components/ModalConfirmacao';
import PageHeader from '../../components/PageHeader';
import { useAuth } from '../../context/AuthContext';
import { bancaAtiva, fimDaBanca, inicioDaBanca, type Banca } from '../../models/Banca';
import type { DisponibilidadeProfessor } from '../../models/DisponibilidadeProfessor';
import type { MembroBanca } from '../../models/MembroBanca';
import type { PeriodoLetivo } from '../../models/PeriodoLetivo';
import type { Professor } from '../../models/Professor';
import { bancaService } from '../../services/bancaService';
import { disponibilidadeService } from '../../services/disponibilidadeService';
import { membroBancaService } from '../../services/membroBancaService';
import { periodoService } from '../../services/periodoService';
import { professorService } from '../../services/professorService';
import { rotuloDiaSemana } from '../../utils/formatadores';
import { encontrarVigente, hojeIso } from '../../utils/periodos';
import DisponibilidadeForm, { type DadosDisponibilidade } from './DisponibilidadeForm';
import DisponibilidadeTable, { type LinhaDisponibilidade } from './DisponibilidadeTable';

interface Aviso {
  tipo: 'success' | 'danger';
  texto: string;
}

function descrever(d: Pick<DisponibilidadeProfessor, 'inicio' | 'fim'>): string {
  return `${rotuloDiaSemana(d.inicio)}, ${d.inicio.slice(11, 16)} às ${d.fim.slice(11, 16)}`;
}

export default function Disponibilidade() {
  const { user } = useAuth();
  const [professor, setProfessor] = useState<Professor | null>(null);
  const [disponibilidades, setDisponibilidades] = useState<DisponibilidadeProfessor[]>([]);
  const [bancas, setBancas] = useState<Banca[]>([]);
  const [participacoes, setParticipacoes] = useState<MembroBanca[]>([]);
  const [vigente, setVigente] = useState<PeriodoLetivo | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [emEdicao, setEmEdicao] = useState<DisponibilidadeProfessor | null>(null);
  const [versaoFormulario, setVersaoFormulario] = useState(0);
  const [salvando, setSalvando] = useState(false);
  const [paraExcluir, setParaExcluir] = useState<DisponibilidadeProfessor | null>(null);
  const [excluindo, setExcluindo] = useState(false);
  const [aviso, setAviso] = useState<Aviso | null>(null);

  const carregar = useCallback(async () => {
    if (!user) return;
    try {
      const encontrado = await professorService.buscarPorUsuarioId(user.id);
      setProfessor(encontrado);
      if (!encontrado) return;
      const [lista, listaBancas, membros, periodos] = await Promise.all([
        disponibilidadeService.listarPorProfessorId(encontrado.id),
        bancaService.listar(),
        membroBancaService.listarPorProfessorId(encontrado.id),
        periodoService.listar(),
      ]);
      setDisponibilidades(lista.sort((a, b) => a.inicio.localeCompare(b.inicio)));
      setBancas(listaBancas);
      setParticipacoes(membros);
      setVigente(encontrarVigente(periodos));
    } catch {
      setAviso({ tipo: 'danger', texto: 'Não foi possível carregar seus horários. Verifique se a API está rodando.' });
    } finally {
      setCarregando(false);
    }
  }, [user]);

  useEffect(() => {
    carregar();
  }, [carregar]);

  const limparFormulario = () => {
    setEmEdicao(null);
    setVersaoFormulario((v) => v + 1);
  };

  const salvar = async (dados: DadosDisponibilidade) => {
    if (!professor) return;
    setSalvando(true);
    setAviso(null);
    try {
      if (emEdicao) {
        await disponibilidadeService.atualizar(emEdicao.id, { professorId: professor.id, ...dados });
        setAviso({ tipo: 'success', texto: `Horário de ${descrever(dados)} atualizado.` });
      } else {
        await disponibilidadeService.criar({ professorId: professor.id, ...dados });
        setAviso({ tipo: 'success', texto: `Horário de ${descrever(dados)} adicionado.` });
      }
      limparFormulario();
      await carregar();
    } catch {
      setAviso({ tipo: 'danger', texto: 'Não foi possível salvar o horário. Tente novamente.' });
    } finally {
      setSalvando(false);
    }
  };

  const confirmarExclusao = async () => {
    if (!paraExcluir) return;
    setExcluindo(true);
    try {
      await disponibilidadeService.excluir(paraExcluir.id);
      setAviso({ tipo: 'success', texto: `Horário de ${descrever(paraExcluir)} excluído.` });
      if (emEdicao?.id === paraExcluir.id) limparFormulario();
      setParaExcluir(null);
      await carregar();
    } catch {
      setAviso({ tipo: 'danger', texto: 'Não foi possível excluir o horário.' });
    } finally {
      setExcluindo(false);
    }
  };

  const minhasBancas = bancas.filter(
    (b) =>
      bancaAtiva(b) &&
      participacoes.some((m) => m.bancaId === b.id && m.statusConvite !== 'RECUSADO')
  );

  const hoje = hojeIso();
  const linhas: LinhaDisponibilidade[] = disponibilidades.map((d) => {
    const ini = new Date(d.inicio).getTime();
    const fi = new Date(d.fim).getTime();
    return {
      ...d,
      passado: d.inicio.slice(0, 10) < hoje,
      bancasNoHorario: minhasBancas.filter((b) => inicioDaBanca(b) < fi && ini < fimDaBanca(b)).length,
    };
  });

  const horasTotais = Math.round(
    disponibilidades.reduce((soma, d) => soma + (new Date(d.fim).getTime() - new Date(d.inicio).getTime()), 0) /
      3600000
  );
  const proximos = linhas.filter((l) => !l.passado).length;

  if (!carregando && !professor) {
    return (
      <div>
        <PageHeader eyebrow="Professor" title="Minha disponibilidade" />
        <Alert variant="warning">Seu usuário não está ligado a um cadastro de professor.</Alert>
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        eyebrow="Professor · Agenda"
        title="Minha disponibilidade"
        subtitle="Informe os horários em que você pode participar de bancas. O aluno só vê os horários livres em comum entre os professores escolhidos."
      />

      <div className="grade-resumo mb-4">
        <CartaoResumo rotulo="Horários a partir de hoje" valor={proximos} icone="calendar-range" atraso={0.05} />
        <CartaoResumo rotulo="Horas disponíveis" valor={horasTotais} icone="clock" atraso={0.12} />
        <CartaoResumo rotulo="Bancas ativas" valor={minhasBancas.length} icone="calendar-week" atraso={0.19} />
      </div>

      {aviso && (
        <Alert variant={aviso.tipo} onClose={() => setAviso(null)}>
          {aviso.texto}
        </Alert>
      )}

      <div className="crud-grade">
        <DisponibilidadeTable
          linhas={linhas}
          carregando={carregando}
          idEmEdicao={emEdicao?.id}
          aoEditar={setEmEdicao}
          aoExcluir={setParaExcluir}
        />
        <DisponibilidadeForm
          key={emEdicao ? `editar-${emEdicao.id}` : `novo-${versaoFormulario}`}
          disponibilidade={emEdicao}
          existentes={disponibilidades}
          janela={vigente ? { inicio: vigente.inicioAgendamento, fim: vigente.fimAgendamento } : null}
          salvando={salvando}
          aoSalvar={salvar}
          aoCancelar={limparFormulario}
        />
      </div>

      <ModalConfirmacao
        aberto={paraExcluir !== null}
        titulo="Excluir horário"
        textoConfirmar="Excluir horário"
        processando={excluindo}
        aoConfirmar={confirmarExclusao}
        aoCancelar={() => setParaExcluir(null)}
      >
        Excluir o horário de <strong>{paraExcluir ? descrever(paraExcluir) : ''}</strong>? Bancas já marcadas não
        são alteradas.
      </ModalConfirmacao>
    </div>
  );
}
