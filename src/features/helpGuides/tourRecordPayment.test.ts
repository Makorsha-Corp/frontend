import { describe, expect, it } from 'vitest';
import {
  canUseProductionRecordPayment,
  isTourSnapshotInvoiceId,
  isTourRecordPaymentActive,
} from '@/features/helpGuides/tourRecordPayment';
import { isExpenseTourSnapshotOrderId } from '@/features/helpGuides/expenseTourSnapshotModel';

describe('tourRecordPayment', () => {
  it('flags negative invoice ids as tour snapshots', () => {
    expect(isTourSnapshotInvoiceId(-2)).toBe(true);
    expect(isTourSnapshotInvoiceId(0)).toBe(false);
    expect(isTourSnapshotInvoiceId(42)).toBe(false);
    expect(isTourSnapshotInvoiceId(null)).toBe(false);
  });

  it('blocks production payment for tour snapshot invoices', () => {
    expect(canUseProductionRecordPayment(-2)).toBe(false);
    expect(canUseProductionRecordPayment(1)).toBe(true);
  });

  it('enables tour payment only when snapshot session is active on snapshot order', () => {
    expect(
      isTourRecordPaymentActive({
        snapshotActive: true,
        orderId: -1,
        isSnapshotOrderId: isExpenseTourSnapshotOrderId,
      }),
    ).toBe(true);
    expect(
      isTourRecordPaymentActive({
        snapshotActive: false,
        orderId: -1,
        isSnapshotOrderId: isExpenseTourSnapshotOrderId,
      }),
    ).toBe(false);
    expect(
      isTourRecordPaymentActive({
        snapshotActive: true,
        orderId: 99,
        isSnapshotOrderId: isExpenseTourSnapshotOrderId,
      }),
    ).toBe(false);
  });
});
