import type { APIResponse } from '@playwright/test';
import { BaseClient } from './base.client';
import type { FiltroUsuarios, UsuarioPayload } from './types';

const paraPayload = ({ nome, email, password, administrador }: UsuarioPayload): UsuarioPayload => ({
  nome,
  email,
  password,
  administrador,
});

export class UsuariosClient extends BaseClient {
  private readonly path = '/usuarios';

  listar(filtros: FiltroUsuarios = {}): Promise<APIResponse> {
    return this.request.get(this.url(this.path), { params: filtros });
  }

  buscarPorId(id: string): Promise<APIResponse> {
    return this.request.get(this.url(`${this.path}/${id}`));
  }

  cadastrar(usuario: UsuarioPayload): Promise<APIResponse> {
    return this.cadastrarRaw(paraPayload(usuario));
  }

  cadastrarRaw(body: unknown): Promise<APIResponse> {
    return this.request.post(this.url(this.path), { data: body });
  }

  editar(id: string, usuario: UsuarioPayload): Promise<APIResponse> {
    return this.editarRaw(id, paraPayload(usuario));
  }

  editarRaw(id: string, body: unknown): Promise<APIResponse> {
    return this.request.put(this.url(`${this.path}/${id}`), { data: body });
  }

  excluir(id: string): Promise<APIResponse> {
    return this.request.delete(this.url(`${this.path}/${id}`));
  }
}
