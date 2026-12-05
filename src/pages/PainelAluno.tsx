import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Alert from '../components/Alert';
import Badge from '../components/Badge';
import Button from '../components/Button';
import Card from '../components/Card';
import Icon, { type IconName } from '../components/Icon';
import Carregando from '../components/Carregando';
import Ilustracao from '../components/Ilustracao';
import ItemNotificacao from '../components/ItemNotificacao';
import PageHeader from '../components/PageHeader';
import { useAuth } from '../context/AuthContext';
import { useNotificacoes } from '../context/NotificacoesContext';
import type { ArquivoTcc } from '../models/ArquivoTcc';
import type { PeriodoLetivo } from '../models/PeriodoLetivo';
import type { StatusTcc, Tcc } from '../models/Tcc';
import { alunoService } from '../services/alunoService';
import { arquivoService } from '../services/arquivoService';
import { periodoService } from '../services/periodoService';
import { professorService } from '../services/professorService';
import { tccService } from '../services/tccService';
import { usuarioService } from '../services/usuarioService';
import { formatarData, rotuloStatusTcc, varianteStatusTcc } from '../utils/formatadores';

const etapas = ['TCC cadastrado', 'PDF pré-banca aprovado', 'Solicitar banca', 'Defesa', 'Versão final'];

const etapaAtual: Record<StatusTcc, number> = {
  EM_ANDAMENTO: 1,
  APTO_BANCA: 2,
  AGENDADO: 3,
  REPROVADO: 3,
  APROVADO: 4,
  APROVADO_COM_RESSALVAS: 4,
  CONCLUIDO: 5,
};

interface ProximaAcao {
  titulo: string;
  descricao: string;
  rota?: string;
  botao?: string;
}

function definirProximaAcao(tcc: Tcc, pdf: ArquivoTcc | null, periodo: PeriodoLetivo | null): ProximaAcao {
  const prazo = (data?: string) => (data ? ` até ${formatarData(data)}` : '');
  switch (tcc.status) {
    case 'EM_ANDAMENTO':
      if (!pdf) {
        return {
          titulo: 'Envie o PDF de pré-banca',
          descricao: `O orientador precisa aprovar o PDF${prazo(periodo?.prazoEnvioPreBanca)} para liberar a banca.`,
          rota: '/envio-pdf',
          botao: 'Enviar PDF',
        };
      }
      if (pdf.status === 'REJEITADO') {
        return {
          titulo: 'Envie uma nova versão do PDF',
          descricao: 'O orientador rejeitou a última versão. Veja a observação e envie de novo.',
          rota: '/envio-pdf',
          botao: 'Enviar nova versão',
        };
      }
      return {
        titulo: 'Aguarde a análise do orientador',
        descricao: `A versão v${pdf.versao} está em análise. Você recebe uma notificação quando ele responder.`,
      };
    case 'APTO_BANCA':
      return {
        titulo: 'Solicite a sua banca',
        descricao: `Escolha os avaliadores e um horário livre${prazo(periodo?.fimAgendamento)}.`,
        rota: '/solicitar-banca',
        botao: 'Solicitar banca',
      };
    case 'AGENDADO':
      return {
        titulo: 'Prepare-se para a defesa',
        descricao: 'Sua banca está marcada. Acompanhe as notificações para ver a confirmação e o local.',
        rota: '/notificacoes',
        botao: 'Ver notificações',
      };
    case 'APROVADO_COM_RESSALVAS':
      return {
        titulo: 'Faça as correções e envie a versão final',
        descricao: `A banca pediu correções. Envie a versão final${prazo(periodo?.prazoEnvioVersaoFinal)}.`,
        rota: '/envio-pdf',
        botao: 'Enviar versão final',
      };
    case 'APROVADO':
      return {
        titulo: 'Envie a versão final',
        descricao: `Parabéns pela aprovação! Envie a versão final${prazo(periodo?.prazoEnvioVersaoFinal)}.`,
        rota: '/envio-pdf',
        botao: 'Enviar versão final',
      };
    case 'REPROVADO':
      return {
        titulo: 'Converse com seu orientador',
        descricao: 'O TCC não foi aprovado nesta banca. Combine com o orientador os próximos passos.',
      };
    default:
      return { titulo: 'TCC concluído', descricao: 'Todas as etapas foram finalizadas.' };
  }
}

