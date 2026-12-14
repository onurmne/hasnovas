import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  ADMIN_EMAIL,
  ADMIN_PASSWORD_DEFAULT,
  INITIAL_AUDIT_LOGS,
  INITIAL_CONTRACTS,
  INITIAL_DEPOSITS,
  INITIAL_INFRASTRUCTURE,
  INITIAL_NOTIFICATIONS,
  INITIAL_POOLS,
  INITIAL_SERVICE_STATUS,
  INITIAL_SETTINGS,
  INITIAL_TICKETS,
  INITIAL_TRANSACTIONS,
  INITIAL_USERS,
  INITIAL_WITHDRAWALS,
  PUBLIC_RECENT_PAYMENTS,
  SCRYPT_PACKAGES,
} from '../data/mockData';
import { supabase, supabaseConfig } from '../lib/supabase';
import { translations, type TranslationSchema } from '../i18n';
import type {
  AuditLogEntry,
  DepositRecord,
  InfrastructureNode,
  Language,
  LedgerTransaction,
  MiningContract,
  MiningPackage,
  MiningPool,
  PackageTierId,
  PlatformNotification,
  PublicPaymentEntry,
  ServiceStatusItem,
  SupportTicket,
  SystemSettings,
  TicketStatus,
  ToastItem,
  UserAccount,
  WithdrawalRecord,
} from '../types';
import { calculateDailyReward, calculateTotalProjectedReward, roundTo, validateWithdrawalRequest } from '../utils/roi';

const STATE_STORAGE_KEY = 'hashnova_platform_state_v1';
const LANG_STORAGE_KEY = 'hashnova_lang_v1';

interface PersistedState {
  users: UserAccount[];
  packages: MiningPackage[];
  contracts: MiningContract[];
  deposits: DepositRecord[];
  withdrawals: WithdrawalRecord[];
  transactions: LedgerTransaction[];
  infrastructure: InfrastructureNode[];
  pools: MiningPool[];
  serviceStatuses: ServiceStatusItem[];
  tickets: SupportTicket[];
  notifications: PlatformNotification[];
  auditLogs: AuditLogEntry[];
  settings: SystemSettings;
  publicPayments: PublicPaymentEntry[];
  currentUserId: string | null;
}

function createInitialState(): PersistedState {
  return {
    users: INITIAL_USERS,
    packages: SCRYPT_PACKAGES,
    contracts: INITIAL_CONTRACTS,
    deposits: INITIAL_DEPOSITS,
    withdrawals: INITIAL_WITHDRAWALS,
    transactions: INITIAL_TRANSACTIONS,
    infrastructure: INITIAL_INFRASTRUCTURE,
    pools: INITIAL_POOLS,
    serviceStatuses: INITIAL_SERVICE_STATUS,
    tickets: INITIAL_TICKETS,
    notifications: INITIAL_NOTIFICATIONS,
    auditLogs: INITIAL_AUDIT_LOGS,
    settings: INITIAL_SETTINGS,
    publicPayments: PUBLIC_RECENT_PAYMENTS,
    currentUserId: null,
  };
}

function loadPersistedState(): PersistedState {
  try {
    const raw = localStorage.getItem(STATE_STORAGE_KEY);
    if (!raw) return createInitialState();
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    const defaults = createInitialState();
    return {
      ...defaults,
      ...parsed,
      users: parsed.users && parsed.users.length > 0 ? parsed.users : defaults.users,
      packages: parsed.packages && parsed.packages.length === 4 ? parsed.packages : defaults.packages,
      settings: parsed.settings ? { ...defaults.settings, ...parsed.settings } : defaults.settings,
    };
  } catch {
    return createInitialState();
  }
}

function makeId(prefix: string): string {
  return `${prefix}-${Math.floor(10000 + Math.random() * 89999)}`;
}

function makeHexHash(): string {
  const chars = 'abcdef0123456789';
  let out = '';
  for (let i = 0; i < 64; i += 1) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return out;
}

function maskEmail(email: string): string {
  const [local, domain] = email.split('@');
  if (!local || !domain) return 'user***@hashnova.io';
  return `${local.slice(0, 2)}***@${domain}`;
}

function mapProfileRow(row: Record<string, unknown>): UserAccount {
  const email = String(row.email || '');
  const role: 'user' | 'admin' =
    row.role === 'admin' || email.toLowerCase() === ADMIN_EMAIL ? 'admin' : 'user';
  return {
    id: String(row.id),
    name: String(row.full_name || email.split('@')[0] || 'User'),
    email,
    passwordHash: '',
    role,
    status: row.status === 'suspended' ? 'suspended' : 'active',
    emailVerified: true,
    twoFactorEnabled: false,
    availableBalance: Number(row.available_balance_usdt ?? 0),
    contractBalance: 0,
    realizedRewards: 0,
    referralCode: String(row.referral_code || `HN-${String(row.id).slice(0, 6).toUpperCase()}`),
    createdAt: String(row.created_at || new Date().toISOString()),
    lastLoginAt: String(row.updated_at || new Date().toISOString()),
  };
}

export interface AppContextValue {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: TranslationSchema;
  state: PersistedState;
  currentUser: UserAccount | null;
  toasts: ToastItem[];
  addToast: (toast: Omit<ToastItem, 'id'>) => void;
  dismissToast: (id: string) => void;
  login: (email: string, password: string) => Promise<{ ok: boolean; error?: string; user?: UserAccount }>;
  register: (payload: {
    name: string;
    email: string;
    password: string;
    referralCode?: string;
  }) => Promise<{ ok: boolean; error?: string; user?: UserAccount }>;
  logout: () => Promise<void>;
  verifyEmail: (email?: string) => boolean;
  resetUserPassword: (email: string, newPassword: string) => Promise<boolean>;
  submitDeposit: (payload: {
    amountUsdt: number;
    txHash: string;
    targetPackageId?: PackageTierId;
  }) => Promise<{ ok: boolean; error?: string; deposit?: DepositRecord }>;
  purchaseContractFromBalance: (
    packageId: PackageTierId
  ) => Promise<{ ok: boolean; error?: string; contract?: MiningContract }>;
  submitWithdrawal: (payload: {
    amountUsdt: number;
    destinationAddress: string;
  }) => Promise<{ ok: boolean; error?: string; withdrawal?: WithdrawalRecord }>;
  updateProfile: (payload: { name: string; country?: string; trc20PayoutAddress?: string }) => void;
  toggleTwoFactor: () => void;
  changePassword: (currentPassword: string, newPassword: string) => Promise<{ ok: boolean; error?: string }>;
  submitSupportTicket: (payload: {
    name: string;
    email: string;
    subject: string;
    category: string;
    message: string;
  }) => SupportTicket;
  adminApproveDeposit: (depositId: string, activateContract: boolean) => Promise<void>;
  adminRejectDeposit: (depositId: string, notes?: string) => void;
  adminApproveWithdrawal: (withdrawalId: string) => void;
  adminRejectWithdrawal: (withdrawalId: string, notes?: string) => void;
  adminActivateContract: (contractId: string) => void;
  adminToggleContractPause: (contractId: string) => void;
  adminToggleUserStatus: (userId: string) => void;
  adminUpdatePackage: (packageId: PackageTierId, patch: Partial<MiningPackage>) => void;
  adminUpdateTicketStatus: (ticketId: string, status: TicketStatus, adminReply?: string) => void;
  adminPublishNotification: (payload: {
    title: string;
    message: string;
    audience: PlatformNotification['audience'];
    severity: PlatformNotification['severity'];
  }) => void;
  adminToggleEmergencyPause: () => void;
  adminUpdateSettings: (patch: Partial<SystemSettings>) => void;
  refreshFromSupabase: () => Promise<void>;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<Language>(() => {
    try {
      const saved = localStorage.getItem(LANG_STORAGE_KEY);
      return saved === 'tr' ? 'tr' : 'en';
    } catch {
      return 'en';
    }
  });

