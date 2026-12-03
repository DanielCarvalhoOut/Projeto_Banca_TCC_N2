import { useEffect, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import Alert from '../components/Alert';
import Badge from '../components/Badge';
import Button from '../components/Button';
import Carregando from '../components/Carregando';
import Icon from '../components/Icon';
import Interruptor from '../components/Interruptor';
import PageHeader from '../components/PageHeader';
import { useAuth } from '../context/AuthContext';
import type { AtaBanca as Ata } from '../models/AtaBanca';
import type { Avaliacao } from '../models/Avaliacao';
import type { Banca } from '../models/Banca';
import type { MembroBanca, PapelMembroBanca } from '../models/MembroBanca';
import type { Professor } from '../models/Professor';
import type { Tcc } from '../models/Tcc';
import { alunoService } from '../services/alunoService';
import { ataService } from '../services/ataService';
import { avaliacaoService } from '../services/avaliacaoService';
import { bancaService } from '../services/bancaService';
import { cursoService } from '../services/cursoService';
import { membroBancaService } from '../services/membroBancaService';
import { professorService } from '../services/professorService';
import { salaService } from '../services/salaService';
import { tccService } from '../services/tccService';
import { usuarioService } from '../services/usuarioService';
import { formatarData, formatarDataHora, rotuloResultado, rotuloTitulacao, varianteResultado } from '../utils/formatadores';

interface MembroDaAta {
  membro: MembroBanca;
  professor: Professor | undefined;
  nome: string;
  avaliacao: Avaliacao | undefined;
}

interface DadosAta {
  banca: Banca;
  tcc: Tcc;
  alunoNome: string;
  matricula: string;
  cursoNome: string;
  orientadorNome: string;
  local: string;
  membros: MembroDaAta[];
  ata: Ata | null;
}

const ordemPapel: Record<PapelMembroBanca, number> = { PRESIDENTE: 0, AVALIADOR: 1, SUPLENTE: 2 };

const rotuloPapel: Record<PapelMembroBanca, string> = {
  PRESIDENTE: 'Presidente',
  AVALIADOR: 'Avaliador',
  SUPLENTE: 'Suplente',
};

function formatarNota(nota: number | null | undefined): string {
  return nota === null || nota === undefined ? '—' : nota.toFixed(2).replace('.', ',');
}

function dataPorExtenso(iso: string): string {
  return new Date(iso).toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' });
}

function horaDe(iso: string): string {
  return new Date(iso).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
}

export default function AtaBanca() {
  const { bancaId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const ehCoordenador = user?.perfil === 'COORDENADOR';

  const [dados, setDados] = useState<DadosAta | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');
  const [salvando, setSalvando] = useState(false);

  useEffect(() => {
    const id = Number(bancaId);
    if (!user || !Number.isInteger(id)) {
      setErro('Banca não encontrada.');
      setCarregando(false);
      return;
    }

    const carregar = async () => {
      try {
        const banca = await bancaService.buscarPorId(id);
        const [tcc, membros, atas, professores, usuarios] = await Promise.all([
          tccService.buscarPorId(banca.tccId),
          membroBancaService.listarPorBancaId(banca.id),
          ataService.listarPorBancaId(banca.id),
          professorService.listar(),
          usuarioService.listar(),
        ]);

        if (user.perfil === 'PROFESSOR') {
          const professorLogado = professores.find((p) => p.usuarioId === user.id);
          const participa =
            membros.some((m) => m.professorId === professorLogado?.id) || tcc.orientadorId === professorLogado?.id;
          if (!participa) {
            setErro('Você só pode ver a ata das bancas de que participa.');
            return;
          }
        }

        const [aluno, sala, avaliacoes] = await Promise.all([
          alunoService.buscarPorId(tcc.alunoId),
          banca.salaId !== undefined ? salaService.buscarPorId(banca.salaId) : Promise.resolve(null),
          Promise.all(membros.map((m) => avaliacaoService.listarPorMembroBancaId(m.id))).then((l) => l.flat()),
        ]);
        const curso = await cursoService.buscarPorId(aluno.cursoId);

        const nomeDoProfessor = (professorId: number) => {
          const professor = professores.find((p) => p.id === professorId);
          return usuarios.find((u) => u.id === professor?.usuarioId)?.nome ?? `Professor ${professorId}`;
        };

        let local = 'A definir';
        if (banca.modalidade === 'REMOTA') local = 'Videoconferência';
        else if (sala) local = `${sala.nome} – ${sala.bloco}${banca.modalidade === 'HIBRIDA' ? ' e videoconferência' : ''}`;

        setDados({
          banca,
          tcc,
          alunoNome: usuarios.find((u) => u.id === aluno.usuarioId)?.nome ?? 'Aluno',
          matricula: aluno.matricula,
          cursoNome: curso.nome,
          orientadorNome: nomeDoProfessor(tcc.orientadorId),
          local,
          membros: membros
            .slice()
            .sort((a, b) => ordemPapel[a.papel] - ordemPapel[b.papel])
            .map((m) => ({
              membro: m,
              professor: professores.find((p) => p.id === m.professorId),
              nome: nomeDoProfessor(m.professorId),
              avaliacao: avaliacoes.find((a) => a.membroBancaId === m.id),
            })),
          ata: atas[0] ?? null,
        });
      } catch (falha) {
        const naoEncontrada = falha instanceof Error && falha.message.startsWith('Erro 404');
        setErro(
          naoEncontrada ? 'Banca não encontrada.' : 'Não foi possível carregar a ata. Verifique se a API está rodando.'
        );
      } finally {
        setCarregando(false);
      }
    };

    carregar();
  }, [bancaId, user]);

  const registrarAta = async (): Promise<Ata | null> => {
    if (!dados) return null;
    if (dados.ata) return dados.ata;
    const nova = await ataService.criar({
      bancaId: dados.banca.id,
      caminhoPdf: `/atas/ata_banca_${dados.banca.id}.pdf`,
      geradaEm: new Date().toISOString().slice(0, 19),
      assinada: false,
    });
    setDados({ ...dados, ata: nova });
    return nova;
  };

  const imprimir = async () => {
    setSalvando(true);
    setErro('');
    try {
      await registrarAta();
      window.setTimeout(() => window.print(), 50);
    } catch {
      setErro('Não foi possível registrar a ata.');
    } finally {
      setSalvando(false);
    }
  };

  const alternarAssinada = async (assinada: boolean) => {
    if (!dados) return;
    setSalvando(true);
    setErro('');
    try {
      const ata = await registrarAta();
      if (!ata) return;
      const atualizada = await ataService.atualizar(ata.id, { assinada });
      setDados((atual) => (atual ? { ...atual, ata: atualizada } : atual));
    } catch {
      setErro('Não foi possível atualizar a ata.');
    } finally {
      setSalvando(false);
    }
  };

  if (carregando) return <Carregando />;

  const voltar = (
    <Button
      variant="outline-secondary"
      onClick={() => (location.key === 'default' ? navigate('/agenda-bancas') : navigate(-1))}
    >
      Voltar
    </Button>
  );

  if (!dados) {
    return (
      <div>
        <PageHeader eyebrow="Banca" title="Ata da banca" actions={voltar} />
        <Alert variant="danger">{erro || 'Banca não encontrada.'}</Alert>
      </div>
    );
  }

  const { banca, tcc, membros, ata } = dados;
  const titulares = membros.filter((m) => m.membro.papel !== 'SUPLENTE');
  const realizada = banca.status === 'REALIZADA' && banca.resultado;

  return (
    <div>
      <PageHeader
        eyebrow="Banca"
        title="Ata da banca"
        subtitle={tcc.titulo}
        actions={
          <div className="d-flex flex-wrap gap-2 nao-imprimir">
            {voltar}
            {realizada && (
              <Button variant="primary" onClick={imprimir} disabled={salvando}>
                <Icon name="printer" className="me-1" />
                Imprimir ou salvar PDF
              </Button>
            )}
          </div>
        }
      />

      {erro && (
        <Alert variant="danger" onClose={() => setErro('')}>
          {erro}
        </Alert>
      )}

      {!realizada ? (
        <Alert variant="warning">A ata fica disponível depois que todos os membros titulares registram a avaliação.</Alert>
      ) : (
        <>
          <div className="ata-situacao nao-imprimir">
            <span className="text-secondary small">
              {ata ? `Ata registrada em ${formatarDataHora(ata.geradaEm)}.` : 'A ata ainda não foi registrada.'}
            </span>
            {ehCoordenador ? (
              <Interruptor rotulo="Ata assinada" ligado={ata?.assinada ?? false} aoAlternar={alternarAssinada} />
            ) : (
              ata && <Badge variant={ata.assinada ? 'aprovado' : 'solicitada'}>{ata.assinada ? 'Assinada' : 'Aguardando assinatura'}</Badge>
            )}
          </div>

          <article className="ata-documento">
            <header className="ata-cabecalho">
              <span className="ata-sigla">BancaTCC</span>
              <h2>Ata de defesa de Trabalho de Conclusão de Curso</h2>
              <span>{dados.cursoNome}</span>
            </header>

            <dl className="ata-dados">
              <div>
                <dt>Data</dt>
                <dd>{formatarData(banca.dataHoraInicio)}</dd>
              </div>
              <div>
                <dt>Horário</dt>
                <dd>
                  {horaDe(banca.dataHoraInicio)} · {banca.duracaoMinutos} min
                </dd>
              </div>
              <div>
                <dt>Local</dt>
                <dd>{dados.local}</dd>
              </div>
              <div>
                <dt>Aluno</dt>
                <dd>{dados.alunoNome}</dd>
              </div>
            </dl>

            <p className="ata-texto">
              Aos {dataPorExtenso(banca.dataHoraInicio)}, às {horaDe(banca.dataHoraInicio)}, reuniu-se a banca examinadora para avaliar o trabalho <strong>“{tcc.titulo}”</strong>, de autoria de{' '}
              <strong>{dados.alunoNome}</strong> (matrícula {dados.matricula}), sob orientação de {dados.orientadorNome}.
              Após a apresentação e a arguição, cada membro titular atribuiu sua nota e registrou seu parecer, conforme
              abaixo.
            </p>

            <table className="ata-tabela">
              <thead>
                <tr>
                  <th>Membro</th>
                  <th>Função</th>
                  <th>Nota</th>
                  <th>Parecer</th>
                </tr>
              </thead>
              <tbody>
                {membros.map(({ membro, professor, nome, avaliacao }) => (
                  <tr key={membro.id}>
                    <td>
                      <strong>{nome}</strong>
                      {professor && (
                        <span className="ata-detalhe">
                          {rotuloTitulacao[professor.titulacao]}
                          {professor.externo ? ` · ${professor.instituicaoOrigem}` : ''}
                        </span>
                      )}
                    </td>
                    <td>{rotuloPapel[membro.papel]}</td>
                    <td className="ata-nota">{membro.papel === 'SUPLENTE' ? '—' : formatarNota(avaliacao?.nota)}</td>
                    <td>
                      {membro.papel === 'SUPLENTE' ? (
                        <span className="ata-detalhe">Não atuou como titular.</span>
                      ) : (
                        <>
                          {avaliacao?.parecer ?? '—'}
                          {avaliacao?.exigirCorrecoes && <span className="ata-detalhe">Solicitou correções.</span>}
                        </>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="ata-resultado">
              <div>
                <span className="ata-rotulo">Nota final</span>
                <strong className="ata-nota-final">{formatarNota(banca.notaFinal)}</strong>
              </div>
              <div>
                <span className="ata-rotulo">Resultado</span>
                {banca.resultado && (
                  <Badge variant={varianteResultado[banca.resultado]}>{rotuloResultado[banca.resultado]}</Badge>
                )}
              </div>
              {banca.prazoCorrecoes && (
                <div>
                  <span className="ata-rotulo">Prazo para correções</span>
                  <strong>{formatarData(banca.prazoCorrecoes)}</strong>
                </div>
              )}
            </div>

            <p className="ata-texto">
              A nota final corresponde à média das notas dos membros titulares. Nada mais havendo a tratar, foi lavrada a
              presente ata, que vai assinada pelos membros da banca.
            </p>

            <div className="ata-assinaturas">
              {titulares.map(({ membro, nome }) => (
                <div key={membro.id} className="ata-assinatura">
                  <span className="ata-linha" />
                  <span>{nome}</span>
                  <span className="ata-detalhe">{rotuloPapel[membro.papel]}</span>
                </div>
              ))}
            </div>
          </article>
        </>
      )}
    </div>
  );
}
