import type { APIResponse } from '@playwright/test';
import { BaseClient } from './base.client';
import type { LoginPayload, LoginResponse } from './types';

export class LoginClient extends BaseClient {
  private readonly path = '/login';

  login({ email, password }: LoginPayload): Promise<APIResponse> {
    return this.loginRaw({ email, password });
  }

  loginRaw(body: unknown): Promise<APIResponse> {
    return this.request.post(this.url(this.path), { data: body });
  }

  async obterToken(credenciais: LoginPayload): Promise<string> {
    const response = await this.login(credenciais);
    if (response.status() !== 200) {
      throw new Error(`Falha ao autenticar ${credenciais.email}: ${response.status()} ${await response.text()}`);
    }
    const body = (await response.json()) as LoginResponse;
    return body.authorization;
  }
}
