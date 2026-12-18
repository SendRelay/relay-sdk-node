/**
 * The API key itself.
 *
 * @module resources/api-key
 */

import type { ApiKeyRevoked } from '../types';
import type { HttpClient } from '../utils/http';

export class ApiKey {
  constructor(private readonly http: HttpClient) {}

  /**
   * Revoke the key this client uses: for "sign out everywhere", or a key you think has leaked. It
   * stops working at once. This client can't make further calls afterwards.
   *
   * @example
   * ```typescript
   * await relay.apiKey.revoke();
   * ```
   */
  async revoke(): Promise<ApiKeyRevoked> {
    return this.http.delete<ApiKeyRevoked>('/sdk/api-key');
  }
}
