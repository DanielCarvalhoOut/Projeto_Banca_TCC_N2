import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Alert from '../../components/Alert';
import Card from '../../components/Card';
import Carregando from '../../components/Carregando';
import CartaoResumo from '../../components/CartaoResumo';
import Icon from '../../components/Icon';
import PageHeader from '../../components/PageHeader';
import { useAuth } from '../../context/AuthContext';
import type { Aluno } from '../../models/Aluno';
import type { ArquivoTcc } from '../../models/ArquivoTcc';
import type { AtaBanca } from '../../models/AtaBanca';
import type { Avaliacao } from '../../models/Avaliacao';
import { bancaAtiva, encontrarConflitoDeSala, inicioDaBanca, type Banca } from '../../models/Banca';
import type { DisponibilidadeProfessor } from '../../models/DisponibilidadeProfessor';
import type { MembroBanca } from '../../models/MembroBanca';
import type { PeriodoLetivo } from '../../models/PeriodoLetivo';
import type { Professor } from '../../models/Professor';
import type { Sala } from '../../models/Sala';
import type { Tcc } from '../../models/Tcc';
import type { Usuario } from '../../models/Usuario';
import { alunoService } from '../../services/alunoService';
import { arquivoService } from '../../services/arquivoService';
import { ataService } from '../../services/ataService';
import { avaliacaoService } from '../../services/avaliacaoService';
import { bancaService } from '../../services/bancaService';
import { disponibilidadeService } from '../../services/disponibilidadeService';
import { membroBancaService } from '../../services/membroBancaService';
import { notificacaoService } from '../../services/notificacaoService';
import { periodoService } from '../../services/periodoService';
import { professorService } from '../../services/professorService';
import { salaService } from '../../services/salaService';
import { tccService } from '../../services/tccService';
import { usuarioService } from '../../services/usuarioService';
import { formatarData, formatarDataHora } from '../../utils/formatadores';
import { diasEntre, encontrarVigente, hojeIso } from '../../utils/periodos';
import BancasEmAndamento, { type BancaResumo } from './BancasEmAndamento';
import ListaAcoes, { type Acao, type ConvitePendente } from './ListaAcoes';

interface Dados {
  bancas: Banca[];
  membros: MembroBanca[];
  tccs: Tcc[];
  alunos: Aluno[];
  usuarios: Usuario[];
  professores: Professor[];
  salas: Sala[];
  arquivos: ArquivoTcc[];
  avaliacoes: Avaliacao[];
  atas: AtaBanca[];
  disponibilidades: DisponibilidadeProfessor[];
  periodos: PeriodoLetivo[];
}

function plural(n: number, singular: string, varios: string): string {
  return `${n} ${n === 1 ? singular : varios}`;
}

