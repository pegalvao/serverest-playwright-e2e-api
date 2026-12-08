# CLAUDE.md — Projeto de Automação QA (ServeRest)

## 1. Visão Geral e Stack
- **Objetivo:** Suíte automatizada de testes de API e E2E para o ecossistema ServeRest (`https://serverest.dev` e `https://front.serverest.dev`).
- **Stack:** Node.js, TypeScript (strict mode), Playwright Test (`@playwright/test` v1.50+).
- **Gerenciador de pacotes:** `npm`.

## 2. Estrutura de Diretórios
Mantenha rigorosamente esta organização:
- `specs/`: Planos de teste em Markdown gerados pelo agente `planner` e revisados antes da codificação.
- `src/api/`: Clientes e helpers para requisições REST (`APIRequestContext`) para `/login`, `/usuarios`, `/produtos` e `/carrinhos`.
- `src/pages/`: Classes seguindo o **Page Object Model (POM)** para telas do front-end.
- `src/fixtures/`: Fixtures customizadas do Playwright (ex: usuário autenticado, limpeza automática de massa).
- `tests/api/`: Testes de contrato, regras de negócio e cenários negativos de API.
- `tests/e2e/`: Testes de jornada visual na interface web.
- `.github/workflows/`: Pipelines de CI/CD no GitHub Actions.

## 3. Regras de Arquitetura e Código
- **Page Object Model (POM):**
  - Cada página deve ser uma classe TypeScript exportada em `src/pages/` contendo seus `Locator`s como propriedades `readonly` e métodos de ação claros (ex: `fazerLogin(email, senha)`).
  - **Asserções (`expect`) ficam nos arquivos `*.spec.ts`**, nunca dentro das classes de Page Object (exceto validações estruturais de carregamento de página).
  - Nunca instancie locators diretamente dentro dos arquivos `*.spec.ts`; sempre crie ou reutilize um Page Object.
- **Hierarquia Obrigatória de Seletores:**
  1. `page.getByRole()`
  2. `page.getByLabel()` / `page.getByPlaceholder()`
  3. `page.getByTestId()`
  - **PROIBIDO:** Seletores XPath, seletores CSS acoplados a classes estilizadas frágeis e `page.waitForTimeout()`. Use sempre *web-first assertions* (`await expect(locator).toBeVisible()`).
- **Independência e Massa de Dados:**
  - Todo teste deve criar sua própria massa de dados dinamicamente via `src/api/` e removê-la após a execução (`afterEach` ou fixture com teardown).
  - Nunca utilize credenciais ou registros fixos compartilhados entre testes.
  - Em testes E2E que não estão testando a tela de login em si, realize a autenticação via API antes de abrir a interface.

## 4. Diretrizes para Playwright Test Agents (`planner`, `generator`, `healer`)
Ao atuar como um dos agentes nativos do Playwright, siga estas regras obrigatórias:
- **Agente `planner`:**
  - Salve todos os planos em `specs/<funcionalidade>.plan.md`.
  - Estruture os cenários aplicando técnicas formais do ISTQB: **Caminho Feliz**, **Particionamento de Equivalência**, **Análise de Valor Limite** e **Cenários Negativos**.
  - Indique explicitamente no plano qual massa de dados deve ser preparada via API antes do fluxo visual.
- **Agente `generator`:**
  - Leia o plano aprovado em `specs/` antes de escrever qualquer código.
  - **NUNCA** gere arquivos `*.spec.ts` com seletores inline (`page.getByRole(...)` direto no teste). Crie ou atualize primeiro a classe correspondente em `src/pages/` e consuma seus métodos e locators no arquivo `tests/e2e/*.spec.ts`.
  - Utilize os helpers de `src/api/` ou fixtures de `src/fixtures/` para criar e limpar a massa de dados.
- **Agente `healer`:**
  - Ao corrigir um teste quebrado, atualize o seletor dentro da classe Page Object correspondente em `src/pages/`, preservando a hierarquia obrigatória (`getByRole` > `getByLabel` > `getByTestId`).
  - **PROIBIDO** mascarar falhas adicionando `waitForTimeout`, `force: true` ou afrouxando asserções de negócio.

## 5. Comandos Principais
- Inicializar/atualizar agentes: `npx playwright init-agents --loop=claude`
- Instalar dependências: `npm ci`
- Rodar todos os testes: `npx playwright test`
- Rodar apenas API: `npx playwright test tests/api`
- Rodar apenas E2E: `npx playwright test tests/e2e`
- Abrir relatório HTML: `npx playwright show-report`

## 6. CI/CD (GitHub Actions)
- O workflow em `.github/workflows/playwright.yml` deve rodar em `push` e `pull_request` na branch `main`.
- Em caso de falha, deve fazer upload do `playwright-report/` e dos `test-results/` (Traces) como artefatos.