/**
 * The key's own account, its wallet and the key itself.
 */

/** The business profile tracking pages show (Settings › Tracking page). Empty fields fall back to `defaults`. */
export interface Branding {
	displayName: string | null;
	logoUrl: string | null;
	/** A colour like `#0A8A5C`. */
	accentColor: string | null;
	supportPhone: string | null;
	supportEmail: string | null;
	whatsapp: string | null;
	/** "Back to store": an https page on the business profile's website. */
	websiteUrl: string | null;
	updatedAt: string | null;
	/** Whether live tracking pages show the custom name, logo and website link: true once the business is verified. */
	brandingActive: boolean;
	defaults: { name: string; supportPhone: string | null; supportEmail: string | null; website: string | null };
}

export type VerificationStatus = 'NOT_VERIFIED' | 'PENDING' | 'UPDATE_PENDING' | 'VERIFIED' | 'REJECTED';

/** `INDIVIDUAL`: a person who signed up from a first-party app (SendGo). Every other account is `BUSINESS`. */
export type AccountKind = 'BUSINESS' | 'INDIVIDUAL';

/** An individual's caps and today's use (Lagos day), in kobo. */
export interface AccountLimits {
	/** The most the wallet may hold. */
	maxWalletBalance: number;
	/** The most live deliveries may cost in one day. */
	dailySpend: number;
	/** The most live deliveries in one day. */
	dailyTasks: number;
	today: { day: string; spend: number; tasks: number };
}

export interface AccountVerification {
	status: VerificationStatus;
	/** Profile fields still to fill in before review (`identity` for an individual). */
	missing: string[];
	rejectionNote: string | null;
	/** The dashboard page where the account completes or fixes its verification. */
	verifyUrl: string;
	/** Individuals only: where their phone and identity steps stand. */
	individual?: {
		phone: 'NEEDED' | 'VERIFIED' | 'UNAVAILABLE';
		identity: 'NEEDED' | 'WAITING' | 'REVIEW' | 'PASSED' | 'REJECTED' | 'UNAVAILABLE';
	};
}

export interface Account {
	id: string;
	name: string;
	/** The key's mode. */
	mode: 'live' | 'test';
	/** `BUSINESS` unless the account is a person's, created from a first-party app. Missing on older servers: read as `BUSINESS`. */
	kind?: AccountKind;
	/** Whether live keys work: the business profile (or an individual's identity) is verified. */
	liveEnabled: boolean;
	/** Individuals' caps; null for businesses. */
	limits?: AccountLimits | null;
	verification: AccountVerification;
	branding: Branding;
}

/** Only the fields sent change; `null` clears one. */
export interface UpdateBrandingRequest {
	displayName?: string | null;
	/** The `key` from `account.createLogoUpload()`, once the image is uploaded. */
	logo?: string | null;
	accentColor?: string | null;
	supportPhone?: string | null;
	supportEmail?: string | null;
	whatsapp?: string | null;
	websiteUrl?: string | null;
}

export interface CreateLogoUploadRequest {
	contentType: 'image/png' | 'image/jpeg' | 'image/webp';
}

export interface LogoUpload {
	/** PUT the image here with the same Content-Type before `expiresAt`. */
	uploadUrl: string;
	/** Pass as `logo` to `account.updateBranding()` once uploaded. */
	key: string;
	contentType: string;
	maxFileSize: number;
	expiresAt: string;
}

export interface Wallet {
	/** In kobo. Live tasks are paid from it; test tasks are free. */
	balance: number;
	currency: 'NGN';
	lowBalanceAlert: { enabled: boolean; threshold: number };
	/** A bank account that tops the wallet up by transfer. Null until one is issued. */
	fundingAccount: { bank: string; number: string; name: string } | null;
}

export interface CreateWalletTopupRequest {
	/** In kobo, from 500000 (₦5,000) to 10000000000. */
	amount: number;
	/** Where checkout sends the person back to, on your app's registered address. SendRelay adds `status`, `tx_ref` and `transaction_id`. */
	returnUrl: string;
}

/** A wallet top-up through SendRelay's hosted checkout (card, bank transfer or USSD). */
export interface WalletTopup {
	id: string;
	status: 'PENDING' | 'COMPLETED' | 'FAILED';
	/** In kobo. */
	amount: number;
	currency: 'NGN';
	/** How it was paid, once completed: `CARD`, `BANK_TRANSFER` or `USSD`. */
	method: string | null;
	/** Send the person here to pay. Null once settled or expired. */
	checkoutUrl: string | null;
	expiresAt: string | null;
	createdAt: string;
	/** The wallet balance now, in kobo. */
	balance: number;
}

export type WalletTransactionType =
	| 'WALLET_TOPUP'
	| 'LAUNCH_CREDIT'
	| 'INSURANCE_PAYOUT'
	| 'PAYOUT'
	| 'REFUND'
	| 'TASK_DEBIT'
	| 'TASK_EARNINGS'
	| 'DISPUTE_REFUND'
	| 'PRE_AUTH_HOLD'
	| 'PRE_AUTH_CAPTURE'
	| 'PRE_AUTH_VOID';

export interface WalletTransaction {
	id: string;
	userId: string;
	userType: string;
	reference: string;
	method: string;
	type: WalletTransactionType;
	status: 'COMPLETED' | 'PENDING' | 'RELEASED' | 'DISPUTED' | 'REFUNDED' | 'SPLIT' | 'FAILED';
	/** In kobo; negative for money out. */
	amount: number;
	description: string;
	balanceAfter: number | null;
	taskId: string | null;
	receiptUrl: string | null;
	releaseAt: string | null;
	releasedAt: string | null;
	disputedAt: string | null;
	disputeId: string | null;
	createdAt: string;
	updatedAt: string;
}

export interface ListWalletTransactionsRequest {
	limit?: number;
	cursor?: string;
	order?: 'asc' | 'desc';
	type?: WalletTransactionType;
	/** Only this task's debits and refunds. */
	taskId?: string;
}

export interface ListWalletTransactionsResponse {
	data: WalletTransaction[];
	hasMore: boolean;
	cursor: string | null;
}

export interface ApiKeyRevoked {
	id: string;
	revoked: true;
}
