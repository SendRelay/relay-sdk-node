/**
 * Wallet: the balance live tasks are paid from, and its history.
 *
 * @module resources/wallet
 */

import type {
  CreateWalletTopupRequest,
  ListWalletTransactionsRequest,
  ListWalletTransactionsResponse,
  Wallet as WalletDTO,
  WalletTopup,
  WalletTransaction,
} from '../types';
import type { HttpClient } from '../utils/http';

export class Wallet {
  constructor(private readonly http: HttpClient) {}

  /**
   * The balance (in kobo) and the low-balance alert. Test tasks are free, so only live tasks move it.
   *
   * @example
   * ```typescript
   * const { balance } = await relay.wallet.get();
   * ```
   */
  async get(): Promise<WalletDTO> {
    return this.http.get<WalletDTO>('/sdk/wallet');
  }

  /**
   * One page of wallet transactions, newest first by default.
   *
   * @example
   * ```typescript
   * const page = await relay.wallet.listTransactions({ taskId: task.id });
   * ```
   */
  async listTransactions(request?: ListWalletTransactionsRequest): Promise<ListWalletTransactionsResponse> {
    return this.http.get<ListWalletTransactionsResponse>('/sdk/wallet/transactions', { params: request });
  }

  /**
   * Every wallet transaction matching the filters, following the cursor for you.
   *
   * @example
   * ```typescript
   * for await (const tx of relay.wallet.listAllTransactions({ type: 'WALLET_TOPUP' })) console.log(tx.amount);
   * ```
   */
  async *listAllTransactions(request?: ListWalletTransactionsRequest): AsyncIterableIterator<WalletTransaction> {
    let cursor: string | undefined;
    do {
      const response = await this.listTransactions({ ...request, cursor });
      for (const tx of response.data) yield tx;
      cursor = response.hasMore ? (response.cursor ?? undefined) : undefined;
    } while (cursor);
  }

  /**
   * Opens a SendRelay checkout to top the wallet up by card, bank transfer or USSD. Send the person
   * to `checkoutUrl`; they come back to `returnUrl`, and `wallet.topup.completed` follows. For a
   * connected app's key with `wallet:topup`, made by the account's owner or an admin. Pass an
   * `idempotencyKey` so a retry returns the same top-up.
   *
   * @example
   * ```typescript
   * const topup = await relay.wallet.createTopup(
   *   { amount: 1_000_000, returnUrl: 'https://go.example.com/app/topup' },
   *   { idempotencyKey: crypto.randomUUID() },
   * );
   * redirect(topup.checkoutUrl);
   * ```
   */
  async createTopup(request: CreateWalletTopupRequest, options?: { idempotencyKey?: string }): Promise<WalletTopup> {
    const headers: Record<string, string> = {};
    if (options?.idempotencyKey) headers['Idempotency-Key'] = options.idempotencyKey;
    return this.http.post<WalletTopup>('/sdk/wallet/topups', request, { headers });
  }

  /**
   * A top-up, checked with the payment provider first while it's unsettled: call it when the person
   * comes back from checkout.
   *
   * @example
   * ```typescript
   * const { status, balance } = await relay.wallet.getTopup(txRef);
   * ```
   */
  async getTopup(topupId: string): Promise<WalletTopup> {
    return this.http.get<WalletTopup>(`/sdk/wallet/topups/${encodeURIComponent(topupId)}`);
  }
}
