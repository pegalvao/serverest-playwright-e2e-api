# ServeRest: automação de testes de API e E2E com Playwright

Projeto de automação híbrida (API + E2E) para o ecossistema [ServeRest](https://serverest.dev), uma loja virtual gratuita criada para estudo de testes de software. A API prepara a massa de dados e valida as regras de negócio; a interface web é usada para validar as jornadas do usuário.

| Aplicação | URL |
|---|---|
| API REST | <https://serverest.dev> |
| Front-end | <https://front.serverest.dev> |

> **Status: em construção.** Já estão prontos os clientes de API de `/usuarios` e `/login`, a fixture de autenticação via API, os Playwright Test Agents e o primeiro plano de testes. As suítes de API e E2E e o pipeline de CI são as próximas etapas.

## Stack

| Ferramenta | Uso no projeto |
|---|---|
| Node.js e TypeScript (strict) | Ambiente de execução e linguagem |
| Playwright Test | Testes de API e E2E, fixtures, traces e relatório HTML |
| Page Object Model | Padrão para isolar seletores e ações de tela |
| Playwright Test Agents | `planner`, `generator` e `healer`, que apoiam o planejamento, a geração e a correção de testes |
| GitHub Actions | CI em `push` e `pull_request` na `main` (planejado) |

## Arquitetura

```text
.
├── specs/        # Planos de teste em Markdown, revisados antes da codificação
├── src/
│   ├── api/      # Clientes REST da API do ServeRest
│   ├── pages/    # Page Objects: seletores e ações de cada tela
│   ├── fixtures/ # Fixtures do Playwright: usuário autenticado e limpeza da massa
│   └── utils/    # Geração de dados e URLs dos ambientes
├── tests/
│   ├── api/      # Contrato, regras de negócio e cenários negativos
│   └── e2e/      # Jornadas na interface web
└── docs/         # Relatórios de defeitos e evidências
```

Convenções principais:

- As asserções de negócio ficam nos arquivos `*.spec.ts`; os seletores ficam nos Page Objects.
- Os seletores seguem a ordem `getByRole`, `getByLabel`/`getByPlaceholder` e `getByTestId`. XPath e `waitForTimeout` não são permitidos.

## Estratégia de testes

**Pirâmide de testes.** Regras de negócio e combinações de dados são cobertas na API, onde a execução é mais rápida e estável. Os testes E2E ficam reservados às jornadas que dependem da interface.

**Massa dinâmica via API.** Cada teste cria os próprios dados e os remove ao final. Quando o login não é o objeto do teste, a autenticação também é feita via API.

**Técnicas de teste (ISTQB):**

| Técnica | Aplicação no ServeRest |
|---|---|
| Particionamento de Equivalência | Classes válidas e inválidas de e-mail, senha e perfil |
| Análise de Valor Limite | Limites de campos numéricos, como preço e quantidade de produtos |
| Tabela de Decisão | Combinações de perfil, autenticação e rota para definir o acesso esperado |
| Testes Exploratórios | Investigação de riscos fora dos roteiros, como o controle de acesso por perfil |

## Como executar

Pré-requisitos: Node.js 20 ou superior e npm.

```bash
git clone https://github.com/pegalvao/serverest-playwright-e2e-api.git
cd serverest-playwright-e2e-api
npm ci
npx playwright install chromium
```

| Ação | Comando |
|---|---|
| Suíte completa | `npx playwright test` |
| Apenas API | `npx playwright test tests/api` |
| Apenas E2E | `npx playwright test tests/e2e` |
| Abrir o relatório HTML | `npx playwright show-report` |

Os testes usam os ambientes públicos por padrão. Para apontar para outro ambiente, defina as variáveis `API_URL` e `FRONT_URL`.

## Defeitos Encontrados (Testes Exploratórios)

| ID | Título | Camada | Severidade | Detalhes |
|---|---|---|---|---|
| BUG-01 | Quebra de controle de acesso nas rotas `/admin/*` (*Forced Browsing* e *Privilege Escalation*) | Front-end & API | Crítica | [Ver relatório](docs/bug-reports.md#bug-01) |
