import { randomUUID } from 'node:crypto';
import type { UsuarioPayload } from '../api/types';

export function gerarEmailUnico(prefixo = 'qa'): string {
  return `${prefixo}.${randomUUID()}@qa.serverest.dev`;
}

export function gerarUsuario(overrides: Partial<UsuarioPayload> = {}): UsuarioPayload {
  const sufixo = randomUUID().slice(0, 8);
  return {
    nome: `Usuario QA ${sufixo}`,
    email: gerarEmailUnico(),
    password: `Senha@${sufixo}`,
    administrador: 'true',
    ...overrides,
  };
}
