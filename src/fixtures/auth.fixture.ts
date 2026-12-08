import { test as base } from '@playwright/test';
import { LoginClient, UsuariosClient, type CadastroResponse, type UsuarioPayload } from '../api';
import { gerarUsuario } from '../utils/data-factory';
import { FRONT_URL } from '../utils/env';

export interface UsuarioAutenticado extends UsuarioPayload {
  _id: string;
  token: string;
}

interface AuthFixtures {
  usuarioAutenticado: UsuarioAutenticado;
}

export const test = base.extend<AuthFixtures>({
  usuarioAutenticado: async ({ request, context }, use) => {
    const usuarios = new UsuariosClient(request);
    const dados = gerarUsuario();

    const cadastro = await usuarios.cadastrar(dados);
    if (cadastro.status() !== 201) {
      throw new Error(`Falha ao cadastrar usuário: ${cadastro.status()} ${await cadastro.text()}`);
    }
    const { _id } = (await cadastro.json()) as CadastroResponse;

    try {
      const token = await new LoginClient(request).obterToken(dados);

      await context.addInitScript(
        ({ origin, token, nome, email }) => {
          if (window.location.origin !== origin) return;
          window.localStorage.setItem('serverest/userToken', token);
          window.localStorage.setItem('serverest/userNome', nome);
          window.localStorage.setItem('serverest/userEmail', email);
        },
        { origin: new URL(FRONT_URL).origin, token, nome: dados.nome, email: dados.email },
      );

      await use({ ...dados, _id, token });
    } finally {
      const exclusao = await usuarios.excluir(_id);
      if (exclusao.status() !== 200) {
        throw new Error(`Falha ao excluir usuário ${_id}: ${exclusao.status()} ${await exclusao.text()}`);
      }
    }
  },
});

export { expect } from '@playwright/test';
