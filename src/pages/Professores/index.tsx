import { useCallback, useEffect, useState } from 'react';
import Alert from '../../components/Alert';
import CampoBusca from '../../components/CampoBusca';
import CartaoResumo from '../../components/CartaoResumo';
import ModalConfirmacao from '../../components/ModalConfirmacao';
import PageHeader from '../../components/PageHeader';
import type { Professor } from '../../models/Professor';
import type { Tcc } from '../../models/Tcc';
import type { Usuario } from '../../models/Usuario';
import { disponibilidadeService } from '../../services/disponibilidadeService';
import { membroBancaService } from '../../services/membroBancaService';
import { professorService } from '../../services/professorService';
import { tccService } from '../../services/tccService';
import { usuarioService } from '../../services/usuarioService';
import ProfessorForm, { type DadosProfessor } from './ProfessorForm';
import ProfessorTable, { type LinhaProfessor } from './ProfessorTable';

interface Aviso {
  tipo: 'success' | 'danger';
  texto: string;
}

const SENHA_INICIAL = '123';

function separarDados(dados: DadosProfessor) {
  const { nome, email, ...professor } = dados;
  return { usuario: { nome, email }, professor };
}

export default function Professores() {
  const [professores, setProfessores] = useState<Professor[]>([]);
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [tccs, setTccs] = useState<Tcc[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [busca, setBusca] = useState('');
  const [emEdicao, setEmEdicao] = useState<LinhaProfessor | null>(null);
  const [versaoFormulario, setVersaoFormulario] = useState(0);
  const [salvando, setSalvando] = useState(false);
  const [paraExcluir, setParaExcluir] = useState<LinhaProfessor | null>(null);
  const [excluindo, setExcluindo] = useState(false);
  const [aviso, setAviso] = useState<Aviso | null>(null);

  const carregar = useCallback(async () => {
    try {
      const [listaProfessores, listaUsuarios, listaTccs] = await Promise.all([
        professorService.listar(),
        usuarioService.listar(),
        tccService.listar(),
      ]);
      setProfessores(listaProfessores);
      setUsuarios(listaUsuarios);
      setTccs(listaTccs);
    } catch {
      setAviso({ tipo: 'danger', texto: 'Não foi possível carregar os professores. Verifique se a API está rodando.' });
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

  const cadastrar = async (dados: DadosProfessor) => {
    const { usuario, professor } = separarDados(dados);
    const novoUsuario = await usuarioService.criar({
      ...usuario,
      senha: SENHA_INICIAL,
      perfil: 'PROFESSOR',
      ativo: true,
      criadoEm: new Date().toISOString().slice(0, 19),
    });
    try {
      await professorService.criar({ ...professor, usuarioId: novoUsuario.id });
    } catch (erro) {
      await usuarioService.excluir(novoUsuario.id);
      throw erro;
    }
  };

  const salvar = async (dados: DadosProfessor) => {
    setSalvando(true);
    setAviso(null);
    try {
      if (emEdicao) {
        const { usuario, professor } = separarDados(dados);
        await usuarioService.atualizar(emEdicao.usuarioId, usuario);
        await professorService.atualizar(emEdicao.id, professor);
        setAviso({ tipo: 'success', texto: `Professor "${dados.nome}" atualizado.` });
      } else {
        await cadastrar(dados);
        setAviso({ tipo: 'success', texto: `Professor "${dados.nome}" cadastrado. A senha inicial é ${SENHA_INICIAL}.` });
      }
      limparFormulario();
      await carregar();
    } catch {
      setAviso({ tipo: 'danger', texto: 'Não foi possível salvar o professor. Tente novamente.' });
    } finally {
      setSalvando(false);
    }
  };

  const pedirExclusao = async (professor: LinhaProfessor) => {
    setAviso(null);
    try {
      const [orientados, coorientados, participacoes] = await Promise.all([
        tccService.listarPorOrientadorId(professor.id),
        tccService.listarPorCoorientadorId(professor.id),
        membroBancaService.listarPorProfessorId(professor.id),
      ]);
      const vinculos = [
        orientados.length > 0 && `orienta ${orientados.length} TCC(s)`,
        coorientados.length > 0 && `coorienta ${coorientados.length} TCC(s)`,
        participacoes.length > 0 && `participa de ${participacoes.length} banca(s)`,
      ].filter((v): v is string => typeof v === 'string');
      if (vinculos.length > 0) {
        setAviso({
          tipo: 'danger',
          texto: `${professor.nome} não pode ser excluído: ${vinculos.join(', ')}.`,
        });
        return;
      }
      setParaExcluir(professor);
    } catch {
      setAviso({ tipo: 'danger', texto: 'Não foi possível verificar os vínculos desse professor.' });
    }
  };

  const confirmarExclusao = async () => {
    if (!paraExcluir) return;
    setExcluindo(true);
    try {
      const disponibilidades = await disponibilidadeService.listarPorProfessorId(paraExcluir.id);
      await Promise.all(disponibilidades.map((d) => disponibilidadeService.excluir(d.id)));
      await professorService.excluir(paraExcluir.id);
      await usuarioService.excluir(paraExcluir.usuarioId);
      setAviso({ tipo: 'success', texto: `Professor "${paraExcluir.nome}" excluído.` });
      if (emEdicao?.id === paraExcluir.id) limparFormulario();
      setParaExcluir(null);
      await carregar();
    } catch {
      setAviso({ tipo: 'danger', texto: 'Não foi possível excluir o professor.' });
    } finally {
      setExcluindo(false);
    }
  };

  const linhas: LinhaProfessor[] = professores
    .map((p) => {
      const usuario = usuarios.find((u) => u.id === p.usuarioId);
      return {
        ...p,
        nome: usuario?.nome ?? `Professor ${p.id}`,
        email: usuario?.email ?? '—',
        orientacoes: tccs.filter((t) => t.orientadorId === p.id || t.coorientadorId === p.id).length,
      };
    })
    .sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));

  const termo = busca.trim().toLowerCase();
  const filtradas = linhas.filter(
    (p) =>
      !termo ||
      p.nome.toLowerCase().includes(termo) ||
      p.areaAtuacao.toLowerCase().includes(termo) ||
      p.siape.includes(termo)
  );

  const emailsEmUso = usuarios
    .filter((u) => u.id !== emEdicao?.usuarioId)
    .map((u) => u.email.toLowerCase());
  const siapesEmUso = professores
    .filter((p) => p.id !== emEdicao?.id && p.siape)
    .map((p) => p.siape);

  return (
    <div>
      <PageHeader
        eyebrow="Coordenação · Cadastros"
        title="Professores"
        subtitle="Orientadores e membros de banca, internos e convidados de outras instituições."
        actions={
          <CampoBusca
            id="busca-professor"
            rotulo="Buscar professor"
            valor={busca}
            aoMudar={setBusca}
            placeholder="Nome, área ou SIAPE"
          />
        }
      />

      <div className="grade-resumo mb-4">
        <CartaoResumo rotulo="Professores" valor={professores.length} icone="person-badge" atraso={0.05} />
        <CartaoResumo
          rotulo="Doutores"
          valor={professores.filter((p) => p.titulacao === 'DOUTOR').length}
          icone="mortarboard"
          atraso={0.12}
        />
        <CartaoResumo
          rotulo="Externos"
          valor={professores.filter((p) => p.externo).length}
          icone="globe"
          atraso={0.19}
        />
      </div>

      {aviso && (
        <Alert variant={aviso.tipo} onClose={() => setAviso(null)}>
          {aviso.texto}
        </Alert>
      )}

      <div className="crud-grade">
        <ProfessorTable
          professores={filtradas}
          total={professores.length}
          busca={busca}
          carregando={carregando}
          idEmEdicao={emEdicao?.id}
          aoEditar={setEmEdicao}
          aoExcluir={pedirExclusao}
        />
        <ProfessorForm
          key={emEdicao ? `editar-${emEdicao.id}` : `novo-${versaoFormulario}`}
          professor={emEdicao}
          emailsEmUso={emailsEmUso}
          siapesEmUso={siapesEmUso}
          salvando={salvando}
          aoSalvar={salvar}
          aoCancelar={limparFormulario}
        />
      </div>

      <ModalConfirmacao
        aberto={paraExcluir !== null}
        titulo="Excluir professor"
        textoConfirmar="Excluir professor"
        processando={excluindo}
        aoConfirmar={confirmarExclusao}
        aoCancelar={() => setParaExcluir(null)}
      >
        Excluir <strong>{paraExcluir?.nome}</strong>? O acesso dele ao sistema e as disponibilidades cadastradas também
        serão removidos. Essa ação não pode ser desfeita.
      </ModalConfirmacao>
    </div>
  );
}
