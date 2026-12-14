import type { MiningContract, MiningPackage } from '../types';

export interface RoiBreakdown {
  principalUsdt: number;
  dailyRatePercent: number;
  durationDays: number;
  dailyRewardUsdt: number;
  weeklyRewardUsdt: number;
  monthlyRewardUsdt: number;
  totalProjectedRewardUsdt: number;
  totalReturnUsdt: number;
  totalRoiPercent: number;
  perSecondRewardUsdt: number;
}

export function roundTo(value: number, decimals = 6): number {
  const factor = Math.pow(10, decimals);
  return Math.round((value + Number.EPSILON) * factor) / factor;
}

export function calculateDailyReward(principalUsdt: number, dailyRatePercent: number): number {
  if (principalUsdt <= 0 || dailyRatePercent <= 0) return 0;
  return roundTo((principalUsdt * dailyRatePercent) / 100, 4);
}

export function calculateTotalProjectedReward(
  principalUsdt: number,
  dailyRatePercent: number,
  durationDays: number
): number {
  if (durationDays <= 0) return 0;
  const daily = calculateDailyReward(principalUsdt, dailyRatePercent);
  return roundTo(daily * durationDays, 2);
}

export function calculateRoiPercent(dailyRatePercent: number, durationDays: number): number {
  if (dailyRatePercent <= 0 || durationDays <= 0) return 0;
  return roundTo(dailyRatePercent * durationDays, 2);
}

export function calculateContractTotalReturn(
  principalUsdt: number,
  dailyRatePercent: number,
  durationDays: number
): number {
  return roundTo(
    principalUsdt + calculateTotalProjectedReward(principalUsdt, dailyRatePercent, durationDays),
    2
  );
}

export function calculatePackageBreakdown(pkg: Pick<MiningPackage, 'priceUsdt' | 'dailyRatePercent' | 'durationDays'>): RoiBreakdown {
  const dailyRewardUsdt = calculateDailyReward(pkg.priceUsdt, pkg.dailyRatePercent);
  const totalProjectedRewardUsdt = calculateTotalProjectedReward(
    pkg.priceUsdt,
    pkg.dailyRatePercent,
    pkg.durationDays
  );
  return {
    principalUsdt: pkg.priceUsdt,
    dailyRatePercent: pkg.dailyRatePercent,
    durationDays: pkg.durationDays,
    dailyRewardUsdt,
    weeklyRewardUsdt: roundTo(dailyRewardUsdt * 7, 2),
    monthlyRewardUsdt: roundTo(dailyRewardUsdt * 30, 2),
    totalProjectedRewardUsdt,
    totalReturnUsdt: roundTo(pkg.priceUsdt + totalProjectedRewardUsdt, 2),
    totalRoiPercent: calculateRoiPercent(pkg.dailyRatePercent, pkg.durationDays),
    perSecondRewardUsdt: dailyRewardUsdt / 86400,
  };
}

export function calculateAccruedContractReward(
  contract: Pick<
    MiningContract,
    'status' | 'dailyRewardUsdt' | 'totalProjectedRewardUsdt' | 'startDate' | 'endDate' | 'accruedBeforePauseUsdt'
  >,
  nowMs: number = Date.now()
): number {
  if (contract.status === 'pending' || contract.status === 'cancelled') {
    return 0;
  }
  if (contract.status === 'completed') {
    return contract.totalProjectedRewardUsdt;
  }
  if (contract.status === 'paused') {
    return Math.min(contract.accruedBeforePauseUsdt, contract.totalProjectedRewardUsdt);
  }
  const startMs = new Date(contract.startDate).getTime();
  const endMs = new Date(contract.endDate).getTime();
  if (Number.isNaN(startMs) || Number.isNaN(endMs) || nowMs <= startMs) {
    return contract.accruedBeforePauseUsdt || 0;
  }
  const effectiveNow = Math.min(nowMs, endMs);
  const elapsedSeconds = Math.max(0, (effectiveNow - startMs) / 1000);
  const perSecond = contract.dailyRewardUsdt / 86400;
  const rawAccrued = elapsedSeconds * perSecond;
  return Math.min(roundTo(rawAccrued, 6), contract.totalProjectedRewardUsdt);
}

export function calculateContractProgressPercent(
  startDate: string,
  endDate: string,
  nowMs: number = Date.now()
): number {
  const startMs = new Date(startDate).getTime();
  const endMs = new Date(endDate).getTime();
  if (Number.isNaN(startMs) || Number.isNaN(endMs) || endMs <= startMs) return 0;
  if (nowMs <= startMs) return 0;
  if (nowMs >= endMs) return 100;
  return roundTo(((nowMs - startMs) / (endMs - startMs)) * 100, 1);
}

export function validateTrc20Address(address: string): boolean {
  return /^T[1-9A-HJ-NP-Za-km-z]{33}$/.test(address.trim());
}

export function validateTxHash(hash: string): boolean {
  return /^[a-fA-F0-9]{16,64}$/.test(hash.trim());
}

export function validateWithdrawalRequest(params: {
  amountUsdt: number;
  availableBalance: number;
  destinationAddress: string;
  minWithdrawalUsdt?: number;
  feeUsdt?: number;
  emergencyPause?: boolean;
}): { valid: boolean; errorCode?: 'paused' | 'invalid_amount' | 'below_minimum' | 'insufficient_balance' | 'invalid_address'; netAmountUsdt: number } {
  const minWithdrawal = params.minWithdrawalUsdt ?? 25;
  const fee = params.feeUsdt ?? 1;

  if (params.emergencyPause) {
    return { valid: false, errorCode: 'paused', netAmountUsdt: 0 };
  }
  if (!Number.isFinite(params.amountUsdt) || params.amountUsdt <= 0) {
    return { valid: false, errorCode: 'invalid_amount', netAmountUsdt: 0 };
  }
  if (params.amountUsdt < minWithdrawal) {
    return { valid: false, errorCode: 'below_minimum', netAmountUsdt: 0 };
  }
  if (params.amountUsdt > params.availableBalance) {
    return { valid: false, errorCode: 'insufficient_balance', netAmountUsdt: 0 };
  }
  if (!validateTrc20Address(params.destinationAddress)) {
    return { valid: false, errorCode: 'invalid_address', netAmountUsdt: 0 };
  }

  return {
    valid: true,
    netAmountUsdt: roundTo(Math.max(0, params.amountUsdt - fee), 2),
  };
}

export function formatUsdt(value: number, decimals = 2): string {
  return new Intl.NumberFormat('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);
}

export function formatHashrate(mhs: number): string {
  if (mhs >= 1000) {
    return `${formatUsdt(mhs / 1000, mhs % 1000 === 0 ? 1 : 2)} GH/s`;
  }
  return `${formatUsdt(mhs, 0)} MH/s`;
}
