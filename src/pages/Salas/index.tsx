import { useCallback, useEffect, useState } from 'react';
import Alert from '../../components/Alert';
import CampoBusca from '../../components/CampoBusca';
import CartaoResumo from '../../components/CartaoResumo';
import ModalConfirmacao from '../../components/ModalConfirmacao';
import PageHeader from '../../components/PageHeader';
import type { NovaSala, Sala } from '../../models/Sala';
import { bancaService } from '../../services/bancaService';
import { salaService } from '../../services/salaService';
import SalaForm from './SalaForm';
import SalaTable from './SalaTable';

interface Aviso {
  tipo: 'success' | 'danger';
  texto: string;
}

export default function Salas() {
  const [salas, setSalas] = useState<Sala[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [busca, setBusca] = useState('');
  const [emEdicao, setEmEdicao] = useState<Sala | null>(null);
  const [versaoFormulario, setVersaoFormulario] = useState(0);
  const [salvando, setSalvando] = useState(false);
  const [paraExcluir, setParaExcluir] = useState<Sala | null>(null);
  const [excluindo, setExcluindo] = useState(false);
  const [aviso, setAviso] = useState<Aviso | null>(null);

  const carregar = useCallback(async () => {
    try {
      setSalas(await salaService.listar({ _sort: 'nome', _order: 'asc' }));
    } catch {
      setAviso({ tipo: 'danger', texto: 'Não foi possível carregar as salas. Verifique se a API está rodando.' });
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

  const salvar = async (dados: NovaSala) => {
    setSalvando(true);
    setAviso(null);
    try {
      if (emEdicao) {
        await salaService.atualizar(emEdicao.id, dados);
        setAviso({ tipo: 'success', texto: `Sala "${dados.nome}" atualizada.` });
      } else {
        await salaService.criar(dados);
        setAviso({ tipo: 'success', texto: `Sala "${dados.nome}" cadastrada.` });
      }
      limparFormulario();
      await carregar();
    } catch {
      setAviso({ tipo: 'danger', texto: 'Não foi possível salvar a sala. Tente novamente.' });
    } finally {
      setSalvando(false);
    }
  };

  const pedirExclusao = async (sala: Sala) => {
    setAviso(null);
    try {
      const bancas = await bancaService.listarPorSalaId(sala.id);
      if (bancas.length > 0) {
        setAviso({
          tipo: 'danger',
          texto: `A sala "${sala.nome}" não pode ser excluída: ela está ligada a ${bancas.length} banca(s).`,
        });
        return;
      }
      setParaExcluir(sala);
    } catch {
      setAviso({ tipo: 'danger', texto: 'Não foi possível verificar as bancas dessa sala.' });
    }
  };

  const confirmarExclusao = async () => {
    if (!paraExcluir) return;
    setExcluindo(true);
    try {
      await salaService.excluir(paraExcluir.id);
      setAviso({ tipo: 'success', texto: `Sala "${paraExcluir.nome}" excluída.` });
      if (emEdicao?.id === paraExcluir.id) limparFormulario();
      setParaExcluir(null);
      await carregar();
    } catch {
      setAviso({ tipo: 'danger', texto: 'Não foi possível excluir a sala.' });
    } finally {
      setExcluindo(false);
    }
  };

  const termo = busca.trim().toLowerCase();
  const filtradas = salas.filter(
    (s) => !termo || s.nome.toLowerCase().includes(termo) || s.bloco.toLowerCase().includes(termo)
  );

  return (
    <div>
      <PageHeader
        eyebrow="Coordenação · Cadastros"
        title="Salas"
        subtitle="Capacidade e recursos das salas usadas nas defesas presenciais."
        actions={
          <CampoBusca
            id="busca-sala"
            rotulo="Buscar sala"
            valor={busca}
            aoMudar={setBusca}
            placeholder="Buscar por nome ou bloco"
          />
        }
      />

      <div className="grade-resumo mb-4">
        <CartaoResumo rotulo="Salas cadastradas" valor={salas.length} icone="building" atraso={0.05} />
        <CartaoResumo
          rotulo="Com projetor"
          valor={salas.filter((s) => s.possuiProjetor).length}
          icone="projector"
          atraso={0.12}
        />
        <CartaoResumo
          rotulo="Lugares no total"
          valor={salas.reduce((total, s) => total + s.capacidade, 0)}
          icone="people"
          atraso={0.19}
        />
      </div>

      {aviso && (
        <Alert variant={aviso.tipo} onClose={() => setAviso(null)}>
          {aviso.texto}
        </Alert>
      )}

      <div className="crud-grade">
        <SalaTable
          salas={filtradas}
          total={salas.length}
          busca={busca}
          carregando={carregando}
          idEmEdicao={emEdicao?.id}
          aoEditar={setEmEdicao}
          aoExcluir={pedirExclusao}
        />
        <SalaForm
          key={emEdicao ? `editar-${emEdicao.id}` : `nova-${versaoFormulario}`}
          sala={emEdicao}
          salas={salas}
          salvando={salvando}
          aoSalvar={salvar}
          aoCancelar={limparFormulario}
        />
      </div>

      <ModalConfirmacao
        aberto={paraExcluir !== null}
        titulo="Excluir sala"
        textoConfirmar="Excluir sala"
        processando={excluindo}
        aoConfirmar={confirmarExclusao}
        aoCancelar={() => setParaExcluir(null)}
      >
        Excluir a sala <strong>{paraExcluir?.nome}</strong>? Essa ação não pode ser desfeita.
      </ModalConfirmacao>
    </div>
  );
}
