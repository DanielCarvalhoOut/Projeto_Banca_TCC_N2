import { useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import Alert from '../components/Alert';
import Badge from '../components/Badge';
import BotaoIcone from '../components/BotaoIcone';
import Button from '../components/Button';
import Card from '../components/Card';
import Carregando from '../components/Carregando';
import Icon from '../components/Icon';
import PageHeader from '../components/PageHeader';
import Select from '../components/Select';
import Table, { type Column } from '../components/Table';
import TextArea from '../components/TextArea';
import ZonaUpload from '../components/ZonaUpload';
import { useAuth } from '../context/AuthContext';
import type { ArquivoTcc, TipoArquivoTcc } from '../models/ArquivoTcc';
import type { Tcc } from '../models/Tcc';
import { alunoService } from '../services/alunoService';
import { arquivoService } from '../services/arquivoService';
import { notificacaoService } from '../services/notificacaoService';
import { professorService } from '../services/professorService';
import { tccService } from '../services/tccService';
import {
  formatarDataHora,
  formatarTamanho,
  rotuloStatusArquivo,
  rotuloTipoArquivo,
  varianteStatusArquivo,
} from '../utils/formatadores';

const TAMANHO_MAXIMO = 20 * 1024 * 1024;

const opcoesTipo: { value: TipoArquivoTcc; label: string }[] = [
  { value: 'PRE_BANCA', label: 'Pré-banca — versão para a banca' },
  { value: 'VERSAO_CORRIGIDA', label: 'Versão corrigida — correções solicitadas' },
  { value: 'VERSAO_FINAL', label: 'Versão final — após a defesa aprovada' },
];

function validarArquivo(arquivo: File): string | null {
  const ehPdf = arquivo.type === 'application/pdf' || arquivo.name.toLowerCase().endsWith('.pdf');
  if (!ehPdf) return 'Formato inválido. Envie apenas arquivos PDF (.pdf).';
  if (arquivo.size > TAMANHO_MAXIMO) {
    return `O arquivo tem ${formatarTamanho(arquivo.size)} e excede o limite de 20 MB.`;
  }
  return null;
}

async function calcularHash(arquivo: File): Promise<string> {
  const buffer = await arquivo.arrayBuffer();
  const digest = await crypto.subtle.digest('SHA-256', buffer);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export default function EnvioPdf() {
  const { user } = useAuth();

  const [tcc, setTcc] = useState<Tcc | null>(null);
  const [arquivos, setArquivos] = useState<ArquivoTcc[]>([]);
  const [tipo, setTipo] = useState<TipoArquivoTcc>('PRE_BANCA');
  const [observacao, setObservacao] = useState('');
  const [arquivo, setArquivo] = useState<File | null>(null);
  const [erroArquivo, setErroArquivo] = useState<string | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [enviando, setEnviando] = useState(false);
  const [mensagem, setMensagem] = useState<{ tipo: 'success' | 'danger'; texto: string } | null>(null);

  const carregarArquivos = async (tccId: number) => {
    setArquivos(await arquivoService.listarPorTccId(tccId));
  };

  useEffect(() => {
    if (!user) return;

    const carregar = async () => {
      setCarregando(true);
      try {
        const aluno = await alunoService.buscarPorUsuarioId(user.id);
        if (!aluno) return;
        const tccs = await tccService.buscarPorAlunoId(aluno.id);
        if (tccs.length === 0) return;
        setTcc(tccs[0]);
        await carregarArquivos(tccs[0].id);
      } catch {
        setMensagem({ tipo: 'danger', texto: 'Não foi possível carregar o histórico de versões.' });
      } finally {
        setCarregando(false);
      }
    };

    carregar();
  }, [user]);

  const selecionar = (selecionado: File | undefined) => {
    setMensagem(null);
    if (!selecionado) return;
    const erro = validarArquivo(selecionado);
    setErroArquivo(erro);
    setArquivo(erro ? null : selecionado);
  };

  const enviar = async (e: FormEvent) => {
    e.preventDefault();
    setMensagem(null);
    if (!tcc || !user) return;
    if (!arquivo) {
      setErroArquivo('Selecione o arquivo PDF que será enviado.');
      return;
    }
    if (arquivos.some((a) => a.status === 'PENDENTE')) {
      setMensagem({
        tipo: 'danger',
        texto: 'Já existe uma versão aguardando a análise do orientador. Aguarde a resposta antes de enviar outra.',
      });
      return;
    }

    setEnviando(true);
    try {
      const versao = arquivos.reduce((maior, a) => Math.max(maior, a.versao), 0) + 1;
      await arquivoService.criar({
        tccId: tcc.id,
        enviadoPor: user.id,
        tipo,
        versao,
        nomeOriginal: arquivo.name,
        caminhoStorage: `/uploads/tcc_${tcc.id}_v${versao}.pdf`,
        mimeType: 'application/pdf',
        tamanhoBytes: arquivo.size,
        hashSha256: await calcularHash(arquivo),
        enviadoEm: new Date().toISOString(),
        status: 'PENDENTE',
        observacao: observacao.trim(),
      });
      await carregarArquivos(tcc.id);
      await professorService
        .buscarPorId(tcc.orientadorId)
        .then((orientador) =>
          notificacaoService.criar({
            usuarioId: orientador.usuarioId,
            tipo: 'ENVIO_ARQUIVO',
            mensagem: `${user.nome} enviou o PDF ${rotuloTipoArquivo[tipo]} (v${versao}) de "${tcc.titulo}" para sua análise.`,
            lida: false,
            enviadaEm: new Date().toISOString(),
          })
        )
        .catch(() => undefined);
      setMensagem({ tipo: 'success', texto: `Versão v${versao} enviada para análise do orientador.` });
      setArquivo(null);
      setObservacao('');
    } catch {
      setMensagem({ tipo: 'danger', texto: 'Falha ao registrar o envio. Tente novamente.' });
    } finally {
      setEnviando(false);
    }
  };

  const colunas: Column<ArquivoTcc>[] = [
    { header: 'Versão', render: (a) => <span className="fw-semibold">v{a.versao}</span> },
    { header: 'Tipo', render: (a) => <span className="text-nowrap">{rotuloTipoArquivo[a.tipo]}</span> },
    {
      header: 'Enviado em',
      render: (a) => {
        const [data, hora] = formatarDataHora(a.enviadoEm).split(', ');
        return (
          <span className="d-flex flex-column text-nowrap">
            <span>{data}</span>
            <span className="small text-secondary">{hora}</span>
          </span>
        );
      },
    },
    { header: 'Tamanho', render: (a) => <span className="text-nowrap">{formatarTamanho(a.tamanhoBytes)}</span> },
    {
      header: 'Status e observação',
      render: (a) => (
        <div className="historico-status">
          <Badge variant={varianteStatusArquivo[a.status]}>{rotuloStatusArquivo[a.status]}</Badge>
          {a.observacao && <span className="historico-observacao">{a.observacao}</span>}
        </div>
      ),
    },
  ];

  if (carregando) {
    return <Carregando />;
  }

  if (!tcc) {
    return (
      <div>
        <PageHeader eyebrow="Área do aluno · 02" title="Envio do PDF" />
        <Alert variant="warning">
          Você ainda não cadastrou seu TCC. <Link to="/meu-tcc">Cadastre o TCC</Link> antes de enviar o PDF.
        </Alert>
      </div>
    );
  }

  const aprovada = arquivos.find((a) => a.status === 'APROVADO_ORIENTADOR');

  return (
    <div>
      <PageHeader eyebrow="Área do aluno · 02" title="Envio do PDF" subtitle={tcc.titulo} />

      {mensagem && (
        <Alert variant={mensagem.tipo} onClose={() => setMensagem(null)}>
          {mensagem.texto}
        </Alert>
      )}

      <div className="row g-4">
        <div className="col-12 col-xl-5">
          <Card>
            <form onSubmit={enviar} noValidate>
              <Select
                label="Tipo de envio"
                name="tipo"
                value={tipo}
                onChange={(e) => setTipo(e.target.value as TipoArquivoTcc)}
                options={opcoesTipo}
              />

              <ZonaUpload
                titulo="Arraste o PDF aqui"
                dica="ou clique para selecionar · somente .pdf · máx. 20 MB"
                erro={erroArquivo}
                aoSelecionar={selecionar}
              />

              {arquivo && (
                <div className="arquivo-chip my-3">
                  <span className="arquivo-chip-icone">
                    <Icon name="file-earmark-pdf" />
                  </span>
                  <div className="flex-grow-1 small">
                    <div className="fw-medium text-dark text-break">{arquivo.name}</div>
                    <div className="text-secondary">{formatarTamanho(arquivo.size)}</div>
                  </div>
                  <BotaoIcone icone="x-lg" rotulo="Remover arquivo" onClick={() => setArquivo(null)} />
                </div>
              )}

              <div className="mt-3">
                <TextArea
                  label="Observação para o orientador"
                  name="observacao"
                  rows={3}
                  value={observacao}
                  onChange={(e) => setObservacao(e.target.value)}
                  placeholder="Ex.: ajustei a seção de resultados conforme a reunião."
                />
              </div>

              <Button type="submit" variant="primary" className="w-100 py-2 fw-semibold" disabled={enviando}>
                {enviando ? 'Enviando...' : 'Enviar arquivo'}
              </Button>
            </form>
          </Card>
        </div>

        <div className="col-12 col-xl-7">
          <Card title="Histórico de versões">
            <Table columns={colunas} data={arquivos} />
            {aprovada?.hashSha256 && (
              <div className="callout callout-neutro mt-3 d-flex align-items-start gap-2 small">
                <Icon name="shield-check" className="fs-5" />
                <span className="text-break">
                  Hash SHA-256 da v{aprovada.versao}: <strong>{aprovada.hashSha256}</strong>. Este é o arquivo que
                  será avaliado pela banca.
                </span>
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
