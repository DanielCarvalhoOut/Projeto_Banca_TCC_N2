import { useState, type CSSProperties, type FormEvent } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTema } from '../context/TemaContext';
import type { EstadoLogin } from '../routers/RotaProtegida';
import { podeAcessar, ROTA_INICIAL } from '../routers/permissoes';
import Alert from '../components/Alert';
import BotaoTema from '../components/BotaoTema';
import CartaoEspelhado from '../components/CartaoEspelhado';
import Icon from '../components/Icon';
import Logo from '../components/Logo';
import PalavrasReveladas from '../components/PalavrasReveladas';
import ParticulasParalaxe from '../components/ParticulasParalaxe';

const passos = [
  { titulo: 'Cadastrar o TCC', detalhe: 'Título, resumo, palavras-chave e orientador.' },
  { titulo: 'Enviar o PDF', detalhe: 'Somente PDF de até 20 MB. O orientador aprova a versão.' },
  { titulo: 'Agendar a banca', detalhe: 'Membros, data, sala ou link, sem conflito de horário.' },
  { titulo: 'Resultado', detalhe: 'Média dos titulares e parecer de cada membro.' },
];

const atalhos = [
  { email: 'mariana@univ.edu.br', rotulo: 'Aluna' },
  { email: 'carlos@univ.edu.br', rotulo: 'Professor' },
  { email: 'helena@univ.edu.br', rotulo: 'Coordenação' },
];

const FORMATO_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DOMINIO_INSTITUCIONAL = '@univ.edu.br';

function atraso(segundos: number): CSSProperties {
  return { animationDelay: `${segundos}s` };
}

