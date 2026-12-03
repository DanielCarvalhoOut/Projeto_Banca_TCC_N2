import { useCallback, useEffect, useState } from 'react';
import Alert from '../../components/Alert';
import CampoBusca from '../../components/CampoBusca';
import CartaoResumo from '../../components/CartaoResumo';
import ModalConfirmacao from '../../components/ModalConfirmacao';
import PageHeader from '../../components/PageHeader';
import type { NovoPeriodoLetivo, PeriodoLetivo } from '../../models/PeriodoLetivo';
import type { Tcc } from '../../models/Tcc';
import { periodoService } from '../../services/periodoService';
import { tccService } from '../../services/tccService';
import { diasEntre, encontrarVigente, hojeIso, situacaoDoPeriodo } from '../../utils/periodos';
import PeriodoForm from './PeriodoForm';
import PeriodoTable, { type LinhaPeriodo } from './PeriodoTable';

interface Aviso {
  tipo: 'success' | 'danger';
  texto: string;
}

export default function Periodos() {
  const [periodos, setPeriodos] = useState<PeriodoLetivo[]>([]);
  const [tccs, setTccs] = useState<Tcc[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [busca, setBusca] = useState('');
  const [emEdicao, setEmEdicao] = useState<PeriodoLetivo | null>(null);
  const [versaoFormulario, setVersaoFormulario] = useState(0);
  const [salvando, setSalvando] = useState(false);
  const [paraExcluir, setParaExcluir] = useState<PeriodoLetivo | null>(null);
  const [excluindo, setExcluindo] = useState(false);
  const [aviso, setAviso] = useState<Aviso | null>(null);

  const carregar = useCallback(async () => {
    try {
      const [listaPeriodos, listaTccs] = await Promise.all([
        periodoService.listar({ _sort: 'descricao', _order: 'desc' }),
        tccService.listar(),
      ]);
      setPeriodos(listaPeriodos);
      setTccs(listaTccs);
    } catch {
      setAviso({ tipo: 'danger', texto: 'Não foi possível carregar os períodos. Verifique se a API está rodando.' });
    } finally {
      setCarregando(false);
    }
  }, []);

  useEffect(() => {
    carregar();
  }, [carregar]);

  const limparFormulario = () => {
    setEmEdicao(null);
    setVersaoFormulario((v) => v + 1);
  };

  const salvar = async (dados: NovoPeriodoLetivo) => {
    setSalvando(true);
    setAviso(null);
    try {
      if (emEdicao) {
        await periodoService.atualizar(emEdicao.id, dados);
        setAviso({ tipo: 'success', texto: `Período ${dados.descricao} atualizado.` });
      } else {
        await periodoService.criar(dados);
        setAviso({ tipo: 'success', texto: `Período ${dados.descricao} cadastrado.` });
      }
      limparFormulario();
      await carregar();
    } catch {
      setAviso({ tipo: 'danger', texto: 'Não foi possível salvar o período. Tente novamente.' });
    } finally {
      setSalvando(false);
    }
  };

  const pedirExclusao = async (periodo: PeriodoLetivo) => {
    setAviso(null);
    try {
      const ligados = await tccService.listarPorPeriodoId(periodo.id);
      if (ligados.length > 0) {
        setAviso({
          tipo: 'danger',
          texto: `O período ${periodo.descricao} não pode ser excluído: ele tem ${ligados.length} TCC(s) cadastrado(s).`,
        });
        return;
      }
      setParaExcluir(periodo);
    } catch {
      setAviso({ tipo: 'danger', texto: 'Não foi possível verificar os TCCs desse período.' });
    }
  };

  const confirmarExclusao = async () => {
    if (!paraExcluir) return;
    setExcluindo(true);
    try {
      await periodoService.excluir(paraExcluir.id);
      setAviso({ tipo: 'success', texto: `Período ${paraExcluir.descricao} excluído.` });
      if (emEdicao?.id === paraExcluir.id) limparFormulario();
      setParaExcluir(null);
      await carregar();
    } catch {
      setAviso({ tipo: 'danger', texto: 'Não foi possível excluir o período.' });
    } finally {
      setExcluindo(false);
    }
  };

  const hoje = hojeIso();
  const vigente = encontrarVigente(periodos, hoje);
  const linhas: LinhaPeriodo[] = periodos.map((p) => ({
    ...p,
    situacao: situacaoDoPeriodo(p, vigente, hoje),
    quantidadeTccs: tccs.filter((t) => t.periodoId === p.id).length,
  }));

  const termo = busca.trim().toLowerCase();
  const filtradas = linhas.filter((p) => !termo || p.descricao.toLowerCase().includes(termo));

  const tccsVigente = vigente ? tccs.filter((t) => t.periodoId === vigente.id).length : 0;
  const diasParaFecharAgenda =
    vigente && vigente.fimAgendamento >= hoje ? diasEntre(hoje, vigente.fimAgendamento) : 0;

  return (
    <div>
      <PageHeader
        eyebrow="Coordenação · Cadastros"
        title="Períodos letivos"
        subtitle={
          vigente
            ? `Período vigente: ${vigente.descricao}. Janelas de agendamento e prazos de envio do PDF.`
            : 'Janelas de agendamento e prazos de envio do PDF.'
        }
        actions={
          <CampoBusca
            id="busca-periodo"
            rotulo="Buscar período"
            valor={busca}
            aoMudar={setBusca}
            placeholder="Buscar por ano ou semestre"
          />
        }
      />

      <div className="grade-resumo mb-4">
        <CartaoResumo rotulo="Períodos cadastrados" valor={periodos.length} icone="calendar-range" atraso={0.05} />
        <CartaoResumo rotulo="TCCs no período vigente" valor={tccsVigente} icone="journal-text" atraso={0.12} />
        <CartaoResumo
          rotulo="Dias até fechar a agenda"
          valor={diasParaFecharAgenda}
          icone="clock"
          alerta={vigente !== null && diasParaFecharAgenda <= 3}
          atraso={0.19}
        />
      </div>

      {aviso && (
        <Alert variant={aviso.tipo} onClose={() => setAviso(null)}>
          {aviso.texto}
        </Alert>
      )}

      <div className="crud-grade">
        <PeriodoTable
          periodos={filtradas}
          total={periodos.length}
          busca={busca}
          carregando={carregando}
          idEmEdicao={emEdicao?.id}
          aoEditar={setEmEdicao}
          aoExcluir={pedirExclusao}
        />
        <PeriodoForm
          key={emEdicao ? `editar-${emEdicao.id}` : `novo-${versaoFormulario}`}
          periodo={emEdicao}
          periodos={periodos}
          salvando={salvando}
          aoSalvar={salvar}
          aoCancelar={limparFormulario}
        />
      </div>

      <ModalConfirmacao
        aberto={paraExcluir !== null}
        titulo="Excluir período"
        textoConfirmar="Excluir período"
        processando={excluindo}
        aoConfirmar={confirmarExclusao}
        aoCancelar={() => setParaExcluir(null)}
      >
        Excluir o período <strong>{paraExcluir?.descricao}</strong>? Essa ação não pode ser desfeita.
      </ModalConfirmacao>
    </div>
  );
}
