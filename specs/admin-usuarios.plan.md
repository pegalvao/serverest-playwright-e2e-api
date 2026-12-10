# Plano de Testes — Gestão de Usuários Admin (`/admin/cadastrarusuarios`)

## Pré-condições (Massa via API `https://serverest.dev`)
- Criar usuário com perfil Administrador (`administrador: "true"`).
- Criar usuário com perfil Comum (`administrador: "false"`).
- Limpar usuários criados ao final da execução (`DELETE /usuarios/{_id}`).

## Cenários Validados (Análise Manual & Exploratória)
1. **[CT-01] Acesso permitido ao formulário de cadastro para perfil Admin**
   - **Dado** que o usuário possui perfil `administrador: "true"` e está autenticado
   - **Quando** acessa a rota `/admin/home` e navega para `/admin/cadastrarusuarios`
   - **Então** o sistema deve exibir os campos `Nome`, `Email`, `Password`, checkbox `Cadastrar como administrador?` e o botão `Cadastrar`.

2. **[CT-02] Restrição de acesso à rota administrativa para perfil Comum (UI)**
   - **Dado** que o usuário possui perfil `administrador: "false"` e está autenticado
   - **Quando** acessa a área logada da loja (`/home`)
   - **Então** não deve visualizar opções de navegação para rotas `/admin/*`.

3. **[CT-03] Bloqueio de acesso direto via URL (`/admin/cadastrarusuarios`) para perfil Comum**
   - **Dado** que o usuário possui perfil `administrador: "false"` e está autenticado
   - **Quando** insere diretamente a URL `https://front.serverest.dev/admin/cadastrarusuarios` no navegador
   - **Então** o sistema deveria bloquear o acesso e redirecionar para `/home` ou `/login` *(Falha identificada — ver BUG-01)*.