# BancaTCC

Sistema web para agendar bancas de TCC e enviar o PDF do trabalho. O aluno cadastra o TCC e envia o PDF, o orientador aprova a versão que vai para a banca, o aluno solicita a defesa e a coordenação confirma, reagenda ou cancela. No dia da defesa, cada membro registra nota e parecer, e o sistema calcula a nota final e o resultado.

## Integrantes

- Daniel Carvalho Coutinho

## Tecnologias

- React 18 com TypeScript (modo `strict`), criado com Vite
- React Router
- Bootstrap 5
- JSON Server 0.17.4 como API REST simulada
- Phosphor Icons

## Como executar

```bash
npm install
```

Em um terminal, suba a API (porta 3001):

```bash
npm run api
```

Em outro terminal, suba a aplicação:

```bash
npm run dev
```

A aplicação abre em `http://localhost:5173` e a API responde em `http://localhost:3001`.

## Usuários de teste

Todos usam a senha `123`. Na tela de login, os botões de atalho preenchem os três primeiros.

| Perfil | Nome | E-mail | Situação no `db.json` |
| :--- | :--- | :--- | :--- |
| Aluno | Mariana Oliveira | `mariana@univ.edu.br` | TCC apto, banca já solicitada |
| Professor | Prof. Dr. Carlos Lima | `carlos@univ.edu.br` | Orientador, com PDFs para aprovar e bancas para avaliar |
| Coordenador | Profa. Helena Costa | `helena@univ.edu.br` | Acesso à agenda e aos cadastros |
| Aluno | Bianca Teles | `bianca@univ.edu.br` | Banca cancelada, pode solicitar outra |
| Aluno | João Pereira | `joao@univ.edu.br` | TCC em andamento |
| Aluno | Ana Souza | `ana@univ.edu.br` | Sem TCC cadastrado |
| Professor | Profa. Dra. Marta Alves | `marta@univ.edu.br` | Orientadora e avaliadora |
| Professor | Prof. Dr. Rui Prado | `rui@univ.edu.br` | Professor externo (UFG) |
| Professor | Profa. Ma. Ana Reis | `ana.reis@univ.edu.br` | Orientadora e coorientadora |

## Funcionalidades

| ID | Funcionalidade | Perfil | Onde |
| :--- | :--- | :--- | :--- |
| RF01 | Login por e-mail e senha em `/usuarios`, com redirecionamento e telas protegidas por perfil | Todos | `/login` |
| RF02 | Cadastro de salas: criar, editar, excluir e buscar (exclusão bloqueada se a sala tiver bancas) | Coordenador | `/salas` |
| RF03 | Cadastro de períodos letivos com janela de agendamento e prazos de envio, validando a ordem das datas (exclusão bloqueada se o período tiver TCCs) | Coordenador | `/periodos` |
| RF04 | Cadastro de professores com titulação e marcação de externo; o acesso ao sistema é criado junto (exclusão bloqueada se o professor orientar, coorientar ou participar de banca) | Coordenador | `/professores` |
| RF05 | Cadastro do TCC com título, resumo, palavras-chave, orientador e coorientador opcional | Aluno | `/meu-tcc` |
| RF06 | Envio do PDF por clique ou arrastando o arquivo, registrando tipo, versão, nome, tamanho e data em `/arquivos` | Aluno | `/envio-pdf` |
| RF07 | Validação do arquivo: apenas PDF de até 20 MB, com mensagem de erro | Sistema | `/envio-pdf` |
| RF08 | Histórico de versões com status e observação de cada envio | Aluno, Professor | `/envio-pdf`, `/aprovacao-pdf` |
| RF09 | Aprovação ou rejeição do PDF pelo orientador; aprovar a pré-banca deixa o TCC apto para banca | Professor | `/aprovacao-pdf` |
| RF10 | Solicitação de banca com presidente, avaliadores, suplente, data, hora, modalidade e sala ou link, apenas para TCC apto | Aluno | `/solicitar-banca` |
| RF11 | Bloqueio de duas bancas na mesma sala em horários sobrepostos | Sistema | `/solicitar-banca`, `/agenda-bancas` |
| RF12 | Agenda de bancas com busca, filtro por status, exportação em CSV e as ações de confirmar, reagendar e cancelar | Coordenador | `/agenda-bancas` |
| RF13 | Registro da nota (0 a 10) e do parecer de cada membro | Professor | `/avaliacao-banca` |
| RF14 | Cálculo da média dos titulares e do resultado (reprovado abaixo de 6,0; aprovado com ressalvas se algum membro pedir correções; aprovado nos demais casos) | Sistema | `models/Avaliacao.ts` |
| RF15 | O professor cadastra seus horários disponíveis; na solicitação, o aluno só escolhe entre os horários livres em comum dos três titulares, sem os que já têm outra banca | Professor, Aluno | `/disponibilidade`, `/solicitar-banca` |
| RF16 | Ata da banca com dados da defesa, notas, pareceres, resultado e espaço para assinaturas, pronta para imprimir ou salvar em PDF; a coordenação marca a ata como assinada | Professor, Coordenador | `/atas/:bancaId` |
| RF17 | Sino com contador de não lidas e lista das notificações (convite, agendamento, envio de PDF e resultado); marcar uma ou todas como lidas e página com filtros | Todos | sino do topo, `/notificacoes` |
| RF18 | Painel inicial de cada perfil: indicadores de bancas solicitadas, confirmadas e realizadas e lista de próximas ações (convites para aceitar ou recusar, PDFs para analisar, notas e atas pendentes, bancas para confirmar); o aluno vê as etapas, os prazos e a próxima ação | Todos | `/painel`, `/painel-aluno` |

Também há tema claro e escuro, com botão na barra superior e no login.

## Estrutura

```
src/
├── components/   componentes visuais reutilizáveis; recebem tudo por props, sem acesso à API
├── context/      autenticação, tema, período vigente e notificações
├── models/       interfaces e tipos das entidades e regras puras
├── pages/        telas; os cadastros ficam em pastas com Form e Table
├── routers/      rotas, permissões por perfil e o layout que liga os contextos aos componentes
├── services/     acesso à API (BaseService genérico e um serviço por recurso)
└── utils/        formatadores e regras de período
```

## API

O `db.json` tem uma coleção por entidade: `usuarios`, `cursos`, `alunos`, `professores`, `periodos`, `tccs`, `arquivos`, `salas`, `disponibilidades`, `bancas`, `membrosBanca`, `avaliacoes`, `atas` e `notificacoes`. Cada uma aceita `GET`, `POST`, `PUT`, `PATCH` e `DELETE` em `/<coleção>` e `/<coleção>/:id`.

## Scripts

- `npm run dev`: inicia a aplicação em modo de desenvolvimento.
- `npm run api`: inicia a API com o JSON Server na porta 3001.
- `npm run build`: verifica os tipos e gera a versão de produção.
- `npm run preview`: abre a versão de produção gerada.
