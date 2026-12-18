/**
 * SendRelay SDK for Node.js - Server SDK
 *
 * Official **server-side** SDK for integrating with the SendRelay delivery platform from Node.js applications.
 *
 * **⚠️ Server-Side Only:** This SDK requires a server-side API key and should never be used in
 * browser/frontend applications. For client-side applications, use:
 * - Browser applications: @relay-sdk/sdk-browser (Browser SDK)
 * - Mobile applications: relay_flutter (Mobile SDK)
 *
 * @example Server-Side Task Creation
 * ```typescript
 * import { RelayClient } from '@relay-sdk/sdk-node';
 *
 * // Initialize with server-side API key (keep secure!)
 * const relay = new RelayClient({
 *   apiKey: process.env.RELAY_API_KEY, // Server-side only!
 * });
 *
 * // Create a delivery task
 * const result = await relay.tasks.create({
 *   taskType: 'PACKAGE_DELIVERY',
 *   stages: [
 *     {
 *       type: 'PICKUP',
 *       location: { latitude: 6.5244, longitude: 3.3792, address: 'Pickup' },
 *       instructions: 'Call on arrival',
 *       items: [{ name: 'Package', estimatedValue: 100000, estimatedWeight: 'STANDARD', estimatedSize: 'BOX' }],
 *     },
 *     {
 *       type: 'DROPOFF',
 *       location: { latitude: 6.4281, longitude: 3.4219, address: 'Dropoff' },
 *       instructions: 'Leave at front desk',
 *     },
 *   ],
 * });
 * ```
 *
 * @example Generate WebSocket Token for Client
 * ```typescript
 * // Generate token for frontend client to track task
 * const { token } = await relay.auth.createWebSocketToken({
 *   scope: [`task:${result.task.id}`],
 *   expiresIn: 3600, // 1 hour
 * });
 *
 * // Send token to frontend (e.g., via API endpoint)
 * res.json({ wsToken: token });
 * ```
 *
 * @packageDocumentation
 * @module @relay-sdk/sdk-node
 */

// Main client
export { RelayClient, type RelayClientOptions } from './client';
export type { FetchLike } from './utils/http';

// Default export
export { RelayClient as default } from './client';

// Errand stage builders
export { Errand, type ErrandStageOptions } from './errand';

// Error classes
export {
	RelayError,
	ApiError,
	NetworkError,
	ValidationError,
} from './errors';

// Type definitions
export type {
	// Common types
	Location,
	Contact,
	PaginationMeta,
	PaginatedResponse,
	ApiResponse,
	ISOTimestamp,
	UUID,
	AmountInKobo,
	// Task types
	TaskType,
	PooledWave,
	PooledWindowRequest,
	PooledState,
	TaskPooledWindow,
	PooledQuoteWindow,
	TaskStatus,
	Priority,
	StageType,
	StageStatus,
	Weight,
	Size,
	VehicleType,
	PaymentStatus,
	PaymentMethod,
	Item,
	Passenger,
	Stage,
	Preferences,
	RiderRatingSummary,
	RiderVehicleSummary,
	RiderSnippet,
	Task,
	TaskWithRider,
	TaskRecord,
	CreateTaskRequest,
	CreateTaskResponse,
	TaskQuoteRequest,
	PricingBreakdown,
	TaskQuoteResponse,
	ListTasksRequest,
	TaskListItem,
	ListTasksResponse,
	GetTaskResponse,
	ManualAssignRequest,
	ManualAssignResponse,
	CancelTaskRequest,
	CancelTaskResponse,
	RatingRequest,
	SubmitRatingResponse,
	TaskLiveEta,
	TaskRating,
	DisputeRequest,
	DisputeTaskResponse,
	AvailableRider,
	AvailableRidersRequest,
	AvailableRidersResponse,
	TaskCompletionCode,
	CompletionCodeRequest,
	DispatchOptions,
	StageContact,
	UpdateTaskRequest,
	TrackingLinkRequest,
	TrackingLinkResponse,
	// Presence types
	PresenceResolution,
	PresenceDensity,
	PresencePoint,
	PresenceCell,
	PresenceRequest,
	PresenceResponse,
	// Webhook types
	SubscribableWebhookEventType,
	VerificationWebhookEventType,
	WebhookEventType,
	WebhookMode,
	Webhook,
	CreateWebhookResponse,
	CreateWebhookRequest,
	UpdateWebhookRequest,
	ListWebhooksResponse,
	WebhookSignatureVerification,
	RedeliverWebhookRequest,
	RedeliverWebhookResponse,
	// Event log types
	RelayEvent,
	ListEventsRequest,
	ListEventsResponse,
	TaskEventsResponse,
	// Errand types
	WorkStageType,
	IfUnavailable,
	PayWith,
	CustomEffort,
	QuestionType,
	StageFailureReason,
	StageSkipReason,
	PurchaseItem,
	ErrandQuestion,
	MerchantAccount,
	StageSimulate,
	OpeningHours,
	WorkStageFields,
	ApprovalsPolicy,
	PurchaseItemResult,
	StageResult,
	ApprovalKind,
	ApprovalStatus,
	Approval,
	ApprovalDecisionRequest,
	ListApprovalsResponse,
	ErrandSummary,
	ErrandBillLine,
	ErrandQuotePricing,
	ErrandFinalBill,
	ErrandPricing,
	TaskSchedule,
	ErrandWarningCode,
	ErrandWarning,
	ErrandOptions,
	FileViewResponse,
	// Insurance claim types
	Claim,
	ClaimFile,
	ClaimFileContentType,
	ClaimIncidentType,
	ClaimState,
	ClaimStatus,
	ClaimUpload,
	CreateClaimUploadRequest,
	FileClaimRequest,
	RespondToClaimRequest,
	// Account, wallet and API key types
	Account,
	AccountKind,
	AccountLimits,
	AccountVerification,
	ApiKeyRevoked,
	Branding,
	CreateLogoUploadRequest,
	ListWalletTransactionsRequest,
	ListWalletTransactionsResponse,
	LogoUpload,
	UpdateBrandingRequest,
	VerificationStatus,
	Wallet,
	WalletTransaction,
	WalletTransactionType,
	CreateWalletTopupRequest,
	WalletTopup,
} from './types';

// Auth types
export type {
	CreateWebSocketTokenRequest,
	WebSocketToken,
} from './resources/auth';