export default function PainelInicial() {
  const { user } = useAuth();
  const [dados, setDados] = useState<Dados | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);
  const [respondendo, setRespondendo] = useState<number | null>(null);

  const carregar = useCallback(async () => {
    try {
      const [bancas, membros, tccs, alunos, usuarios, professores, salas, arquivos, avaliacoes, atas, disponibilidades, periodos] =
        await Promise.all([
          bancaService.listar({ _sort: 'dataHoraInicio', _order: 'asc' }),
          membroBancaService.listar(),
          tccService.listar(),
          alunoService.listar(),
          usuarioService.listar(),
          professorService.listar(),
          salaService.listar(),
          arquivoService.listar(),
          avaliacaoService.listar(),
          ataService.listar(),
          disponibilidadeService.listar(),
          periodoService.listar(),
        ]);
      setDados({ bancas, membros, tccs, alunos, usuarios, professores, salas, arquivos, avaliacoes, atas, disponibilidades, periodos });
      setErro(null);
    } catch {
      setErro('Não foi possível carregar o painel. Verifique se a API está rodando.');
    } finally {
      setCarregando(false);
    }
  }, []);

  useEffect(() => {
    carregar();
  }, [carregar]);

  if (carregando) return <Carregando />;
  if (!user || !dados) {
    return (
      <div>
        <PageHeader eyebrow="Início" title="Painel" />
        {erro && <Alert variant="danger">{erro}</Alert>}
      </div>
    );
  }

  const ehCoordenador = user.perfil === 'COORDENADOR';
  const professor = dados.professores.find((p) => p.usuarioId === user.id) ?? null;
  const agora = Date.now();
  const hoje = hojeIso();
  const vigente = encontrarVigente(dados.periodos, hoje);

  const tccDaBanca = (b: Banca) => dados.tccs.find((t) => t.id === b.tccId);
  const nomeDoAluno = (tcc: Tcc | undefined) => {
    const aluno = dados.alunos.find((a) => a.id === tcc?.alunoId);
    return dados.usuarios.find((u) => u.id === aluno?.usuarioId)?.nome ?? 'Aluno';
  };
  const meusMembros = professor ? dados.membros.filter((m) => m.professorId === professor.id) : [];

  const bancasDoEscopo = ehCoordenador
    ? dados.bancas
    : dados.bancas.filter(
        (b) =>
          meusMembros.some((m) => m.bancaId === b.id && m.statusConvite !== 'RECUSADO') ||
          tccDaBanca(b)?.orientadorId === professor?.id
      );

  const contar = (...status: Banca['status'][]) => bancasDoEscopo.filter((b) => status.includes(b.status)).length;

  const acoes: Acao[] = [];
  let convites: ConvitePendente[] = [];

  if (ehCoordenador) {
    const aguardando = dados.bancas.filter((b) => b.status === 'SOLICITADA' || b.status === 'REAGENDADA');
    if (aguardando.length > 0) {
      const comConflito = aguardando.filter((b) => encontrarConflitoDeSala(b, dados.bancas)).length;
      acoes.push({
        id: 'confirmar',
        icone: 'hourglass-split',
        titulo: `Confirmar ${plural(aguardando.length, 'banca solicitada', 'bancas solicitadas')}`,
        descricao:
          comConflito > 0
            ? `${plural(comConflito, 'delas tem', 'delas têm')} conflito de sala para resolver.`
            : `A mais próxima é em ${formatarDataHora(aguardando[0].dataHoraInicio)}.`,
        rota: '/agenda-bancas',
        rotuloBotao: 'Abrir agenda',
        urgente: comConflito > 0,
      });
    }

    const semNota = dados.bancas.filter((b) => b.status === 'CONFIRMADA' && inicioDaBanca(b) < agora);
    if (semNota.length > 0) {
      acoes.push({
        id: 'notas',
        icone: 'clipboard-check',
        titulo: `${plural(semNota.length, 'banca já aconteceu', 'bancas já aconteceram')} sem resultado`,
        descricao: 'Os membros ainda precisam registrar as notas para fechar o resultado.',
        rota: '/agenda-bancas',
        rotuloBotao: 'Ver bancas',
      });
    }

    const semAssinatura = dados.bancas.filter(
      (b) => b.status === 'REALIZADA' && !dados.atas.some((a) => a.bancaId === b.id && a.assinada)
    );
    if (semAssinatura.length > 0) {
      acoes.push({
        id: 'atas',
        icone: 'printer',
        titulo: `${plural(semAssinatura.length, 'ata aguardando', 'atas aguardando')} assinatura`,
        descricao: `Imprima a ata de ${nomeDoAluno(tccDaBanca(semAssinatura[0]))} e marque como assinada.`,
        rota: `/atas/${semAssinatura[0].id}`,
        rotuloBotao: 'Abrir ata',
      });
    }

    if (vigente && vigente.fimAgendamento >= hoje) {
      const dias = diasEntre(hoje, vigente.fimAgendamento);
      if (dias <= 7) {
        acoes.push({
          id: 'prazo',
          icone: 'calendar-range',
          titulo: dias === 0 ? 'A agenda de bancas fecha hoje' : `A agenda de bancas fecha em ${plural(dias, 'dia', 'dias')}`,
          descricao: `Período ${vigente.descricao}: agendamento até ${formatarData(vigente.fimAgendamento)}.`,
          rota: '/periodos',
          rotuloBotao: 'Ver período',
          urgente: dias <= 2,
        });
      }
    }
  } else if (professor) {
    convites = meusMembros
      .filter((m) => m.statusConvite === 'PENDENTE')
      .flatMap((m) => {
        const banca = dados.bancas.find((b) => b.id === m.bancaId);
        if (!banca || !bancaAtiva(banca)) return [];
        const tcc = tccDaBanca(banca);
        return [
          {
            membroId: m.id,
            papel: m.papel,
            alunoNome: nomeDoAluno(tcc),
            titulo: tcc?.titulo ?? 'TCC',
            dataHoraInicio: banca.dataHoraInicio,
          },
        ];
      });

    const meusTccs = dados.tccs.filter((t) => t.orientadorId === professor.id);
    const pdfsPendentes = dados.arquivos.filter(
      (a) => a.status === 'PENDENTE' && meusTccs.some((t) => t.id === a.tccId)
    );
    if (pdfsPendentes.length > 0) {
      const nomes = Array.from(new Set(pdfsPendentes.map((a) => nomeDoAluno(meusTccs.find((t) => t.id === a.tccId)))));
      acoes.push({
        id: 'pdfs',
        icone: 'file-earmark-pdf',
        titulo: `Analisar ${plural(pdfsPendentes.length, 'PDF enviado', 'PDFs enviados')}`,
        descricao: `Enviado(s) por ${nomes.join(', ')}.`,
        rota: '/aprovacao-pdf',
        rotuloBotao: 'Analisar',
        urgente: true,
      });
    }

    const paraAvaliar = meusMembros.filter((m) => {
      const banca = dados.bancas.find((b) => b.id === m.bancaId);
      return (
        banca !== undefined &&
        m.papel !== 'SUPLENTE' &&
        m.statusConvite === 'ACEITO' &&
        banca.status === 'CONFIRMADA' &&
        inicioDaBanca(banca) < agora &&
        !dados.avaliacoes.some((a) => a.membroBancaId === m.id)
      );
    });
    if (paraAvaliar.length > 0) {
      acoes.push({
        id: 'avaliar',
        icone: 'clipboard-check',
        titulo: `Registrar nota de ${plural(paraAvaliar.length, 'banca', 'bancas')}`,
        descricao: 'A defesa já aconteceu e falta a sua nota e o parecer.',
        rota: '/avaliacao-banca',
        rotuloBotao: 'Avaliar',
        urgente: true,
      });
    }

    const semAta = dados.bancas.filter(
      (b) =>
        b.status === 'REALIZADA' &&
        meusMembros.some((m) => m.bancaId === b.id && m.papel === 'PRESIDENTE') &&
        !dados.atas.some((a) => a.bancaId === b.id)
    );
    if (semAta.length > 0) {
      acoes.push({
        id: 'ata',
        icone: 'printer',
        titulo: `Imprimir ${plural(semAta.length, 'ata', 'atas')} como presidente`,
        descricao: `A banca de ${nomeDoAluno(tccDaBanca(semAta[0]))} já tem resultado.`,
        rota: `/atas/${semAta[0].id}`,
        rotuloBotao: 'Abrir ata',
      });
    }

    if (vigente && vigente.fimAgendamento >= hoje) {
      const temHorario = dados.disponibilidades.some(
        (d) => d.professorId === professor.id && d.inicio.slice(0, 10) >= hoje
      );
      if (!temHorario) {
        acoes.push({
          id: 'disponibilidade',
          icone: 'clock',
          titulo: 'Cadastre seus horários disponíveis',
          descricao: `Você não tem horários daqui até ${formatarData(vigente.fimAgendamento)}; os alunos não conseguem marcar banca com você.`,
          rota: '/disponibilidade',
          rotuloBotao: 'Cadastrar',
        });
      }
    }
  }

  const emAndamento: BancaResumo[] = bancasDoEscopo
    .filter(bancaAtiva)
    .slice(0, 6)
    .map((b) => {
      const tcc = tccDaBanca(b);
      const sala = dados.salas.find((s) => s.id === b.salaId);
      return {
        banca: b,
        alunoNome: nomeDoAluno(tcc),
        titulo: tcc?.titulo ?? '—',
        local: b.modalidade === 'REMOTA' ? 'Remota' : `${sala?.nome ?? 'Sala a definir'}${b.modalidade === 'HIBRIDA' ? ' · híbrida' : ''}`,
      };
    });

  const pendencias = acoes.length + convites.length;

  const responder = async (convite: ConvitePendente, aceitar: boolean) => {
    setRespondendo(convite.membroId);
    setAviso(null);
    try {
      const respondidoEm = new Date().toISOString();
      await membroBancaService.atualizar(convite.membroId, {
        statusConvite: aceitar ? 'ACEITO' : 'RECUSADO',
        respondidoEm,
      });
      const coordenadores = dados.usuarios.filter((u) => u.perfil === 'COORDENADOR' && u.ativo);
      await Promise.all(
        coordenadores.map((c) =>
          notificacaoService.criar({
            usuarioId: c.id,
            tipo: 'CONVITE',
            mensagem: `${user.nome} ${aceitar ? 'aceitou' : 'recusou'} o convite para a banca de ${convite.alunoNome} (${formatarDataHora(convite.dataHoraInicio)}).`,
            lida: false,
            enviadaEm: respondidoEm,
          })
        )
      );
      setAviso(aceitar ? 'Convite aceito. A banca entrou na sua agenda.' : 'Convite recusado. A coordenação foi avisada.');
      await carregar();
    } catch {
      setErro('Não foi possível registrar a resposta ao convite.');
    } finally {
      setRespondendo(null);
    }
  };

  const primeiroNome = user.nome.replace(/^Prof[a]?\.\s*(Dr[a]?\.|Ma\.|Me\.)?\s*/, '').split(' ')[0];

  return (
    <div>
      <PageHeader
        eyebrow={ehCoordenador ? 'Coordenação · Início' : 'Área do professor · Início'}
        title={`Olá, ${primeiroNome}.`}
        tituloAba="Início"
        subtitle={
          ehCoordenador
            ? `Visão geral das bancas${vigente ? ` do período ${vigente.descricao}` : ''} e o que precisa da coordenação.`
            : 'Suas bancas, convites e o que está esperando por você.'
        }
      />

      {erro && (
        <Alert variant="danger" onClose={() => setErro(null)}>
          {erro}
        </Alert>
      )}
      {aviso && (
        <Alert variant="success" onClose={() => setAviso(null)}>
          {aviso}
        </Alert>
      )}

      <div className="grade-resumo mb-4">
        <CartaoResumo rotulo="Bancas solicitadas" valor={contar('SOLICITADA', 'REAGENDADA')} icone="hourglass-split" atraso={0.05} />
        <CartaoResumo rotulo="Bancas confirmadas" valor={contar('CONFIRMADA')} icone="calendar-week" atraso={0.12} />
        <CartaoResumo rotulo="Bancas realizadas" valor={contar('REALIZADA')} icone="check-circle" atraso={0.19} />
        <CartaoResumo rotulo="Ações pendentes" valor={pendencias} icone="bell" alerta={pendencias > 0} atraso={0.26} />
      </div>

      <div className="row g-4">
        <div className="col-12 col-xl-7">
          <Card semCorpo className="h-100">
            <div className="painel-secao-topo">
              <h2>Próximas ações</h2>
              <span className="text-secondary small">{plural(pendencias, 'pendência', 'pendências')}</span>
            </div>
            <ListaAcoes acoes={acoes} convites={convites} respondendo={respondendo} aoResponder={responder} />
          </Card>
        </div>
        <div className="col-12 col-xl-5">
          <Card semCorpo className="h-100">
            <div className="painel-secao-topo">
              <h2>{ehCoordenador ? 'Bancas em andamento' : 'Minhas bancas em andamento'}</h2>
              <Link to="/agenda-bancas" className="small fw-semibold d-inline-flex align-items-center gap-1">
                Agenda
                <Icon name="arrow-right" />
              </Link>
            </div>
            <BancasEmAndamento bancas={emAndamento} />
          </Card>
        </div>
      </div>
    </div>
  );
}
