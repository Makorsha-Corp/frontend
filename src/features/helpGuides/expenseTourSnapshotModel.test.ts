import { describe, expect, it } from 'vitest';
import {
  expenseTourSnapshotReducer,
  EXPENSE_TOUR_INVOICE_ID,
  EXPENSE_TOUR_ORDER_ID,
  initialExpenseTourSnapshotState,
} from '@/features/helpGuides/expenseTourSnapshotModel';

const seedParams = {
  workspaceId: 1,
  userId: 42,
  userName: 'Tour User',
  accountId: 5,
  factoryId: 3,
};

describe('expenseTourSnapshotReducer', () => {
  it('runs approve → markComplete → confirmPayment on a fresh seed', () => {
    let state = expenseTourSnapshotReducer(initialExpenseTourSnapshotState, {
      type: 'seed',
      params: seedParams,
    });
    expect(state.active).toBe(true);
    expect(state.order.id).toBe(EXPENSE_TOUR_ORDER_ID);
    expect(state.order.invoice_id).toBeNull();
    expect(state.order.completed_at).toBeNull();
    expect(state.approversList.summary.met).toBe(false);

    state = expenseTourSnapshotReducer(state, {
      type: 'approve',
      userId: seedParams.userId,
      userName: seedParams.userName,
    });
    expect(state.approversList.summary.met).toBe(true);
    expect(state.order.invoice_id).toBe(EXPENSE_TOUR_INVOICE_ID);
    expect(state.invoice?.invoice_status).toBe('draft');

    state = expenseTourSnapshotReducer(state, {
      type: 'markComplete',
      userId: seedParams.userId,
    });
    expect(state.order.completed_at).not.toBeNull();
    expect(state.invoice?.invoice_status).toBe('confirmed');

    state = expenseTourSnapshotReducer(state, { type: 'confirmPayment' });
    expect(state.invoice?.payment_status).toBe('paid');
    expect(state.invoice?.outstanding_amount).toBe(0);
  });
});
