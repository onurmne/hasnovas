import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateDailyReward,
  calculateTotalProjectedReward,
  calculateRoiPercent,
  calculateContractTotalReturn,
  calculatePackageBreakdown,
  calculateAccruedContractReward,
  validateTrc20Address,
  validateWithdrawalRequest,
} from './roi';

test('Starter package ROI calculations (100 USDT | 50 MH/s | 30 days | 2.20%)', () => {
  const breakdown = calculatePackageBreakdown({
    priceUsdt: 100,
    dailyRatePercent: 2.2,
    durationDays: 30,
  });
  assert.equal(breakdown.dailyRewardUsdt, 2.2);
  assert.equal(breakdown.totalProjectedRewardUsdt, 66);
  assert.equal(breakdown.totalRoiPercent, 66);
  assert.equal(breakdown.totalReturnUsdt, 166);
});

test('Pro package ROI calculations (500 USDT | 300 MH/s | 60 days | 2.45%)', () => {
  assert.equal(calculateDailyReward(500, 2.45), 12.25);
  assert.equal(calculateTotalProjectedReward(500, 2.45, 60), 735);
  assert.equal(calculateRoiPercent(2.45, 60), 147);
  assert.equal(calculateContractTotalReturn(500, 2.45, 60), 1235);
});

test('Advanced package ROI calculations (2,000 USDT | 1,500 MH/s | 90 days | 2.70%)', () => {
  assert.equal(calculateDailyReward(2000, 2.7), 54);
  assert.equal(calculateTotalProjectedReward(2000, 2.7, 90), 4860);
  assert.equal(calculateRoiPercent(2.7, 90), 243);
  assert.equal(calculateContractTotalReturn(2000, 2.7, 90), 6860);
});

test('Ultimate package ROI calculations (5,000 USDT | 4,500 MH/s | 120 days | 3.00%)', () => {
  assert.equal(calculateDailyReward(5000, 3.0), 150);
  assert.equal(calculateTotalProjectedReward(5000, 3.0, 120), 18000);
  assert.equal(calculateRoiPercent(3.0, 120), 360);
  assert.equal(calculateContractTotalReturn(5000, 3.0, 120), 23000);
});

test('Active contract real-time accrual increases linearly with elapsed seconds and caps at projected total', () => {
  const start = new Date('2026-01-01T00:00:00.000Z');
  const end = new Date('2026-01-31T00:00:00.000Z');
  const contract = {
    status: 'active' as const,
    dailyRewardUsdt: 86.4,
    totalProjectedRewardUsdt: 2592,
    accruedBeforePauseUsdt: 0,
    startDate: start.toISOString(),
    endDate: end.toISOString(),
  };

  // Exactly 12 hours elapsed => 43.2 USDT
  const after12h = start.getTime() + 43200 * 1000;
  assert.equal(calculateAccruedContractReward(contract, after12h), 43.2);

  // Far past end date => capped at totalProjectedRewardUsdt
  const wayPastEnd = end.getTime() + 10000000;
  assert.equal(calculateAccruedContractReward(contract, wayPastEnd), 2592);
});

test('TRC20 address validation accepts valid Tron addresses and rejects invalid ones', () => {
  assert.equal(validateTrc20Address('TKZnN4u5L11Da5W8svvV1SnVuQRe6bKaqt'), true);
  assert.equal(validateTrc20Address('0x1234567890abcdef1234567890abcdef12345678'), false);
  assert.equal(validateTrc20Address('TShort'), false);
});

test('Withdrawal validation enforces minimum 25 USDT, balance, TRC20 address, and pause state', () => {
  const validAddr = 'TKZnN4u5L11Da5W8svvV1SnVuQRe6bKaqt';

  assert.equal(
    validateWithdrawalRequest({ amountUsdt: 20, availableBalance: 500, destinationAddress: validAddr }).errorCode,
    'below_minimum'
  );
  assert.equal(
    validateWithdrawalRequest({ amountUsdt: 600, availableBalance: 500, destinationAddress: validAddr }).errorCode,
    'insufficient_balance'
  );
  assert.equal(
    validateWithdrawalRequest({ amountUsdt: 100, availableBalance: 500, destinationAddress: 'bad-addr' }).errorCode,
    'invalid_address'
  );
  assert.equal(
    validateWithdrawalRequest({
      amountUsdt: 100,
      availableBalance: 500,
      destinationAddress: validAddr,
      emergencyPause: true,
    }).errorCode,
    'paused'
  );

  const ok = validateWithdrawalRequest({
    amountUsdt: 100,
    availableBalance: 500,
    destinationAddress: validAddr,
    feeUsdt: 1,
  });
  assert.equal(ok.valid, true);
  assert.equal(ok.netAmountUsdt, 99);
});
