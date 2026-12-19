# SendRelay Node.js SDK

[![npm version](https://img.shields.io/npm/v/@relay-sdk/sdk-node.svg)](https://www.npmjs.com/package/@relay-sdk/sdk-node)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

Official server SDK for SendRelay.

Using a coding agent? Point it at the [integration guide](https://docs.sendrelay.com.ng/agents/integrate.md).

This package is for backend/server environments only. It uses your SendRelay API key and should never run in browsers or mobile apps. For live tracking in apps, use [`@relay-sdk/sdk-browser`](https://www.npmjs.com/package/@relay-sdk/sdk-browser) or [`relay_flutter`](https://pub.dev/packages/relay_flutter) with tracking tokens minted by this SDK.

📖 **Full documentation:** [docs.sendrelay.com.ng](https://docs.sendrelay.com.ng) · [Quickstart](https://docs.sendrelay.com.ng/getting-started) · [SDK reference](https://docs.sendrelay.com.ng/sdks/node-sdk)

## Install

```bash
npm install @relay-sdk/sdk-node
# or
pnpm add @relay-sdk/sdk-node
# or
yarn add @relay-sdk/sdk-node
```

## Requirements

- Node.js `>=18`
- SendRelay API key: `sk_live_...` or `sk_test_...`

## Quick Start

```ts
import { RelayClient } from '@relay-sdk/sdk-node';

const relay = new RelayClient({
  apiKey: process.env.RELAY_API_KEY!,
});

const result = await relay.tasks.create(
  {
    taskType: 'PACKAGE_DELIVERY',
    stages: [
      {
        type: 'PICKUP',
        location: {
          latitude: 6.5244,
          longitude: 3.3792,
          address: 'Pickup address',
        },
        instructions: 'Call on arrival',
        items: [
          {
            name: 'Parcel',
            estimatedValue: 200000,
            estimatedWeight: 'STANDARD',
            estimatedSize: 'BOX',
          },
        ],
      },
      {
        type: 'DROPOFF',
        location: {
          latitude: 6.4281,
          longitude: 3.4219,
          address: 'Dropoff address',
        },
        instructions: 'Drop with security',
      },
    ],
  },
  // Derive the key from your order so retries never create a second delivery.
  { idempotencyKey: 'order-1001-delivery-1' },
);

console.log(result.task.id, result.task.status, result.pricing.total); // amounts in kobo
```

## Client Configuration

```ts
const relay = new RelayClient({
  apiKey: process.env.RELAY_API_KEY!,
  baseUrl: 'https://api.sendrelay.com.ng',
  apiVersion: 'v1',
  timeout: 30_000,
  maxRetries: 3,
  retry: {
    enabled: true,
    maxRetries: 3,
    initialDelayMs: 500,
    maxDelayMs: 10_000,
    backoffMultiplier: 2,
    retryableStatusCodes: [408, 429, 500, 502, 503, 504],
  },
  idempotency: {
    autoGenerate: true,
  },
  headers: {
    'X-My-Header': 'value',
  },
});
```

Notes:
- The SDK sends API key in `X-Relay-Key`.
- Successful responses are unwrapped from `{ data: ... }` automatically when present.
- For POST requests, the SDK auto-generates `Idempotency-Key` unless you set one.

## Tasks API

Quotes use `POST /v1/sdk/tasks/quote`; task creation uses `POST /v1/sdk/tasks`. See the [quote guide](https://docs.sendrelay.com.ng/getting-started/quotes-and-delayed-commit) and [error reference](https://docs.sendrelay.com.ng/reference/errors).

Both methods accept `preferences` (vehicle, equipment, rating, and fleet requirements).
Send the same effective preferences when creating with `quoteId`;
changes return `QUOTE_PAYLOAD_MISMATCH` and require a new quote. A quote locks pricing,
but does not reserve a rider. `hasBox` requires a delivery box, not verified insulation.

Multiple allowed vehicles receive one fixed quote at the highest complete fare;
the price stays fixed whichever allowed vehicle is assigned. `pricingVehicleType`
identifies the rate basis. Vehicle order and duplicates do not affect new quotes.
Omitted or empty vehicles default to `CAR` for passenger rides and `MOTORCYCLE` for
other tasks, for both pricing and dispatch. Existing quotes keep their original
validation rules until expiry; preserve their original vehicle order.

```ts
// Quote and create with the same developer account and test/live API-key mode.
// Key rotation within that account and mode is allowed.
// Quote
const quote = await relay.tasks.quote({
  taskType: 'PACKAGE_DELIVERY',
  stages: [
    {
      type: 'PICKUP',
      location: { latitude: 6.52, longitude: 3.37, address: 'A' },
      instructions: 'Pickup',
      items: [{ name: 'Parcel', estimatedValue: 100000, estimatedWeight: 'STANDARD', estimatedSize: 'BOX' }],
    },
    {
      type: 'DROPOFF',
      location: { latitude: 6.42, longitude: 3.42, address: 'B' },
      instructions: 'Dropoff',
    },
  ],
});

// quote-lock fields are additive
const { quoteId, expiresAt, quoteTtlSeconds } = quote;

// Create (explicit idempotency key)
const created = await relay.tasks.create(
  {
    taskType: 'PACKAGE_DELIVERY',
    quoteId, // optional: enforce locked quote pricing
    stages: [
      {
        type: 'PICKUP',
        location: { latitude: 6.52, longitude: 3.37, address: 'A' },
        instructions: 'Pickup',
        items: [{ name: 'Parcel', estimatedValue: 100000, estimatedWeight: 'STANDARD', estimatedSize: 'BOX' }],
      },
      {
        type: 'DROPOFF',
        location: { latitude: 6.42, longitude: 3.42, address: 'B' },
        instructions: 'Dropoff',
      },
    ],
  },
  { idempotencyKey: 'order-123-delivery' }
);

// List (paged)
const page = await relay.tasks.list({ limit: 20, order: 'desc' });

// List all (auto-pagination)
for await (const t of relay.tasks.listAll({ limit: 20 })) {
  console.log(t.id);
}

// Get
const one = await relay.tasks.get(created.task.id);

// Cancel
await relay.tasks.cancel(created.task.id, { reason: 'Customer request' });

// Assign manually: offer to up to `maxAssignableRiders` nearby riders; the first to accept gets it
const nearby = await relay.tasks.availableRiders(created.task.id, { tier: 1 });
await relay.tasks.assign(created.task.id, {
  riderIds: nearby.riders.slice(0, nearby.maxAssignableRiders).map((r) => r.riderId),
  offerTimeoutSeconds: 60,
});

// Rate
await relay.tasks.rate(created.task.id, { rating: 5, comment: 'Great service' });

// Dispute
await relay.tasks.dispute(created.task.id, {
  reason: 'DAMAGED_ITEMS',
  description: 'Package arrived damaged',
  evidence: ['https://example.com/photo.jpg'],
});

```

## Completion codes

Require the customer's code before the rider can complete the final drop-off. Pass `{}` (SendRelay generates 6 digits), `{ length: 4 }`, or `{ code: '4821' }`:

```ts
const { task } = await relay.tasks.create({ ...body, completionCode: { length: 4 } }, { idempotencyKey: 'order-1001-delivery-1' });
task.completionCode?.code; // give this to your customer; the rider never receives it
```

`task.status.completed` webhooks then include `completionCodeVerified: true`. See [Completion codes](https://docs.sendrelay.com.ng/tasks/completion-codes).

## Presence map

Anonymous rider supply around a point, for "riders nearby" maps before checkout:

```ts
const presence = await relay.presence.get({ latitude: 6.5244, longitude: 3.3792, resolution: 'BLOCK' });
presence.cells; // [{ cellId, boundary, density: 'LOW' | 'MEDIUM' | 'HIGH', vehicleTypes }]
```

Snapshots are cached for `presence.refreshAfterSeconds` (30 s). Test keys get simulated riders. See [Rider presence map](https://docs.sendrelay.com.ng/riders/presence-map).

## Webhooks API

Webhook management calls use `X-Relay-Key` on `/v1/sdk/webhooks`; the key needs the `task:*` permission. Test-mode webhooks can be created, updated, and deleted from sign-up, before business approval. Live-mode webhooks require completed onboarding and a `VERIFIED` business profile. The signed-in dashboard uses `/v1/developer/webhooks`; inbound payment provider callbacks use `/v1/webhooks/flutterwave`. A developer JWT alone does not authorize SDK webhook CRUD. To try a receiver before exposing it publicly, use the [local signed receiver fixture](https://docs.sendrelay.com.ng/examples/webhook-local-fixture.mjs); its events are locally generated, not delivered by SendRelay.

`mode` defaults to `'live'` and must match your key, so pass `mode: 'test'` with a test key (otherwise `403`). Registration fails with `409` if you already have a webhook in that `mode` (delete it first) or hit the webhook limit, and with `400` if the URL is not public HTTPS or does not return `2xx` to SendRelay's verification request.

```ts
// Create
const webhook = await relay.webhooks.create({
  url: 'https://yourapp.com/webhooks/relay',
  events: ['task.status.completed', 'task.status.failed'],
  description: 'Test webhook',
  mode: 'test',
});

// Store webhook.secret securely once; never log it.

// List / Get / Update / Delete
await relay.webhooks.list();
await relay.webhooks.get(webhook.id);
await relay.webhooks.update(webhook.id, {
  events: ['task.status.completed', 'task.status.failed'],
});
await relay.webhooks.delete(webhook.id);
```

After registering a test endpoint with a `sk_test_...` key, create a test task with `simulationOutcome: 'SUCCESS'` to exercise matching test-mode lifecycle events. See the [simulation guide](https://docs.sendrelay.com.ng/simulation). The local fixture does not send SendRelay events.

### Verify Webhook Signature

Use the raw request body string, not parsed JSON. Notes:

- The secret is the `webhook.secret` returned when you created the endpoint, and it is **per mode**: a `test` endpoint is signed with the test secret, a `live` endpoint with the live one.
- Timestamps must be within 300 seconds of your server clock (the `tolerance` argument); keep your server clock synced (NTP).
- Log `result.error` for debugging but do not return it to callers in production.

| `result.error` | Usual cause |
|---|---|
| `Invalid signature format` | Wrong header (use `x-relay-signature`) or the header was truncated/modified by a proxy |
| `Timestamp outside tolerance window` | Server clock skew, or a replayed/old delivery |
| `Signature verification failed` | Body was parsed and re-serialised (use the raw body), or you used the wrong-mode/old secret |

```ts
import express from 'express';
import { RelayClient } from '@relay-sdk/sdk-node';

const relay = new RelayClient({ apiKey: process.env.RELAY_API_KEY! });
const app = express();

app.post('/webhooks/relay', express.raw({ type: 'application/json' }), (req, res) => {
  const payload = req.body.toString('utf8');
  const signature = req.header('x-relay-signature') || '';

  const result = relay.webhooks.verifySignature(
    payload,
    signature,
    process.env.RELAY_WEBHOOK_SECRET!
  );

  if (!result.valid) {
    console.warn('SendRelay webhook rejected:', result.error);
    return res.status(401).send('Invalid signature');
  }

  const event = JSON.parse(payload);
  // handle event...
  res.status(200).send('ok');
});
```

## WebSocket Token Generation

Use this on your backend to mint scoped tokens for browser/mobile SDKs.

```ts
const wsToken = await relay.auth.createWebSocketToken({
  scope: ['task:task-123', 'task:task-456'],
  expiresIn: 1800, // seconds (60..7200)
});

// Send wsToken.token to client
```

Rules:
- `scope` is required and each item must be `type:id`.
- `expiresIn` must be between `60` and `7200` seconds.

## Error Handling

```ts
import {
  ApiError,
  NetworkError,
  ValidationError,
} from '@relay-sdk/sdk-node';

try {
  await relay.tasks.create({ /* ... */ } as any);
} catch (error) {
  if (error instanceof ValidationError) {
    console.error('Invalid input:', error.message, error.field);
  } else if (error instanceof NetworkError) {
    console.error('Network/timeout error:', error.message);
  } else if (error instanceof ApiError) {
    console.error('SendRelay API error:', error.statusCode, error.code, error.message);
    console.error('Details:', error.details);
  } else {
    console.error('Unknown error:', error);
  }
}
```

### Common errors

Errors are `ApiError` with `statusCode`, `code`, `message` and `details`. Validation failures (`422 VALIDATION_ERROR`) list each problem in the `details` array; a `ValidationError` is thrown client-side before any request is sent (e.g. a malformed API key). Full list: [docs.sendrelay.com.ng/reference/errors](https://docs.sendrelay.com.ng/reference/errors).

| Status | `code` | Cause | Fix |
|---|---|---|---|
| 401 | `MISSING_API_KEY` / `MALFORMED_API_KEY` | `X-Relay-Key` missing or not a full `sk_test_...`/`sk_live_...` key | Copy the whole key (shown once) with no quotes or spaces |
| 401 | `INVALID_API_KEY` | Key unknown, revoked or expired | Use the right key for this environment or create a new one |
| 401 | `API_KEY_MODE_MISMATCH` | The `sk_test_`/`sk_live_` part was edited | Use the key exactly as issued |
| 403 | `VERIFICATION_REQUIRED` | Live key or live-mode webhook before business verification is approved | Obtain business approval in Settings > Business profile; test mode needs no approval |
| 403 | `ONBOARDING_INCOMPLETE` | Live key or live-mode webhook before the business profile is submitted | Finish onboarding in the dashboard |
| 429 | `RATE_LIMITED` | Burst limit (600 requests/min per API key) | Retried automatically with backoff |
| 429 | `TEST_QUOTA_EXCEEDED` / `TEST_CONCURRENCY_EXCEEDED` | Test-mode simulation limit reached | Not retried. Wait, or submit your profile / get verified to raise the limit |
| 400 | `BAD_REQUEST` | `Idempotency-Key` missing on `tasks.create` | Pass `{ idempotencyKey }` as the second argument (the SDK does not generate one) |
| 422 | `VALIDATION_ERROR` | Payload failed validation | Read the `details` array |
| 404 / 409 | `QUOTE_NOT_FOUND` / `QUOTE_EXPIRED` / `QUOTE_CONSUMED` | Unknown/other-account/opposite-mode, expired or already used quote | Request a new quote |
| 409 | `QUOTE_MODE_UNKNOWN` / `QUOTE_UNAVAILABLE` | Legacy unknown mode or concurrent quote consumption | Request a fresh quote in the create mode; retry an existing task with its original key and mode |
| 409 | `IDEMPOTENCY_MODE_MISMATCH` | Key belongs to a task in another mode | Retry with original mode, or use a new key for a separate task |
| 409 | `TASK_CREATION_IN_PROGRESS` | A create with this key is still being processed | Retry with the **same** key. If it persists, contact support; don't switch keys while payment is uncertain |
| 422 | `QUOTE_PAYLOAD_MISMATCH` | Create payload differs from the quoted one | Send the same payload you quoted |
| 409 | `INSUFFICIENT_WALLET_BALANCE` | Wallet lower than task total (amounts in kobo) | Top up under Wallet |

## Money Format

All monetary amounts are in **kobo** (`100 kobo = ₦1.00`).

```ts
const totalKobo = 575663;
const totalNaira = (totalKobo / 100).toFixed(2); // "5756.63"
```

## Related SDKs

- Browser real-time client: `@relay-sdk/sdk-browser`
- Flutter real-time client: `relay_flutter`

## License

MIT

## For SendRelay contributors

These notes apply when running against a local or reduced development stage of the SendRelay API, not to normal integrations.

### Local HTTP integration check

With the local Worker running, inspect the HTTP preflight without sending credentials:

```bash
curl -i -X OPTIONS http://localhost:8787/v1/sdk/tasks \
  -H 'Origin: http://localhost:3000' \
  -H 'Access-Control-Request-Method: POST' \
  -H 'Access-Control-Request-Headers: Authorization, Content-Type, x-relay-key'
```

Expect status `204`, wildcard allowed Origin, `Vary: Access-Control-Request-Headers`,
and `Authorization,Content-Type,x-relay-key` in allowed headers. The Hono default
method list includes `QUERY`; use the documented method for each SendRelay endpoint.
A successful preflight does not authorize an API request. This server SDK does not
perform browser preflights; keep API keys on the backend.

### Reduced dev configuration

The reduced `dev` stage supports approved test-mode simulation, with provider
integrations held. Point the SDK at the operator-supplied dev URL and use an
approved test key:

```ts
const relay = new RelayClient({
  apiKey: process.env.RELAY_TEST_API_KEY!,
  baseUrl: devApiUrl,
  maxRetries: 0, // A disabled integration cannot be enabled by retrying.
});
```

Live quotes/tasks, payment callbacks, payment methods/topups, payouts and bank
verification, provider routes, upload presigns, push configuration, built-in
webhook test receivers and legacy CAPTCHA auth return HTTP 503 with
`DEV_PROVIDER_DISABLED`. External webhook/email delivery is held on this stage.
Missing required auth bindings return `DEV_AUTH_NOT_CONFIGURED`. Production
configuration is unchanged. Creating the tutorial identity, key or webhook still
requires its separate authorization; this example creates none of them.
