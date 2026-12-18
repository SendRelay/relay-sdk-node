/**
 * Account: the key's own business account, whether it can go live, and the profile its tracking
 * pages show.
 *
 * @module resources/account
 */

import type { Account as AccountDTO, Branding, CreateLogoUploadRequest, LogoUpload, UpdateBrandingRequest } from '../types';
import type { HttpClient } from '../utils/http';

export class Account {
  constructor(private readonly http: HttpClient) {}

  /**
   * The account: whether live keys work, what's missing for verification and where to fix it, and
   * the tracking page profile. Works for a live key before the business is verified.
   *
   * @example
   * ```typescript
   * const account = await relay.account.get();
   * if (!account.liveEnabled) console.log(`Finish verification: ${account.verification.verifyUrl}`);
   * ```
   */
  async get(): Promise<AccountDTO> {
    return this.http.get<AccountDTO>('/sdk/account');
  }

  /**
   * Change the tracking page profile. Only the fields you send change; `null` clears one. Needs a
   * key with `branding:write`.
   *
   * @example
   * ```typescript
   * await relay.account.updateBranding({ displayName: 'Mama Put', whatsapp: '08031234567' });
   * ```
   */
  async updateBranding(request: UpdateBrandingRequest): Promise<Branding> {
    return this.http.patch<Branding>('/sdk/account/branding', request);
  }

  /**
   * Somewhere to upload a new logo (PNG, JPEG or WebP, up to 1 MB). PUT the image to `uploadUrl`,
   * then pass `key` as `logo` to `updateBranding`. Needs a key with `branding:write`.
   *
   * @example
   * ```typescript
   * const upload = await relay.account.createLogoUpload({ contentType: 'image/png' });
   * await fetch(upload.uploadUrl, { method: 'PUT', headers: { 'Content-Type': 'image/png' }, body: png });
   * await relay.account.updateBranding({ logo: upload.key });
   * ```
   */
  async createLogoUpload(request: CreateLogoUploadRequest): Promise<LogoUpload> {
    return this.http.post<LogoUpload>('/sdk/account/branding/logo-upload', request);
  }
}
