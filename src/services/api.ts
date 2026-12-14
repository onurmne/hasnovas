import type {
  DepositRecord,
  MiningContract,
  MiningPackage,
  SupportTicket,
  WithdrawalRecord,
} from '../types';
import { supabaseConfig } from '../lib/supabase';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '';

export interface ApiResponse<T> {
  ok: boolean;
  data?: T;
  error?: string;
  source: 'remote' | 'local';
}

export async function apiRequest<T>(
  endpoint: string,
  options?: RequestInit
): Promise<ApiResponse<T>> {
  if (!API_BASE_URL && !supabaseConfig.isConfigured) {
    return { ok: true, source: 'local' };
  }

  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      headers: {
        'Content-Type': 'application/json',
        ...(options?.headers ?? {}),
      },
      ...options,
    });
    if (!response.ok) {
      return { ok: false, error: `HTTP ${response.status}`, source: 'remote' };
    }
    const data = (await response.json()) as T;
    return { ok: true, data, source: 'remote' };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Network error',
      source: 'remote',
    };
  }
}

export const hashnovaApi = {
  async fetchPackages(): Promise<ApiResponse<MiningPackage[]>> {
    return apiRequest<MiningPackage[]>('/api/packages');
  },
  async submitDeposit(payload: Omit<DepositRecord, 'id' | 'status' | 'createdAt'>): Promise<ApiResponse<DepositRecord>> {
    return apiRequest<DepositRecord>('/api/deposits', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },
  async submitWithdrawal(
    payload: Omit<WithdrawalRecord, 'id' | 'status' | 'createdAt'>
  ): Promise<ApiResponse<WithdrawalRecord>> {
    return apiRequest<WithdrawalRecord>('/api/withdrawals', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },
  async createContract(
    payload: Pick<MiningContract, 'userId' | 'packageId'>
  ): Promise<ApiResponse<MiningContract>> {
    return apiRequest<MiningContract>('/api/contracts', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },
  async submitSupportTicket(
    payload: Pick<SupportTicket, 'name' | 'email' | 'subject' | 'category' | 'message'>
  ): Promise<ApiResponse<SupportTicket>> {
    return apiRequest<SupportTicket>('/api/tickets', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },
};
