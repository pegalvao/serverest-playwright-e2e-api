export type FlagAdministrador = 'true' | 'false';

export interface UsuarioPayload {
  nome: string;
  email: string;
  password: string;
  administrador: FlagAdministrador;
}

export interface Usuario extends UsuarioPayload {
  _id: string;
}

export type FiltroUsuarios = Partial<Usuario>;

export interface ListaUsuariosResponse {
  quantidade: number;
  usuarios: Usuario[];
}

export interface MensagemResponse {
  message: string;
}

export interface CadastroResponse extends MensagemResponse {
  _id: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface LoginResponse extends MensagemResponse {
  authorization: string;
}

export type ErrosValidacao = Record<string, string>;