  const [state, setState] = useState<PersistedState>(loadPersistedState);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  useEffect(() => {
    document.documentElement.lang = language;
    try {
      localStorage.setItem(LANG_STORAGE_KEY, language);
    } catch {
      // ignore storage quota errors
    }
  }, [language]);

  useEffect(() => {
    try {
      localStorage.setItem(STATE_STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage quota errors
    }
  }, [state]);

  const setLanguage = useCallback((lang: Language) => {
    setLanguageState(lang);
  }, []);

  const t = translations[language];

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const addToast = useCallback(
    (toast: Omit<ToastItem, 'id'>) => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev, { ...toast, id }]);
      setTimeout(() => {
        dismissToast(id);
      }, 4500);
    },
    [dismissToast]
  );

  const syncSupabaseState = useCallback(async (authUserId?: string | null) => {
    if (!supabase || !supabaseConfig.isConfigured) return;

    const { data: sessionData } = await supabase.auth.getSession();
    const activeAuthId = authUserId !== undefined ? authUserId : sessionData.session?.user?.id ?? null;

    const [
      { data: pkgRows },
      { data: profileRows },
      { data: contractRows },
      { data: depositRows },
      { data: withdrawalRows },
      { data: ledgerRows },
      { data: ticketRows },
      { data: auditRows },
    ] = await Promise.all([
      supabase.from('packages').select('*').order('tier_order', { ascending: true }),
      supabase.from('profiles').select('*'),
      supabase.from('contracts').select('*').order('created_at', { ascending: false }),
      supabase.from('deposits').select('*').order('created_at', { ascending: false }),
      supabase.from('withdrawals').select('*').order('created_at', { ascending: false }),
      supabase.from('ledger_entries').select('*').order('created_at', { ascending: false }),
      supabase.from('support_tickets').select('*').order('created_at', { ascending: false }),
      supabase.from('audit_logs').select('*').order('created_at', { ascending: false }),
    ]);

    setState((prev) => {
      const mappedPackages: MiningPackage[] =
        pkgRows && pkgRows.length === 4
          ? pkgRows.map((p) => {
              const id = (p.id as PackageTierId) || 'starter';
              const fallback = SCRYPT_PACKAGES.find((x) => x.id === id) || SCRYPT_PACKAGES[0];
              return {
                ...fallback,
                id,
                tierOrder: Number(p.tier_order ?? fallback.tierOrder),
                name: String(p.name ?? fallback.name),
                priceUsdt: Number(p.price_usdt ?? fallback.priceUsdt),
                hashrateMhs: Number(p.hashrate_mh ?? fallback.hashrateMhs),
                durationDays: Number(p.duration_days ?? fallback.durationDays),
                dailyRatePercent: Number(p.daily_rate_percent ?? fallback.dailyRatePercent),
              };
            })
          : prev.packages;

      const profilesList = (profileRows || []).map((r) => mapProfileRow(r as Record<string, unknown>));
      const profileById = new Map<string, UserAccount>();
      for (const prof of profilesList) {
        profileById.set(prof.id, prof);
      }

      const mappedContracts: MiningContract[] = (contractRows || []).map((c) => {
        const uid = String(c.user_id);
        const ownerEmail = profileById.get(uid)?.email || '';
        const pkgId = (c.package_id as PackageTierId) || 'starter';
        const principal = Number(c.principal_usdt ?? 0);
        const days = Number(c.duration_days ?? 30);
        const rate = Number(c.daily_rate_percent ?? 2.2);
        const dailyReward = Number(c.daily_reward_usdt ?? calculateDailyReward(principal, rate));
        return {
          id: String(c.id),
          userId: uid,
          userEmail: ownerEmail,
          packageId: pkgId,
          packageName: String(c.package_name || 'Starter'),
          principalUsdt: principal,
          hashrateMhs: Number(c.hashrate_mh ?? 50),
          durationDays: days,
          dailyRatePercent: rate,
          dailyRewardUsdt: dailyReward,
          totalProjectedRewardUsdt: calculateTotalProjectedReward(principal, rate, days),
          accruedBeforePauseUsdt: Number(c.total_rewards_paid_usdt ?? 0),
          status: (c.status as MiningContract['status']) || 'active',
          startDate: String(c.start_date || c.created_at || new Date().toISOString()),
          endDate: String(c.end_date || new Date().toISOString()),
          createdAt: String(c.created_at || new Date().toISOString()),
          workerId: `HN-SCR-${String(c.id).slice(0, 6).toUpperCase()}`,
        };
      });

      const enrichedUsers: UserAccount[] = profilesList.map((u) => {
        const userContracts = mappedContracts.filter((c) => c.userId === u.id);
        const contractBalance = userContracts
          .filter((c) => c.status === 'active' || c.status === 'pending')
          .reduce((sum, c) => sum + c.principalUsdt, 0);
        const realizedRewards = userContracts.reduce((sum, c) => sum + c.accruedBeforePauseUsdt, 0);
        return {
          ...u,
          contractBalance: roundTo(contractBalance, 2),
          realizedRewards: roundTo(realizedRewards, 2),
        };
      });

      const mappedDeposits: DepositRecord[] = (depositRows || []).map((d) => {
        const uid = String(d.user_id);
        return {
          id: String(d.id),
          userId: uid,
          userEmail: profileById.get(uid)?.email || '',
          amountUsdt: Number(d.amount_usdt ?? 0),
          txHash: String(d.tx_hash || ''),
          network: 'TRC20',
          depositAddress: String(d.deposit_address || prev.settings.depositAddressTrc20),
          targetPackageId: (d.package_id as PackageTierId | undefined) || undefined,
          status:
            d.status === 'completed'
              ? 'approved'
              : d.status === 'rejected'
              ? 'rejected'
              : 'pending',
          createdAt: String(d.created_at || new Date().toISOString()),
          reviewedAt: d.processed_at ? String(d.processed_at) : undefined,
          notes: d.admin_note ? String(d.admin_note) : undefined,
        };
      });

      const mappedWithdrawals: WithdrawalRecord[] = (withdrawalRows || []).map((w) => {
        const uid = String(w.user_id);
        return {
          id: String(w.id),
          userId: uid,
          userEmail: profileById.get(uid)?.email || '',
          amountUsdt: Number(w.amount_usdt ?? 0),
          feeUsdt: Number(w.network_fee_usdt ?? 1),
          netAmountUsdt: Number(w.net_amount_usdt ?? 0),
          destinationAddress: String(w.wallet_address || ''),
          network: 'TRC20',
          txHash: w.tx_hash ? String(w.tx_hash) : undefined,
          status: (w.status as WithdrawalRecord['status']) || 'pending',
          createdAt: String(w.created_at || new Date().toISOString()),
          reviewedAt: w.processed_at ? String(w.processed_at) : undefined,
          notes: w.admin_note ? String(w.admin_note) : undefined,
        };
      });

      const mappedTransactions: LedgerTransaction[] = (ledgerRows || []).map((l) => {
        const uid = String(l.user_id);
        const rawType = String(l.entry_type || 'adjustment');
        const mappedType: LedgerTransaction['type'] =
          rawType === 'contract_allocation'
            ? 'contract_purchase'
            : rawType === 'principal_return'
            ? 'adjustment'
            : (rawType as LedgerTransaction['type']);
        return {
          id: String(l.id),
          userId: uid,
          userEmail: profileById.get(uid)?.email || '',
          type: mappedType,
          amountUsdt: Number(l.amount_usdt ?? 0),
          status: (l.status as LedgerTransaction['status']) || 'completed',
          reference: String(l.reference || ''),
          network: rawType === 'deposit' || rawType === 'withdrawal' ? 'TRC20' : 'INTERNAL',
          createdAt: String(l.created_at || new Date().toISOString()),
        };
      });

      const mappedTickets: SupportTicket[] = (ticketRows || []).map((tk) => {
        const email = String(tk.email || '');
        return {
          id: String(tk.id),
          userId: tk.user_id ? String(tk.user_id) : undefined,
          name: email.split('@')[0] || 'User',
          email,
          subject: String(tk.subject || ''),
          category: 'General',
          message: String(tk.message || ''),
          status: (tk.status as TicketStatus) || 'open',
          createdAt: String(tk.created_at || new Date().toISOString()),
          updatedAt: String(tk.created_at || new Date().toISOString()),
        };
      });

      const mappedAudits: AuditLogEntry[] = (auditRows || []).map((a) => ({
        id: String(a.id),
        actorEmail: String(a.actor || ADMIN_EMAIL),
        action: String(a.action || ''),
        targetType: 'system',
        targetId: String(a.target || ''),
        details: `${String(a.action || '')} — ${String(a.target || '')}`,
        createdAt: String(a.created_at || new Date().toISOString()),
      }));

      const completedPayments: PublicPaymentEntry[] = [
        ...mappedDeposits
          .filter((d) => d.status === 'approved')
          .map((d) => ({
            id: `pay-dep-${d.id}`,
            type: 'deposit' as const,
            maskedUser: maskEmail(d.userEmail),
            amountUsdt: d.amountUsdt,
            txHash: `${d.txHash.slice(0, 12)}...${d.txHash.slice(-8)}`,
            network: 'TRC20' as const,
            status: 'approved' as const,
            timestamp: d.reviewedAt || d.createdAt,
          })),
        ...mappedWithdrawals
          .filter((w) => w.status === 'completed')
          .map((w) => ({
            id: `pay-wdr-${w.id}`,
            type: 'withdrawal' as const,
            maskedUser: maskEmail(w.userEmail),
            amountUsdt: w.netAmountUsdt,
            txHash: w.txHash
              ? `${w.txHash.slice(0, 12)}...${w.txHash.slice(-8)}`
              : `${w.destinationAddress.slice(0, 8)}...`,
            network: 'TRC20' as const,
            status: 'completed' as const,
            timestamp: w.reviewedAt || w.createdAt,
          })),
      ].sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

      return {
        ...prev,
        packages: mappedPackages,
        users: enrichedUsers.length > 0 ? enrichedUsers : prev.users,
        contracts: mappedContracts,
        deposits: mappedDeposits,
        withdrawals: mappedWithdrawals,
        transactions: mappedTransactions,
        tickets: mappedTickets,
        auditLogs: mappedAudits,
        publicPayments: completedPayments,
        currentUserId: activeAuthId,
      };
    });
  }, []);

  useEffect(() => {
    if (!supabase || !supabaseConfig.isConfigured) return;

    void syncSupabaseState();

    const { data: authListener } = supabase.auth.onAuthStateChange((_event, session) => {
      void syncSupabaseState(session?.user?.id ?? null);
    });

    return () => {
      authListener.subscription.unsubscribe();
    };
  }, [syncSupabaseState]);

  const currentUser = useMemo(() => {
    if (!state.currentUserId) return null;
    return state.users.find((u) => u.id === state.currentUserId) || null;
  }, [state.currentUserId, state.users]);

  const login = useCallback(
    async (email: string, password: string) => {
      const normalized = email.trim().toLowerCase();

      if (supabase && supabaseConfig.isConfigured) {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: normalized,
          password,
        });
        if (error || !data.user) {
          return { ok: false, error: error?.message || t.auth.errors.invalidCredentials };
        }
        await syncSupabaseState(data.user.id);
        const { data: prof } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', data.user.id)
          .single();
        const mapped = prof ? mapProfileRow(prof as Record<string, unknown>) : undefined;
        return { ok: true, user: mapped };
      }

      const matched = state.users.find((u) => u.email.toLowerCase() === normalized);

      if (normalized === ADMIN_EMAIL && password === ADMIN_PASSWORD_DEFAULT) {
        let adminUser = matched;
        if (!adminUser) {
          adminUser = INITIAL_USERS[0];
          setState((prev) => ({
            ...prev,
            users: [adminUser!, ...prev.users],
            currentUserId: adminUser!.id,
          }));
        } else {
          setState((prev) => ({
            ...prev,
            currentUserId: adminUser!.id,
            users: prev.users.map((u) =>
              u.id === adminUser!.id ? { ...u, lastLoginAt: new Date().toISOString() } : u
            ),
          }));
        }
        return { ok: true, user: adminUser };
      }

      if (!matched || matched.passwordHash !== password) {
        return { ok: false, error: t.auth.errors.invalidCredentials };
      }

      if (matched.status === 'suspended') {
        return { ok: false, error: t.auth.errors.suspended };
      }

      setState((prev) => ({
        ...prev,
        currentUserId: matched.id,
        users: prev.users.map((u) =>
          u.id === matched.id ? { ...u, lastLoginAt: new Date().toISOString() } : u
        ),
      }));

      return { ok: true, user: matched };
    },
    [state.users, syncSupabaseState, t.auth.errors.invalidCredentials, t.auth.errors.suspended]
  );

  const register = useCallback(
    async (payload: { name: string; email: string; password: string; referralCode?: string }) => {
      const normalized = payload.email.trim().toLowerCase();

      if (supabase && supabaseConfig.isConfigured) {
        const { data, error } = await supabase.auth.signUp({
          email: normalized,
          password: payload.password,
          options: {
            data: { full_name: payload.name.trim() },
          },
        });
        if (error) {
          return { ok: false, error: error.message };
        }
        if (data.user) {
          await syncSupabaseState(data.user.id);
        }
        return { ok: true };
      }

      if (state.users.some((u) => u.email.toLowerCase() === normalized)) {
        return { ok: false, error: t.auth.errors.emailExists };
      }
      const newUser: UserAccount = {
        id: makeId('usr'),
        name: payload.name.trim(),
        email: normalized,
        passwordHash: payload.password,
        role: 'user',
        status: 'active',
        emailVerified: false,
        twoFactorEnabled: false,
        availableBalance: 0,
        contractBalance: 0,
        realizedRewards: 0,
        referralCode: `HN-${Math.random().toString(36).slice(2, 7).toUpperCase()}`,
        referredBy: payload.referralCode?.trim() || undefined,
        createdAt: new Date().toISOString(),
        lastLoginAt: new Date().toISOString(),
      };
      setState((prev) => ({
        ...prev,
        users: [newUser, ...prev.users],
        currentUserId: newUser.id,
      }));
      return { ok: true, user: newUser };
    },
    [state.users, syncSupabaseState, t.auth.errors.emailExists]
  );

  const logout = useCallback(async () => {
    setToasts([]);
    if (supabase && supabaseConfig.isConfigured) {
      await supabase.auth.signOut();
    }
    setState((prev) => ({ ...prev, currentUserId: null }));
  }, []);

  const verifyEmail = useCallback(
    (email?: string) => {
      const targetEmail = (email || currentUser?.email || '').toLowerCase();
      if (!targetEmail) return false;
      setState((prev) => ({
        ...prev,
        users: prev.users.map((u) =>
          u.email.toLowerCase() === targetEmail ? { ...u, emailVerified: true } : u
        ),
      }));
      return true;
    },
    [currentUser?.email]
  );

  const resetUserPassword = useCallback(async (email: string, newPassword: string) => {
    const normalized = email.trim().toLowerCase();
    if (supabase && supabaseConfig.isConfigured) {
      const { error } = await supabase.auth.resetPasswordForEmail(normalized);
      return !error;
    }
    let found = false;
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) => {
        if (u.email.toLowerCase() === normalized) {
          found = true;
          return { ...u, passwordHash: newPassword };
        }
        return u;
      }),
    }));
    return found;
  }, []);

  const submitDeposit = useCallback(
    async (payload: { amountUsdt: number; txHash: string; targetPackageId?: PackageTierId }) => {
      if (!currentUser) return { ok: false, error: 'Authentication required' };
      const cleanHash = payload.txHash.trim();
      if (!Number.isFinite(payload.amountUsdt) || payload.amountUsdt < 10 || cleanHash.length < 16) {
        return { ok: false, error: t.dashboard.deposit.validationError };
      }

      if (supabase && supabaseConfig.isConfigured) {
        const { error } = await supabase.from('deposits').insert({
          user_id: currentUser.id,
          package_id: payload.targetPackageId || null,
          amount_usdt: roundTo(payload.amountUsdt, 2),
          network: 'TRC20',
          deposit_address: state.settings.depositAddressTrc20,
          tx_hash: cleanHash,
          status: 'pending',
          admin_note: payload.targetPackageId
            ? `Requested activation for ${payload.targetPackageId.toUpperCase()} tier`
            : 'Balance credit request',
        });
        if (error) {
          return { ok: false, error: error.message };
        }
        await syncSupabaseState(currentUser.id);
        return { ok: true };
      }

      const deposit: DepositRecord = {
        id: makeId('DEP'),
        userId: currentUser.id,
        userEmail: currentUser.email,
        amountUsdt: roundTo(payload.amountUsdt, 2),
        txHash: cleanHash,
        network: 'TRC20',
        depositAddress: state.settings.depositAddressTrc20,
        targetPackageId: payload.targetPackageId,
        status: 'pending',
        createdAt: new Date().toISOString(),
        notes: payload.targetPackageId
          ? `Requested activation for ${payload.targetPackageId.toUpperCase()} tier`
          : 'Balance credit request',
      };

      const ledgerTx: LedgerTransaction = {
        id: makeId('TXN'),
        userId: currentUser.id,
        userEmail: currentUser.email,
        type: 'deposit',
        amountUsdt: deposit.amountUsdt,
        status: 'pending',
        reference: `${deposit.id} · ${cleanHash.slice(0, 12)}...`,
        network: 'TRC20',
        createdAt: deposit.createdAt,
      };

      setState((prev) => ({
        ...prev,
        deposits: [deposit, ...prev.deposits],
        transactions: [ledgerTx, ...prev.transactions],
      }));

      return { ok: true, deposit };
    },
    [currentUser, state.settings.depositAddressTrc20, syncSupabaseState, t.dashboard.deposit.validationError]
  );

  const purchaseContractFromBalance = useCallback(
    async (packageId: PackageTierId) => {
      if (!currentUser) return { ok: false, error: 'Authentication required' };
      if (state.settings.emergencyPause) {
        return { ok: false, error: t.admin.emergencyActiveBanner };
      }
      const pkg = state.packages.find((p) => p.id === packageId);
      if (!pkg) return { ok: false, error: 'Package not found' };
      if (currentUser.availableBalance < pkg.priceUsdt) {
        return { ok: false, error: t.dashboard.withdraw.errors.insufficient_balance };
      }

      const now = new Date();
      const end = new Date(now.getTime() + pkg.durationDays * 86_400_000);
      const dailyRewardUsdt = calculateDailyReward(pkg.priceUsdt, pkg.dailyRatePercent);
      const totalProjectedRewardUsdt = calculateTotalProjectedReward(
        pkg.priceUsdt,
        pkg.dailyRatePercent,
        pkg.durationDays
      );

      if (supabase && supabaseConfig.isConfigured) {
        const nextBal = roundTo(currentUser.availableBalance - pkg.priceUsdt, 6);
        const { error: balErr } = await supabase
          .from('profiles')
          .update({ available_balance_usdt: nextBal, updated_at: now.toISOString() })
          .eq('id', currentUser.id);
        if (balErr) return { ok: false, error: balErr.message };

        const { error: cntErr } = await supabase.from('contracts').insert({
          user_id: currentUser.id,
          package_id: pkg.id,
          package_name: pkg.name,
          principal_usdt: pkg.priceUsdt,
          hashrate_mh: pkg.hashrateMhs,
          daily_rate_percent: pkg.dailyRatePercent,
          daily_reward_usdt: dailyRewardUsdt,
          duration_days: pkg.durationDays,
          start_date: now.toISOString().slice(0, 10),
          end_date: end.toISOString().slice(0, 10),
          status: 'active',
        });
        if (cntErr) return { ok: false, error: cntErr.message };

        await supabase.from('ledger_entries').insert({
          user_id: currentUser.id,
          entry_type: 'contract_allocation',
          amount_usdt: pkg.priceUsdt,
          reference: `${pkg.name} (${pkg.durationDays}d)`,
          status: 'completed',
        });

        await syncSupabaseState(currentUser.id);
        return { ok: true };
      }

      const newContract: MiningContract = {
        id: makeId('CNT-2026'),
        userId: currentUser.id,
        userEmail: currentUser.email,
        packageId: pkg.id,
        packageName: pkg.name,
        principalUsdt: pkg.priceUsdt,
        hashrateMhs: pkg.hashrateMhs,
        durationDays: pkg.durationDays,
        dailyRatePercent: pkg.dailyRatePercent,
        dailyRewardUsdt,
        totalProjectedRewardUsdt,
        accruedBeforePauseUsdt: 0,
        status: 'active',
        startDate: now.toISOString(),
        endDate: end.toISOString(),
        createdAt: now.toISOString(),
        workerId: `HN-SCR-EU01-${Math.floor(100 + Math.random() * 899)}`,
      };

      const ledgerTx: LedgerTransaction = {
        id: makeId('TXN'),
        userId: currentUser.id,
        userEmail: currentUser.email,
        type: 'contract_purchase',
        amountUsdt: pkg.priceUsdt,
        status: 'completed',
        reference: `${pkg.name} Package Activation (${newContract.id})`,
        network: 'INTERNAL',
        createdAt: now.toISOString(),
      };

      setState((prev) => ({
        ...prev,
        users: prev.users.map((u) =>
          u.id === currentUser.id
            ? {
                ...u,
                availableBalance: roundTo(u.availableBalance - pkg.priceUsdt, 2),
                contractBalance: roundTo(u.contractBalance + pkg.priceUsdt, 2),
              }
            : u
        ),
        contracts: [newContract, ...prev.contracts],
        transactions: [ledgerTx, ...prev.transactions],
      }));

      return { ok: true, contract: newContract };
    },
    [
      currentUser,
      state.packages,
      state.settings.emergencyPause,
      syncSupabaseState,
      t.admin.emergencyActiveBanner,
      t.dashboard.withdraw.errors.insufficient_balance,
    ]
  );

  const submitWithdrawal = useCallback(
    async (payload: { amountUsdt: number; destinationAddress: string }) => {
      if (!currentUser) return { ok: false, error: 'Authentication required' };
      const check = validateWithdrawalRequest({
        amountUsdt: payload.amountUsdt,
        availableBalance: currentUser.availableBalance,
        destinationAddress: payload.destinationAddress,
        minWithdrawalUsdt: state.settings.minWithdrawalUsdt,
        feeUsdt: state.settings.withdrawalFeeUsdt,
        emergencyPause: state.settings.emergencyPause,
      });

      if (!check.valid && check.errorCode) {
        return { ok: false, error: t.dashboard.withdraw.errors[check.errorCode] };
      }

      const nowIso = new Date().toISOString();

      if (supabase && supabaseConfig.isConfigured) {
        const nextBal = roundTo(currentUser.availableBalance - payload.amountUsdt, 6);
        const { error: balErr } = await supabase
          .from('profiles')
          .update({ available_balance_usdt: nextBal, updated_at: nowIso })
          .eq('id', currentUser.id);
        if (balErr) return { ok: false, error: balErr.message };

        const { error: wdrErr } = await supabase.from('withdrawals').insert({
          user_id: currentUser.id,
          amount_usdt: roundTo(payload.amountUsdt, 2),
          network_fee_usdt: state.settings.withdrawalFeeUsdt,
          net_amount_usdt: check.netAmountUsdt,
          wallet_address: payload.destinationAddress.trim(),
          network: 'TRC20',
          status: 'pending',
        });
        if (wdrErr) return { ok: false, error: wdrErr.message };

        await supabase.from('ledger_entries').insert({
          user_id: currentUser.id,
          entry_type: 'withdrawal',
          amount_usdt: roundTo(payload.amountUsdt, 2),
          reference: payload.destinationAddress.trim(),
          status: 'pending',
        });

        await syncSupabaseState(currentUser.id);
        return { ok: true };
      }

      const withdrawal: WithdrawalRecord = {
        id: makeId('WDR'),
        userId: currentUser.id,
        userEmail: currentUser.email,
        amountUsdt: roundTo(payload.amountUsdt, 2),
        feeUsdt: state.settings.withdrawalFeeUsdt,
        netAmountUsdt: check.netAmountUsdt,
        destinationAddress: payload.destinationAddress.trim(),
        network: 'TRC20',
        status: 'pending',
        createdAt: nowIso,
      };

      const ledgerTx: LedgerTransaction = {
        id: makeId('TXN'),
        userId: currentUser.id,
        userEmail: currentUser.email,
        type: 'withdrawal',
        amountUsdt: withdrawal.amountUsdt,
        feeUsdt: withdrawal.feeUsdt,
        status: 'pending',
        reference: `${withdrawal.id} · ${withdrawal.destinationAddress.slice(0, 8)}...`,
        network: 'TRC20',
        createdAt: nowIso,
      };

      setState((prev) => ({
        ...prev,
        users: prev.users.map((u) =>
          u.id === currentUser.id
            ? { ...u, availableBalance: roundTo(u.availableBalance - withdrawal.amountUsdt, 2) }
            : u
        ),
        withdrawals: [withdrawal, ...prev.withdrawals],
        transactions: [ledgerTx, ...prev.transactions],
      }));

      return { ok: true, withdrawal };
    },
    [currentUser, state.settings, syncSupabaseState, t.dashboard.withdraw.errors]
  );

  const updateProfile = useCallback(
    (payload: { name: string; country?: string; trc20PayoutAddress?: string }) => {
      if (!currentUser) return;
      if (supabase && supabaseConfig.isConfigured) {
        void supabase
          .from('profiles')
          .update({ full_name: payload.name.trim() || currentUser.name, updated_at: new Date().toISOString() })
          .eq('id', currentUser.id);
      }
      setState((prev) => ({
        ...prev,
        users: prev.users.map((u) =>
          u.id === currentUser.id
            ? {
                ...u,
                name: payload.name.trim() || u.name,
                country: payload.country?.trim() || u.country,
                trc20PayoutAddress: payload.trc20PayoutAddress?.trim() || u.trc20PayoutAddress,
              }
            : u
        ),
      }));
    },
    [currentUser]
  );

  const toggleTwoFactor = useCallback(() => {
    if (!currentUser) return;
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) =>
        u.id === currentUser.id ? { ...u, twoFactorEnabled: !u.twoFactorEnabled } : u
      ),
    }));
  }, [currentUser]);

  const changePassword = useCallback(
    async (currentPassword: string, newPassword: string) => {
      if (!currentUser) return { ok: false, error: 'Authentication required' };
      if (newPassword.length < 8) {
        return { ok: false, error: t.auth.errors.passwordMin };
      }
      if (supabase && supabaseConfig.isConfigured) {
        const { error } = await supabase.auth.updateUser({ password: newPassword });
        if (error) return { ok: false, error: error.message };
        return { ok: true };
      }
      if (currentUser.passwordHash !== currentPassword) {
        return { ok: false, error: t.auth.errors.invalidCredentials };
      }
      setState((prev) => ({
        ...prev,
        users: prev.users.map((u) =>
          u.id === currentUser.id ? { ...u, passwordHash: newPassword } : u
        ),
      }));
      return { ok: true };
    },
    [currentUser, t.auth.errors.invalidCredentials, t.auth.errors.passwordMin]
  );

  const submitSupportTicket = useCallback(
    (payload: { name: string; email: string; subject: string; category: string; message: string }) => {
      const nowIso = new Date().toISOString();
      if (supabase && supabaseConfig.isConfigured) {
        void supabase.from('support_tickets').insert({
          user_id: currentUser?.id ?? null,
          email: payload.email.trim(),
          subject: payload.subject.trim(),
          message: payload.message.trim(),
          status: 'open',
        });
      }
      const ticket: SupportTicket = {
        id: makeId('TKT'),
        userId: currentUser?.id,
        name: payload.name.trim(),
        email: payload.email.trim(),
        subject: payload.subject.trim(),
        category: payload.category,
        message: payload.message.trim(),
        status: 'open',
        createdAt: nowIso,
        updatedAt: nowIso,
      };
      setState((prev) => ({
        ...prev,
        tickets: [ticket, ...prev.tickets],
      }));
      return ticket;
    },
    [currentUser?.id]
  );

  const adminActorEmail = currentUser?.email || ADMIN_EMAIL;

  const adminApproveDeposit = useCallback(
    async (depositId: string, activateContract: boolean) => {
      if (supabase && supabaseConfig.isConfigured) {
        const { error } = await supabase.rpc('admin_approve_deposit', {
          p_deposit_id: depositId,
          p_activate_package: activateContract,
        });
        if (!error) {
          await syncSupabaseState(currentUser?.id ?? null);
          return;
        }
      }

      setState((prev) => {
        const deposit = prev.deposits.find((d) => d.id === depositId);
        if (!deposit || deposit.status !== 'pending') return prev;

        const now = new Date();
        const nowIso = now.toISOString();
        const pkg = deposit.targetPackageId
          ? prev.packages.find((p) => p.id === deposit.targetPackageId)
          : undefined;
        const shouldActivate = activateContract && Boolean(pkg) && deposit.amountUsdt >= (pkg?.priceUsdt || 0);

        let nextContracts = prev.contracts;
        let nextTransactions = prev.transactions.map((tx) =>
          tx.reference.startsWith(deposit.id) ? { ...tx, status: 'approved' as const } : tx
        );

        const extraAvailable = shouldActivate ? roundTo(deposit.amountUsdt - pkg!.priceUsdt, 2) : deposit.amountUsdt;
        const extraContract = shouldActivate ? pkg!.priceUsdt : 0;

        if (shouldActivate && pkg) {
          const end = new Date(now.getTime() + pkg.durationDays * 86_400_000);
          const dailyRewardUsdt = calculateDailyReward(pkg.priceUsdt, pkg.dailyRatePercent);
          const totalProjectedRewardUsdt = calculateTotalProjectedReward(
            pkg.priceUsdt,
            pkg.dailyRatePercent,
            pkg.durationDays
          );
          const activatedContract: MiningContract = {
            id: makeId('CNT-2026'),
            userId: deposit.userId,
            userEmail: deposit.userEmail,
            packageId: pkg.id,
            packageName: pkg.name,
            principalUsdt: pkg.priceUsdt,
            hashrateMhs: pkg.hashrateMhs,
            durationDays: pkg.durationDays,
            dailyRatePercent: pkg.dailyRatePercent,
            dailyRewardUsdt,
            totalProjectedRewardUsdt,
            accruedBeforePauseUsdt: 0,
            status: 'active',
            startDate: nowIso,
            endDate: end.toISOString(),
            createdAt: nowIso,
            workerId: `HN-SCR-IS01-${Math.floor(100 + Math.random() * 899)}`,
          };
          nextContracts = [activatedContract, ...nextContracts];
          nextTransactions = [
            {
              id: makeId('TXN'),
              userId: deposit.userId,
              userEmail: deposit.userEmail,
              type: 'contract_purchase',
              amountUsdt: pkg.priceUsdt,
              status: 'completed',
              reference: `${pkg.name} Contract Activated via ${deposit.id}`,
              network: 'INTERNAL',
              createdAt: nowIso,
            },
            ...nextTransactions,
          ];
        }

        const nextUsers = prev.users.map((u) => {
          if (u.id === deposit.userId) {
            return {
              ...u,
              availableBalance: roundTo(u.availableBalance + extraAvailable, 2),
              contractBalance: roundTo(u.contractBalance + extraContract, 2),
            };
          }
          return u;
        });

        const publicEntry: PublicPaymentEntry = {
          id: makeId('PAY'),
          type: 'deposit',
          maskedUser: maskEmail(deposit.userEmail),
          amountUsdt: deposit.amountUsdt,
          txHash: `${deposit.txHash.slice(0, 12)}...${deposit.txHash.slice(-8)}`,
          network: 'TRC20',
          status: 'approved',
          timestamp: nowIso,
        };

        const audit: AuditLogEntry = {
          id: makeId('AUD'),
          actorEmail: adminActorEmail,
          action: shouldActivate ? 'APPROVE_DEPOSIT_AND_ACTIVATE' : 'APPROVE_DEPOSIT',
          targetType: 'deposit',
          targetId: deposit.id,
          details: `Approved ${deposit.amountUsdt.toFixed(2)} USDT deposit for ${deposit.userEmail}${
            shouldActivate && pkg ? ` and activated ${pkg.name} contract` : ''
          }.`,
          createdAt: nowIso,
        };

        return {
          ...prev,
          users: nextUsers,
          deposits: prev.deposits.map((d) =>
            d.id === depositId ? { ...d, status: 'approved', reviewedAt: nowIso } : d
          ),
          contracts: nextContracts,
          transactions: nextTransactions,
          publicPayments: [publicEntry, ...prev.publicPayments].slice(0, 12),
          auditLogs: [audit, ...prev.auditLogs],
        };
      });
    },
    [adminActorEmail, currentUser?.id, syncSupabaseState]
  );

  const adminRejectDeposit = useCallback(
    (depositId: string, notes?: string) => {
      if (supabase && supabaseConfig.isConfigured) {
        void supabase
          .from('deposits')
          .update({ status: 'rejected', processed_at: new Date().toISOString(), admin_note: notes || null })
          .eq('id', depositId)
          .then(() => syncSupabaseState(currentUser?.id ?? null));
      }
      setState((prev) => {
        const deposit = prev.deposits.find((d) => d.id === depositId);
        if (!deposit || deposit.status !== 'pending') return prev;
        const nowIso = new Date().toISOString();
        const audit: AuditLogEntry = {
          id: makeId('AUD'),
          actorEmail: adminActorEmail,
          action: 'REJECT_DEPOSIT',
          targetType: 'deposit',
          targetId: deposit.id,
          details: `Rejected ${deposit.amountUsdt.toFixed(2)} USDT deposit from ${deposit.userEmail}. ${notes || ''}`.trim(),
          createdAt: nowIso,
        };
        return {
          ...prev,
          deposits: prev.deposits.map((d) =>
            d.id === depositId ? { ...d, status: 'rejected', reviewedAt: nowIso, notes: notes || d.notes } : d
          ),
          transactions: prev.transactions.map((tx) =>
            tx.reference.startsWith(deposit.id) ? { ...tx, status: 'rejected' as const } : tx
          ),
          auditLogs: [audit, ...prev.auditLogs],
        };
      });
    },
    [adminActorEmail, currentUser?.id, syncSupabaseState]
  );

  const adminApproveWithdrawal = useCallback(
    (withdrawalId: string) => {
      if (supabase && supabaseConfig.isConfigured) {
        void supabase
          .from('withdrawals')
          .update({ status: 'completed', processed_at: new Date().toISOString(), tx_hash: makeHexHash() })
          .eq('id', withdrawalId)
          .then(() => syncSupabaseState(currentUser?.id ?? null));
      }
      setState((prev) => {
        const wdr = prev.withdrawals.find((w) => w.id === withdrawalId);
        if (!wdr || wdr.status !== 'pending') return prev;
        const nowIso = new Date().toISOString();
        const txHash = makeHexHash();
        const publicEntry: PublicPaymentEntry = {
          id: makeId('PAY'),
          type: 'withdrawal',
          maskedUser: maskEmail(wdr.userEmail),
          amountUsdt: wdr.netAmountUsdt,
          txHash: `${txHash.slice(0, 12)}...${txHash.slice(-8)}`,
          network: 'TRC20',
          status: 'completed',
          timestamp: nowIso,
        };
        const audit: AuditLogEntry = {
          id: makeId('AUD'),
          actorEmail: adminActorEmail,
          action: 'COMPLETE_WITHDRAWAL',
          targetType: 'withdrawal',
          targetId: wdr.id,
          details: `Approved & disbursed ${wdr.netAmountUsdt.toFixed(2)} USDT net to ${wdr.destinationAddress}.`,
          createdAt: nowIso,
        };
        return {
          ...prev,
          withdrawals: prev.withdrawals.map((w) =>
            w.id === withdrawalId ? { ...w, status: 'completed', txHash, reviewedAt: nowIso } : w
          ),
          transactions: prev.transactions.map((tx) =>
            tx.reference.startsWith(wdr.id) ? { ...tx, status: 'completed' as const } : tx
          ),
          publicPayments: [publicEntry, ...prev.publicPayments].slice(0, 12),
          auditLogs: [audit, ...prev.auditLogs],
        };
      });
    },
    [adminActorEmail, currentUser?.id, syncSupabaseState]
  );

  const adminRejectWithdrawal = useCallback(
    (withdrawalId: string, notes?: string) => {
      setState((prev) => {
        const wdr = prev.withdrawals.find((w) => w.id === withdrawalId);
        if (!wdr || wdr.status !== 'pending') return prev;
        const nowIso = new Date().toISOString();

        if (supabase && supabaseConfig.isConfigured) {
          const targetUser = prev.users.find((u) => u.id === wdr.userId);
          const refunded = roundTo((targetUser?.availableBalance ?? 0) + wdr.amountUsdt, 6);
          void Promise.all([
            supabase.from('profiles').update({ available_balance_usdt: refunded }).eq('id', wdr.userId),
            supabase
              .from('withdrawals')
              .update({ status: 'rejected', processed_at: nowIso, admin_note: notes || null })
              .eq('id', withdrawalId),
          ]).then(() => syncSupabaseState(currentUser?.id ?? null));
        }

        const audit: AuditLogEntry = {
          id: makeId('AUD'),
          actorEmail: adminActorEmail,
          action: 'REJECT_WITHDRAWAL',
          targetType: 'withdrawal',
          targetId: wdr.id,
          details: `Rejected ${wdr.amountUsdt.toFixed(2)} USDT withdrawal and refunded Available Balance for ${wdr.userEmail}.`,
          createdAt: nowIso,
        };
        return {
          ...prev,
          users: prev.users.map((u) =>
            u.id === wdr.userId
              ? { ...u, availableBalance: roundTo(u.availableBalance + wdr.amountUsdt, 2) }
              : u
          ),
          withdrawals: prev.withdrawals.map((w) =>
            w.id === withdrawalId ? { ...w, status: 'rejected', reviewedAt: nowIso, notes } : w
          ),
          transactions: prev.transactions.map((tx) =>
            tx.reference.startsWith(wdr.id) ? { ...tx, status: 'rejected' as const } : tx
          ),
          auditLogs: [audit, ...prev.auditLogs],
        };
      });
    },
    [adminActorEmail, currentUser?.id, syncSupabaseState]
  );

  const adminActivateContract = useCallback(
    (contractId: string) => {
      if (supabase && supabaseConfig.isConfigured) {
        void supabase
          .from('contracts')
          .update({ status: 'active' })
          .eq('id', contractId)
          .then(() => syncSupabaseState(currentUser?.id ?? null));
      }
      setState((prev) => {
        const contract = prev.contracts.find((c) => c.id === contractId);
        if (!contract || contract.status !== 'pending') return prev;
        const now = new Date();
        const end = new Date(now.getTime() + contract.durationDays * 86_400_000);
        const audit: AuditLogEntry = {
          id: makeId('AUD'),
          actorEmail: adminActorEmail,
          action: 'ACTIVATE_CONTRACT',
          targetType: 'contract',
          targetId: contract.id,
          details: `Activated ${contract.packageName} contract (${contract.hashrateMhs} MH/s) for ${contract.userEmail}.`,
          createdAt: now.toISOString(),
        };
        return {
          ...prev,
          users: prev.users.map((u) =>
            u.id === contract.userId
              ? { ...u, contractBalance: roundTo(u.contractBalance + contract.principalUsdt, 2) }
              : u
          ),
          contracts: prev.contracts.map((c) =>
            c.id === contractId
              ? {
                  ...c,
                  status: 'active',
                  startDate: now.toISOString(),
                  endDate: end.toISOString(),
                  workerId: `HN-SCR-CH01-${Math.floor(100 + Math.random() * 899)}`,
                }
              : c
          ),
          auditLogs: [audit, ...prev.auditLogs],
        };
      });
    },
    [adminActorEmail, currentUser?.id, syncSupabaseState]
  );

  const adminToggleContractPause = useCallback(
    (contractId: string) => {
      setState((prev) => {
        const contract = prev.contracts.find((c) => c.id === contractId);
        if (!contract || (contract.status !== 'active' && contract.status !== 'paused')) return prev;
        const nextStatus = contract.status === 'active' ? 'paused' : 'active';
        if (supabase && supabaseConfig.isConfigured) {
          void supabase
            .from('contracts')
            .update({ status: nextStatus })
            .eq('id', contractId)
            .then(() => syncSupabaseState(currentUser?.id ?? null));
        }
        const nowIso = new Date().toISOString();
        const audit: AuditLogEntry = {
          id: makeId('AUD'),
          actorEmail: adminActorEmail,
          action: nextStatus === 'paused' ? 'PAUSE_CONTRACT' : 'RESUME_CONTRACT',
          targetType: 'contract',
          targetId: contract.id,
          details: `Set contract ${contract.id} status to ${nextStatus}.`,
          createdAt: nowIso,
        };
        return {
          ...prev,
          contracts: prev.contracts.map((c) => (c.id === contractId ? { ...c, status: nextStatus } : c)),
          auditLogs: [audit, ...prev.auditLogs],
        };
      });
    },
    [adminActorEmail, currentUser?.id, syncSupabaseState]
  );

  const adminToggleUserStatus = useCallback(
    (userId: string) => {
      setState((prev) => {
        const target = prev.users.find((u) => u.id === userId);
        if (!target || target.role === 'admin') return prev;
        const nextStatus = target.status === 'active' ? 'suspended' : 'active';
        if (supabase && supabaseConfig.isConfigured) {
          void supabase
            .from('profiles')
            .update({ status: nextStatus })
            .eq('id', userId)
            .then(() => syncSupabaseState(currentUser?.id ?? null));
        }
        const audit: AuditLogEntry = {
          id: makeId('AUD'),
          actorEmail: adminActorEmail,
          action: nextStatus === 'suspended' ? 'SUSPEND_USER' : 'ACTIVATE_USER',
          targetType: 'user',
          targetId: target.id,
          details: `Updated user ${target.email} status to ${nextStatus}.`,
          createdAt: new Date().toISOString(),
        };
        return {
          ...prev,
          users: prev.users.map((u) => (u.id === userId ? { ...u, status: nextStatus } : u)),
          auditLogs: [audit, ...prev.auditLogs],
        };
      });
    },
    [adminActorEmail, currentUser?.id, syncSupabaseState]
  );

  const adminUpdatePackage = useCallback(
    (packageId: PackageTierId, patch: Partial<MiningPackage>) => {
      setState((prev) => {
        const updated = prev.packages.map((p) => (p.id === packageId ? { ...p, ...patch } : p));
        const targetPkg = updated.find((p) => p.id === packageId);
        if (targetPkg && supabase && supabaseConfig.isConfigured) {
          void supabase
            .from('packages')
            .update({
              name: targetPkg.name,
              price_usdt: targetPkg.priceUsdt,
              hashrate_mh: targetPkg.hashrateMhs,
              duration_days: targetPkg.durationDays,
              daily_rate_percent: targetPkg.dailyRatePercent,
            })
            .eq('id', packageId)
            .then(() => syncSupabaseState(currentUser?.id ?? null));
        }
        const audit: AuditLogEntry = {
          id: makeId('AUD'),
          actorEmail: adminActorEmail,
          action: 'UPDATE_PACKAGE',
          targetType: 'package',
          targetId: packageId,
          details: `Updated package ${packageId} parameters.`,
          createdAt: new Date().toISOString(),
        };
        return {
          ...prev,
          packages: updated,
          auditLogs: [audit, ...prev.auditLogs],
        };
      });
    },
    [adminActorEmail, currentUser?.id, syncSupabaseState]
  );

  const adminUpdateTicketStatus = useCallback(
    (ticketId: string, status: TicketStatus, adminReply?: string) => {
      if (supabase && supabaseConfig.isConfigured) {
        void supabase
          .from('support_tickets')
          .update({ status })
          .eq('id', ticketId)
          .then(() => syncSupabaseState(currentUser?.id ?? null));
      }
      setState((prev) => ({
        ...prev,
        tickets: prev.tickets.map((tk) =>
          tk.id === ticketId
            ? { ...tk, status, adminReply: adminReply ?? tk.adminReply, updatedAt: new Date().toISOString() }
            : tk
        ),
      }));
    },
    [currentUser?.id, syncSupabaseState]
  );

  const adminPublishNotification = useCallback(
    (payload: {
      title: string;
      message: string;
      audience: PlatformNotification['audience'];
      severity: PlatformNotification['severity'];
    }) => {
      const nowIso = new Date().toISOString();
      const item: PlatformNotification = {
        id: makeId('NTF'),
        title: payload.title.trim(),
        message: payload.message.trim(),
        audience: payload.audience,
        severity: payload.severity,
        createdAt: nowIso,
        active: true,
      };
      setState((prev) => ({
        ...prev,
        notifications: [item, ...prev.notifications],
      }));
    },
    []
  );

  const adminToggleEmergencyPause = useCallback(() => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, emergencyPause: !prev.settings.emergencyPause },
    }));
  }, []);

  const adminUpdateSettings = useCallback((patch: Partial<SystemSettings>) => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...patch },
    }));
  }, []);

  const value: AppContextValue = {
    language,
    setLanguage,
    t,
    state,
    currentUser,
    toasts,
    addToast,
    dismissToast,
    login,
    register,
    logout,
    verifyEmail,
    resetUserPassword,
    submitDeposit,
    purchaseContractFromBalance,
    submitWithdrawal,
    updateProfile,
    toggleTwoFactor,
    changePassword,
    submitSupportTicket,
    adminApproveDeposit,
    adminRejectDeposit,
    adminApproveWithdrawal,
    adminRejectWithdrawal,
    adminActivateContract,
    adminToggleContractPause,
    adminToggleUserStatus,
    adminUpdatePackage,
    adminUpdateTicketStatus,
    adminPublishNotification,
    adminToggleEmergencyPause,
    adminUpdateSettings,
    refreshFromSupabase: () => syncSupabaseState(currentUser?.id ?? null),
  };

return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export const useAppState = (): AppContextValue => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useAppState must be used within AppProvider');
  return ctx;
};

export const useApp = useAppState;