interface Orientacao {
  orientador: string;
  coorientador: string | null;
}

export default function PainelAluno() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [tcc, setTcc] = useState<Tcc | null>(null);
  const [orientacao, setOrientacao] = useState<Orientacao>({ orientador: '—', coorientador: null });
  const [periodo, setPeriodo] = useState<PeriodoLetivo | null>(null);
  const [ultimoPdf, setUltimoPdf] = useState<ArquivoTcc | null>(null);
  const { notificacoes, marcarComoLida } = useNotificacoes();
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;

    const nomeDoProfessor = async (professorId: number): Promise<string> => {
      const professor = await professorService.buscarPorId(professorId);
      const usuario = await usuarioService.buscarPorId(professor.usuarioId);
      return usuario.nome;
    };

    const carregar = async () => {
      setCarregando(true);
      try {
        const aluno = await alunoService.buscarPorUsuarioId(user.id);
        if (!aluno) return;

        const tccs = await tccService.buscarPorAlunoId(aluno.id);
        if (tccs.length === 0) return;
        const atual = tccs[0];
        setTcc(atual);

        const [orientador, coorientador, periodoDoTcc, arquivos] = await Promise.all([
          nomeDoProfessor(atual.orientadorId),
          atual.coorientadorId ? nomeDoProfessor(atual.coorientadorId) : Promise.resolve(null),
          periodoService.buscarPorId(atual.periodoId),
          arquivoService.listarPorTccId(atual.id),
        ]);
        setOrientacao({ orientador, coorientador });
        setPeriodo(periodoDoTcc);
        setUltimoPdf(arquivos.find((a) => a.tipo === 'PRE_BANCA') ?? null);
      } catch {
        setErro('Não foi possível carregar seus dados. Verifique se a API está rodando.');
      } finally {
        setCarregando(false);
      }
    };

    carregar();
  }, [user]);

  const primeiroNome = user?.nome.split(' ')[0] ?? '';

  if (carregando) {
    return <Carregando />;
  }

  const indiceAtual = tcc ? etapaAtual[tcc.status] : 0;
  const statusPdf: { texto: string; classe: string; icone: IconName } = !ultimoPdf
    ? { texto: 'Nenhum PDF enviado', classe: 'status-neutro', icone: 'info-circle' }
    : ultimoPdf.status === 'APROVADO_ORIENTADOR'
      ? { texto: `PDF aprovado (v${ultimoPdf.versao})`, classe: 'status-ok', icone: 'check-circle' }
      : ultimoPdf.status === 'REJEITADO'
        ? { texto: `PDF rejeitado (v${ultimoPdf.versao})`, classe: 'status-erro', icone: 'x-circle' }
        : { texto: `PDF em análise (v${ultimoPdf.versao})`, classe: 'status-pendente', icone: 'hourglass-split' };

  const proximaAcao = tcc ? definirProximaAcao(tcc, ultimoPdf, periodo) : null;

  return (
    <div>
      <PageHeader
        eyebrow="Área do aluno"
        title={`Olá, ${primeiroNome}.`}
        tituloAba="Início"
        subtitle="Acompanhe o andamento do seu TCC."
      />

      {erro && <Alert variant="danger">{erro}</Alert>}

      {!tcc ? (
        <Card className="mb-4">
          <div className="vazio">
            <Ilustracao nome="vazio" largura={170} className="mb-3" />
            <h2 className="h5 fw-semibold">Você ainda não cadastrou seu TCC</h2>
            <p className="text-secondary">Cadastre o título, o resumo e escolha seu orientador para começar.</p>
            <Button variant="primary" onClick={() => navigate('/meu-tcc')}>
              Cadastrar TCC
            </Button>
          </div>
        </Card>
      ) : (
        <>
          <section className="hero-tcc" aria-label="Meu TCC">
            <div className="d-flex justify-content-between align-items-start gap-3 flex-wrap">
              <span className="eyebrow">Meu TCC</span>
              <Badge variant={varianteStatusTcc[tcc.status]}>{rotuloStatusTcc[tcc.status]}</Badge>
            </div>
            <h2 className="hero-tcc-titulo">{tcc.titulo}</h2>
            <p className="hero-tcc-meta mb-0">
              Orientação: <strong>{orientacao.orientador}</strong>
              {orientacao.coorientador && (
                <>
                  {' · '}Coorientação: <strong>{orientacao.coorientador}</strong>
                </>
              )}
            </p>

            <ol className="stepper-container list-unstyled mb-0" aria-label="Etapas do TCC">
              <li className="stepper-trilho" aria-hidden="true" />
              {etapas.map((etapa, i) => {
                const concluida = i < indiceAtual;
                const ativa = i === indiceAtual;
                return (
                  <li className="stepper-step" key={etapa} aria-current={ativa ? 'step' : undefined}>
                    <div className={`stepper-circle ${concluida ? 'completed' : ativa ? 'active' : 'pending'}`}>
                      {concluida ? <Icon name="check-lg" label="Concluída" /> : String(i + 1).padStart(2, '0')}
                    </div>
                    <span className={`stepper-label ${ativa ? 'active' : concluida ? 'concluida' : ''}`}>{etapa}</span>
                  </li>
                );
              })}
            </ol>
          </section>

          {proximaAcao && (
            <section className="proxima-acao" aria-label="Próxima ação">
              <span className="acao-icone">
                <Icon name="arrow-right" />
              </span>
              <span className="acao-corpo">
                <span className="eyebrow">Próxima ação</span>
                <strong>{proximaAcao.titulo}</strong>
                <span className="text-secondary small">{proximaAcao.descricao}</span>
              </span>
              {proximaAcao.rota && proximaAcao.botao && (
                <Link to={proximaAcao.rota} className="btn btn-primary btn-sm">
                  {proximaAcao.botao}
                </Link>
              )}
            </section>
          )}

          <div className="row g-3 mb-4">
            <div className="col-12 col-md-4">
              <div className="prazo-card">
                <span className="eyebrow">Prazo pré-banca</span>
                <div className="prazo-numero numeral">
                  {periodo ? formatarData(periodo.prazoEnvioPreBanca) : '—'}
                </div>
                <span className={`status-linha mt-auto ${statusPdf.classe}`}>
                  <Icon name={statusPdf.icone} />
                  {statusPdf.texto}
                </span>
                {tcc.status === 'EM_ANDAMENTO' && (
                  <div className="mt-3">
                    <Button variant="outline-primary" size="sm" onClick={() => navigate('/envio-pdf')}>
                      Enviar PDF
                    </Button>
                  </div>
                )}
              </div>
            </div>

            <div className="col-12 col-md-4">
              <div className="prazo-card">
                <span className="eyebrow">Janela de agendamento</span>
                <div className="prazo-numero numeral">
                  {periodo
                    ? `${formatarData(periodo.inicioAgendamento).slice(0, 5)}–${formatarData(periodo.fimAgendamento).slice(0, 5)}`
                    : '—'}
                </div>
                <div className="mt-auto">
                  <Button
                    variant="primary"
                    size="sm"
                    disabled={tcc.status !== 'APTO_BANCA'}
                    onClick={() => navigate('/solicitar-banca')}
                  >
                    Solicitar banca
                    <Icon name="arrow-right" className="ms-2" />
                  </Button>
                  {tcc.status === 'EM_ANDAMENTO' && (
                    <div className="small text-muted mt-2">Disponível após a aprovação do PDF.</div>
                  )}
                </div>
              </div>
            </div>

            <div className="col-12 col-md-4">
              <div className="prazo-card">
                <span className="eyebrow">Prazo versão final</span>
                <div className="prazo-numero numeral">
                  {periodo ? formatarData(periodo.prazoEnvioVersaoFinal) : '—'}
                </div>
                <span className="text-muted small mt-auto">Após a defesa</span>
              </div>
            </div>
          </div>
        </>
      )}

      <Card title="Notificações recentes">
        {notificacoes.length === 0 ? (
          <p className="text-muted small mb-0">Nenhuma notificação por enquanto.</p>
        ) : (
          <ul className="lista-notificacoes">
            {notificacoes.slice(0, 5).map((n) => (
              <ItemNotificacao key={n.id} notificacao={n} aoMarcarComoLida={marcarComoLida} />
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
