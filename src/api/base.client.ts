import type { APIRequestContext } from '@playwright/test';
import { API_URL } from '../utils/env';

export abstract class BaseClient {
  constructor(
    protected readonly request: APIRequestContext,
    protected readonly baseURL: string = API_URL,
  ) {}

  protected url(path: string): string {
    return `${this.baseURL}${path}`;
  }
}