export default function Login() {
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [verSenha, setVerSenha] = useState(false);
  const [tocouEmail, setTocouEmail] = useState(false);
  const [enviado, setEnviado] = useState(false);
  const [passoAtivo, setPassoAtivo] = useState<number | null>(null);
  const [erro, setErro] = useState('');
  const [carregando, setCarregando] = useState(false);

  const { login, user, possuiAcesso } = useAuth();
  const { tema, alternarTema } = useTema();
  const navigate = useNavigate();
  const location = useLocation();
  const rotaDesejada = (location.state as EstadoLogin | null)?.de;

  if (user && possuiAcesso()) {
    return <Navigate to={ROTA_INICIAL[user.perfil]} replace />;
  }

  const emailValido = FORMATO_EMAIL.test(email);
  const emailInvalido = (tocouEmail || enviado) && !emailValido;
  const senhaFaltando = enviado && senha.length === 0;

  let ajudaEmail = '';
  if (emailInvalido) ajudaEmail = email.length === 0 ? 'Informe seu e-mail.' : 'Esse e-mail parece incompleto.';
  else if (emailValido && !email.endsWith(DOMINIO_INSTITUCIONAL)) ajudaEmail = `Use o e-mail institucional (${DOMINIO_INSTITUCIONAL}).`;

  const entrar = async (e: FormEvent) => {
    e.preventDefault();
    setEnviado(true);
    setTocouEmail(true);
    setErro('');
    if (!emailValido || senha.length === 0) return;

    setCarregando(true);
    try {
      const autenticado = await login(email, senha);
      if (!autenticado) {
        setErro('E-mail ou senha inválidos.');
        return;
      }
      const destino =
        rotaDesejada && podeAcessar(autenticado.perfil, rotaDesejada)
          ? rotaDesejada
          : ROTA_INICIAL[autenticado.perfil];
      navigate(destino, { replace: true });
    } catch {
      setErro('Erro ao autenticar. Tente novamente.');
    } finally {
      setCarregando(false);
    }
  };

  const escolherAtalho = (emailAtalho: string) => {
    setEmail(emailAtalho);
    setSenha('123');
    setTocouEmail(true);
    setEnviado(false);
    setErro('');
  };

  return (
    <div className="login">
      <ParticulasParalaxe />
      <BotaoTema escuro={tema === 'escuro'} aoAlternar={alternarTema} className="login-botao-tema" />

      <section className="login-capa" aria-label="Apresentação">
        <div className="login-marca subir">
          <Logo tamanho={40} />
          <span className="mono login-periodo">Período 2026-2</span>
        </div>

        <div className="login-chamada">
          <span className="mono login-eyebrow subir" style={atraso(0.1)}>
            Sistema de bancas de TCC
          </span>
          <h1 className="login-titulo">
            <PalavrasReveladas frase="Do PDF à ata, em um só lugar." destaques={['PDF', 'ata,']} />
          </h1>
          <p className="login-tagline subir" style={atraso(0.25)}>
            Passe o mouse pelas etapas do seu TCC até o resultado da banca.
          </p>
        </div>

        <ol className="login-passos">
          {passos.map((passo, i) => {
            const ativo = passoAtivo === i;
            return (
              <li
                key={passo.titulo}
                className={`login-passo subir ${ativo ? 'ativo' : ''}`}
                style={atraso(0.35 + i * 0.08)}
                tabIndex={0}
                onMouseEnter={() => setPassoAtivo(i)}
                onFocus={() => setPassoAtivo(i)}
                onMouseLeave={() => setPassoAtivo(null)}
                onBlur={() => setPassoAtivo(null)}
              >
                <span className="mono login-passo-numero">{String(i + 1).padStart(2, '0')}</span>
                <span className="login-passo-texto">
                  <span className="login-passo-titulo">{passo.titulo}</span>
                  {ativo && <span className="login-passo-detalhe surgir">{passo.detalhe}</span>}
                </span>
                <span className="login-passo-seta" aria-hidden="true">
                  <Icon name="arrow-right" />
                </span>
              </li>
            );
          })}
        </ol>
      </section>

      <main className="login-form-area subir" style={atraso(0.2)}>
        <CartaoEspelhado className="login-cartao">
          <form onSubmit={entrar} noValidate className="login-form">
            <div className="login-cabecalho">
              <span className="mono login-rotulo">Acesso</span>
              <h2 className="login-cartao-titulo">Entrar</h2>
              <p>Use seu e-mail institucional e sua senha.</p>
            </div>

            {rotaDesejada && !erro && <Alert variant="warning">Faça login para acessar essa página.</Alert>}
            {erro && (
              <Alert variant="danger" onClose={() => setErro('')}>
                {erro}
              </Alert>
            )}

            <div className="login-campo">
              <label htmlFor="email" className="form-label">
                E-mail
              </label>
              <div className="login-campo-caixa">
                <input
                  id="email"
                  name="email"
                  type="email"
                  className={`form-control campo ${emailInvalido ? 'is-invalid' : ''}`}
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setEnviado(false);
                  }}
                  onBlur={() => setTocouEmail(true)}
                  placeholder="nome@univ.edu.br"
                  autoComplete="username"
                  aria-invalid={emailInvalido}
                  aria-describedby="email-ajuda"
                  required
                />
                {emailValido && (
                  <span className="login-campo-ok surgir" role="img" aria-label="E-mail válido">
                    <Icon name="check-lg" />
                  </span>
                )}
              </div>
              <span id="email-ajuda" className={`login-ajuda ${emailInvalido ? 'erro' : ''}`}>
                {ajudaEmail}
              </span>
            </div>

            <div className="login-campo">
              <label htmlFor="senha" className="form-label">
                Senha
              </label>
              <div className="login-campo-caixa">
                <input
                  id="senha"
                  name="senha"
                  type={verSenha ? 'text' : 'password'}
                  className={`form-control campo campo-com-acao ${senhaFaltando ? 'is-invalid' : ''}`}
                  value={senha}
                  onChange={(e) => {
                    setSenha(e.target.value);
                    setEnviado(false);
                  }}
                  placeholder="Sua senha"
                  autoComplete="current-password"
                  aria-invalid={senhaFaltando}
                  aria-describedby="senha-ajuda"
                  required
                />
                <button
                  type="button"
                  className="login-olho"
                  onClick={() => setVerSenha((v) => !v)}
                  aria-label={verSenha ? 'Ocultar senha' : 'Mostrar senha'}
                  aria-pressed={verSenha}
                >
                  <Icon name={verSenha ? 'eye-slash' : 'eye'} />
                </button>
              </div>
              <span id="senha-ajuda" className="login-ajuda erro">
                {senhaFaltando ? 'Informe sua senha.' : ''}
              </span>
            </div>

            <button type="submit" className="botao-pilula" disabled={carregando}>
              {carregando ? 'Entrando…' : 'Entrar'}
              <span className="botao-pilula-seta" aria-hidden="true">
                <Icon name="arrow-right" />
              </span>
            </button>

            <div className="login-atalhos-area">
              <span className="mono login-rotulo">Usuários de teste · clique para preencher</span>
              <div className="login-atalhos">
                {atalhos.map((a) => (
                  <button
                    key={a.email}
                    type="button"
                    className={`chip ${email === a.email ? 'selecionado' : ''}`}
                    aria-pressed={email === a.email}
                    onClick={() => escolherAtalho(a.email)}
                  >
                    {a.rotulo}
                  </button>
                ))}
              </div>
            </div>
          </form>
        </CartaoEspelhado>
      </main>
    </div>
  );
}
