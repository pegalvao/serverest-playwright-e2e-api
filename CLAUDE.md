# CLAUDE.md — Projeto de Automação QA (ServeRest)

## 1. Visão Geral e Stack
- **Objetivo:** Suíte automatizada de testes de API e E2E para o ecossistema ServeRest (`https://serverest.dev` e `https://front.serverest.dev`).
- **Stack:** Node.js, TypeScript (strict mode), Playwright Test (`@playwright/test`).
- **Gerenciador de pacotes:** `npm`.

## 2. Estrutura de Diretórios
Mantenha rigorosamente esta organização:
- `src/api/`: Clientes e helpers para requisições REST (`APIRequestContext`) para `/login`, `/usuarios`, `/produtos` e `/carrinhos`.
- `src/pages/`: Classes seguindo o **Page Object Model (POM)** para telas do front-end.
- `src/fixtures/`: Fixtures customizadas do Playwright (ex: usuário autenticado, limpeza automática de massa).
- `tests/api/`: Testes de contrato, regras de negócio e cenários negativos de API.
- `tests/e2e/`: Testes de jornada visual na interface web.
- `.github/workflows/`: Pipelines de CI/CD no GitHub Actions.

## 3. Regras de Arquitetura e Código
- **Page Object Model (POM):**
  - Cada página deve ser uma classe TypeScript exportada contendo seus `Locator`s como propriedades `readonly` e métodos de ação claros (ex: `fazerLogin(email, senha)`).
  - **Asserções (`expect`) ficam nos arquivos `*.spec.ts`**, nunca dentro das classes de Page Object (exceto validações estruturais de carregamento de página).
- **Hierarquia Obrigatória de Seletores:**
  1. `page.getByRole()`
  2. `page.getByLabel()` / `page.getByPlaceholder()`
  3. `page.getByTestId()`
  - **PROIBIDO:** Seletores XPath, seletores CSS acoplados a classes estilizadas frágeis e `page.waitForTimeout()`. Use sempre *web-first assertions* (`await expect(locator).toBeVisible()`).
- **Independência e Massa de Dados:**
  - Todo teste deve criar sua própria massa de dados dinamicamente (via API) e removê-la após a execução (`afterEach` ou fixture com teardown).
  - Nunca utilize credenciais ou registros fixos compartilhados entre testes.
  - Em testes E2E que não estão testando a tela de login em si, realize a autenticação via API antes de abrir a interface.

## 4. Comandos Principais
- Instalar dependências: `npm ci`
- Rodar todos os testes: `npx playwright test`
- Rodar apenas API: `npx playwright test tests/api`
- Rodar apenas E2E: `npx playwright test tests/e2e`
- Abrir relatório HTML: `npx playwright show-report`

## 5. CI/CD (GitHub Actions)
- O workflow em `.github/workflows/playwright.yml` deve rodar em `push` e `pull_request` na branch `main`.
- Em caso de falha, deve fazer upload do `playwright-report/` e dos `test-results/` (Traces) como artefatos.

## 6. Fluxo de Trabalho Esperado do Claude
- Antes de gerar código de teste, liste os cenários mapeados (caminho feliz, partição de equivalência, valor limite e casos negativos) para aprovação.
- Gere código TypeScript limpo, tipado e sem comentários óbvios.