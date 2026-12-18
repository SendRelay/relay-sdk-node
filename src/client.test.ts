import { describe, it, expect } from 'vitest';
import { RelayClient } from './client';
import { ValidationError } from './errors';

describe('RelayClient', () => {
	it('requires an API key', () => {
		expect(() => new RelayClient({ apiKey: '' })).toThrow(ValidationError);
	});

	it('validates API key prefix', () => {
		expect(() => new RelayClient({ apiKey: 'bad_key' })).toThrow(
			'Invalid API key format'
		);
	});

	it('detects live environment from API key', () => {
		const client = new RelayClient({ apiKey: 'sk_live_123' });
		expect(client.environment).toBe('live');
	});

	it('detects test environment from API key', () => {
		const client = new RelayClient({ apiKey: 'sk_test_123' });
		expect(client.environment).toBe('test');
	});

	it('uses sendrelay production base URL by default', () => {
		const client = new RelayClient({ apiKey: 'sk_test_123' }) as any;
		expect(client.http.options.baseUrl).toBe('https://api.sendrelay.com.ng');
	});

	it('sends requests through the fetch it is given, not the global one', async () => {
		const calls: Array<{ url: string; init: RequestInit }> = [];
		const client = new RelayClient({
			apiKey: 'sk_test_123',
			fetch: async (url, init) => {
				calls.push({ url, init });
				return new Response(JSON.stringify({ webhooks: [] }), { status: 200, headers: { 'content-type': 'application/json' } });
			},
		});
		await client.webhooks.list();
		expect(calls).toHaveLength(1);
		expect(calls[0].url).toBe('https://api.sendrelay.com.ng/v1/sdk/webhooks');
		expect(new Headers(calls[0].init.headers).get('x-relay-key')).toBe('sk_test_123');
	});
});
