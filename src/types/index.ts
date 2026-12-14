export type Language = 'en' | 'tr';

export type UserRole = 'user' | 'admin';

export type UserStatus = 'active' | 'suspended' | 'pending_verification';

export type PackageTierId = 'starter' | 'pro' | 'advanced' | 'ultimate';

export interface MiningPackage {
  id: PackageTierId;
  tierOrder: number;
  name: string;
  priceUsdt: number;
  hashrateMhs: number;
  durationDays: number;
  dailyRatePercent: number;
  featured?: boolean;
  algorithm: 'Scrypt';
  settlementCurrency: 'USDT';
  network: 'TRC20';
  uptimeGuarantee: number;
  hardwareClass: string;
}

export interface UserAccount {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  status: UserStatus;
  emailVerified: boolean;
  twoFactorEnabled: boolean;
  availableBalance: number;
  contractBalance: number;
  realizedRewards: number;
  referralCode: string;
  referredBy?: string;
  trc20PayoutAddress?: string;
  country?: string;
  createdAt: string;
  lastLoginAt: string;
}

export type ContractStatus = 'active' | 'pending' | 'completed' | 'paused' | 'cancelled';

export interface MiningContract {
  id: string;
  userId: string;
  userEmail: string;
  packageId: PackageTierId;
  packageName: string;
  principalUsdt: number;
  hashrateMhs: number;
  durationDays: number;
  dailyRatePercent: number;
  dailyRewardUsdt: number;
  totalProjectedRewardUsdt: number;
  accruedBeforePauseUsdt: number;
  status: ContractStatus;
  startDate: string;
  endDate: string;
  createdAt: string;
  workerId: string;
}

export type TransactionStatus = 'pending' | 'approved' | 'completed' | 'rejected';

export type DepositStatus = 'pending' | 'approved' | 'rejected';

export interface DepositRecord {
  id: string;
  userId: string;
  userEmail: string;
  amountUsdt: number;
  txHash: string;
  network: 'TRC20';
  depositAddress: string;
  targetPackageId?: PackageTierId;
  status: DepositStatus;
  createdAt: string;
  reviewedAt?: string;
  notes?: string;
}

export type WithdrawalStatus = 'pending' | 'approved' | 'completed' | 'rejected';

export interface WithdrawalRecord {
  id: string;
  userId: string;
  userEmail: string;
  amountUsdt: number;
  feeUsdt: number;
  netAmountUsdt: number;
  destinationAddress: string;
  network: 'TRC20';
  txHash?: string;
  status: WithdrawalStatus;
  createdAt: string;
  reviewedAt?: string;
  notes?: string;
}

export type LedgerEntryType =
  | 'deposit'
  | 'withdrawal'
  | 'contract_purchase'
  | 'mining_reward'
  | 'referral_bonus'
  | 'adjustment';

export interface LedgerTransaction {
  id: string;
  userId: string;
  userEmail: string;
  type: LedgerEntryType;
  amountUsdt: number;
  feeUsdt?: number;
  status: TransactionStatus;
  reference: string;
  network: 'TRC20' | 'INTERNAL';
  createdAt: string;
}

export interface InfrastructureNode {
  id: string;
  name: string;
  region: string;
  hardwareModel: string;
  totalHashrateMhs: number;
  activeWorkers: number;
  totalWorkers: number;
  powerDrawKw: number;
  temperatureC: number;
  uptimePercent: number;
  status: 'operational' | 'degraded' | 'maintenance';
}

export interface MiningPool {
  id: string;
  name: string;
  protocol: string;
  endpoint: string;
  algorithm: 'Scrypt';
  hashrateSharePercent: number;
  currentHashrateMhs: number;
  rejectRatePercent: number;
  latencyMs: number;
  status: 'connected' | 'standby' | 'degraded';
}

export interface ServiceStatusItem {
  id: 'website' | 'auth' | 'payments' | 'provider' | 'pool';
  nameKey: string;
  status: 'operational' | 'degraded' | 'maintenance';
  uptimePercent: number;
  latencyMs: number;
  lastChecked: string;
}

export type TicketStatus = 'open' | 'in_progress' | 'resolved' | 'closed';

export interface SupportTicket {
  id: string;
  userId?: string;
  name: string;
  email: string;
  subject: string;
  category: string;
  message: string;
  status: TicketStatus;
  adminReply?: string;
  createdAt: string;
  updatedAt: string;
}

export interface PlatformNotification {
  id: string;
  title: string;
  message: string;
  audience: 'all' | 'users' | 'admins';
  severity: 'info' | 'warning' | 'success';
  createdAt: string;
  active: boolean;
}

export interface AuditLogEntry {
  id: string;
  actorEmail: string;
  action: string;
  targetType: 'deposit' | 'withdrawal' | 'contract' | 'user' | 'package' | 'ticket' | 'system' | 'notification';
  targetId: string;
  details: string;
  createdAt: string;
}

export interface SystemSettings {
  emergencyPause: boolean;
  maintenanceMode: boolean;
  minWithdrawalUsdt: number;
  withdrawalFeeUsdt: number;
  depositAddressTrc20: string;
  autoApproveVerifiedContracts: boolean;
  referralCommissionPercent: number;
}

export interface PublicPaymentEntry {
  id: string;
  type: 'deposit' | 'withdrawal';
  maskedUser: string;
  amountUsdt: number;
  txHash: string;
  network: 'TRC20';
  status: 'completed' | 'approved';
  timestamp: string;
}

export interface ToastItem {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  title: string;
  message?: string;
}
