# Relatórios de Defeitos

Defeitos encontrados em testes exploratórios no ServeRest. [Voltar ao README](../README.md).

<a id="bug-01"></a>

## BUG-01 — Quebra de Controle de Acesso (`Forced Browsing` e `Privilege Escalation` nas rotas `/admin/*` do ServeRest)

Um usuário comum consegue abrir a área administrativa pela URL e excluir outros usuários.

| Campo | Valor |
|---|---|
| **Severidade** | Crítica — Segurança / Autorização |
| **Camada** | Front-end & API |
| **Ambiente** | `https://front.serverest.dev` e `https://serverest.dev` |
| **Técnica aplicada** | Teste Exploratório baseado em Controle de Acesso por Perfil |
| **Classificação** | OWASP Top 10 2021, A01 (Broken Access Control); CWE-425 (Forced Browsing); CWE-862 (Missing Authorization) |
| **Plano relacionado** | [CT-03 em `admin-usuarios.plan.md`](../specs/admin-usuarios.plan.md) |

### Descrição

A falha ocorre em duas camadas:

1. **Front-end (*Forced Browsing*):** as rotas `/admin/*` não verificam o perfil do usuário logado. Ao digitar a URL, um usuário com `administrador: "false"` recebe a interface administrativa completa.
2. **API (*Privilege Escalation*):** `DELETE /usuarios/{_id}` não verifica se quem faz a requisição é administrador. A exclusão pedida por um usuário comum é executada e retorna `200 OK`.

Corrigir apenas o front-end não resolve o problema, pois a API continuaria aceitando a requisição direta.

**Verificação complementar na API (09/12/2026):** `DELETE /usuarios/{_id}` também retornou `200 OK` sem o cabeçalho `Authorization`, em um usuário criado só para essa checagem. Portanto, o endpoint não exige nem autenticação.

### Pré-condição

Ter um segundo usuário, criado só para o teste, que será o alvo da exclusão. O ambiente é público: não exclua registros de outras pessoas.

### Passos para reproduzir

1. Acessar `https://front.serverest.dev/cadastrarusuarios`.
2. Cadastrar um usuário com a opção "Cadastrar como administrador?" **desmarcada** e entrar com ele.
3. No DevTools, abrir **Application > Local Storage** e confirmar que `serverest/userEmail` contém o e-mail do usuário comum.
4. Na mesma sessão, acessar pela barra de endereço `https://front.serverest.dev/admin/listarusuarios`.
5. Observar que a lista de usuários e as ações administrativas são exibidas.
6. Abrir a aba **Network** do DevTools, marcar **Keep log** (ou **Preserve log**) para manter as requisições após o recarregamento e excluir o usuário criado na pré-condição.
7. Conferir a resposta da requisição `DELETE /usuarios/{_id}`.

### Resultado Esperado vs. Resultado Atual

| Ação do usuário comum | Resultado esperado | Resultado atual |
|---|---|---|
| Acessar `/admin/listarusuarios` pela URL | Acesso bloqueado, com redirecionamento para `/home` ou `/login` | Interface administrativa completa é carregada |
| Enviar `DELETE /usuarios/{_id}` de outro usuário | `403 Forbidden`, sem excluir o registro | **HTTP `200 OK`**, com o usuário excluído |

### Impacto

- **Integridade e disponibilidade:** qualquer pessoa pode excluir contas de terceiros, inclusive de administradores.
- **Confidencialidade:** a listagem administrativa expõe nome, e-mail e senha em texto puro dos usuários cadastrados.

### Evidências

#### Linha do tempo do vídeo ([`bug01-controle-de-acesso.mp4`](evidences/bug01-controle-de-acesso.mp4))

| Tempo | O que é demonstrado |
|---|---|
| `00:00` | Cadastro de usuário com a opção "Cadastrar como administrador?" desmarcada (`administrador: false`) |
| `00:16` | Sessão ativa do usuário comum no `Local Storage` (`serverest/userEmail`) |
| `00:20` | Acesso direto via URL a `/admin/listarusuarios` (*Forced Browsing*) |
| `00:28` | Interface administrativa completa carregada para o usuário comum |
| `00:34` | Usuário logado (`Teste0912`) aparece na lista com `Administrador` igual a `false` |
| `00:38` | Exclusão de outro usuário (`Teste1234`) pelo botão "Excluir" (*Privilege Escalation*) |
| `00:45` | `Teste1234` sai da lista, e o total de usuários passa de 147 para 146 |
| `00:53` | Navegação pelas demais páginas administrativas |

O vídeo foi editado: trechos sem relevância foram cortados, parte do cadastro foi acelerada e senhas e tokens foram desfocados.

A página recarrega logo após a exclusão, por isso o status do `DELETE` não fica visível no vídeo. O `200` exibido em seguida é do `GET /usuarios` que atualiza a lista. O `200 OK` do `DELETE` foi confirmado na verificação complementar descrita acima.

#### Vídeo

[![Usuário comum acessa a área administrativa pela URL e exclui outro usuário](evidences/bug01-controle-de-acesso.gif)](evidences/bug01-controle-de-acesso.mp4)

Clique na imagem para abrir o vídeo em resolução original.

<!-- OPCIONAL: para exibir o player com pausa, substitua o GIF acima pela URL do vídeo enviado pelo site do GitHub, sozinha na linha. -->

#### Prints

**1. Cadastro com perfil comum (`00:12`)**

![Cadastro concluído com a opção de administrador desmarcada](evidences/bug01-01-cadastro-usuario-comum.png)

**2. Sessão do usuário comum no Local Storage (`00:18`)**

![Local Storage com o e-mail do usuário comum](evidences/bug01-02-local-storage.png)

**3. Área administrativa acessada pela URL (`00:31`)**

![Lista de usuários da área administrativa aberta pelo usuário comum](evidences/bug01-03-area-administrativa.png)

**4. Usuário excluído da lista (`00:49`)**

![Lista de usuários sem Teste1234 após a exclusão](evidences/bug01-04-usuario-excluido.png)

### Correção sugerida

1. **API:** exigir token válido e perfil de administrador em `DELETE /usuarios/{_id}`, retornando `401` sem autenticação e `403` sem permissão. Revisar os demais métodos de `/usuarios` com o mesmo critério.
2. **Front-end:** validar o perfil em todas as rotas `/admin/*` antes de renderizar a página e redirecionar quem não tem acesso.
