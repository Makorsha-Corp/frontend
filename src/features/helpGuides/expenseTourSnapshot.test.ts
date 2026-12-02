import { describe, expect, it } from 'vitest';
import { buildExpenseTourScenes, getSceneIdForEoTourAction } from '@/features/helpGuides/expenseTourScenes';
import {
  EXPENSE_TOUR_INVOICE_ID,
  EXPENSE_TOUR_ORDER_ID,
  expenseTourSnapshotReducer,
  initialExpenseTourSnapshotState,
} from '@/features/helpGuides/expenseTourSnapshotModel';

const TEST_SEED = {
  workspaceId: 1,
  userId: 42,
  userName: 'Tour User',
  accountId: 5,
  factoryId: 3,
};

describe('expenseTourScenes', () => {
  it('advance scenes through approve → complete → paid', () => {
    const scenes = buildExpenseTourScenes(TEST_SEED);
    expect(scenes.seeded.active).toBe(true);
    expect(scenes.seeded.order.id).toBe(EXPENSE_TOUR_ORDER_ID);
    expect(scenes.seeded.approversList.summary.met).toBe(false);

    expect(scenes.approved.approversList.summary.met).toBe(true);
    expect(scenes.approved.invoice?.invoice_status).toBe('draft');

    expect(scenes.complete.order.completed_at).not.toBeNull();
    expect(scenes.complete.invoice?.invoice_status).toBe('confirmed');

    expect(scenes.payment_recorded.invoice?.payment_status).toBe('paid');
    expect(scenes.payment_recorded.invoice?.outstanding_amount).toBe(0);
  });

  it('maps tour actions to scene ids', () => {
    expect(getSceneIdForEoTourAction('approve')).toBe('approved');
    expect(getSceneIdForEoTourAction('mark_complete')).toBe('complete');
    expect(getSceneIdForEoTourAction('open_payment')).toBe('complete');
    expect(getSceneIdForEoTourAction('confirm_payment')).toBe('payment_recorded');
  });

  it('sceneAfter matches reducer end state for confirmPayment', () => {
    let reducerState = expenseTourSnapshotReducer(initialExpenseTourSnapshotState, {
      type: 'seed',
      params: TEST_SEED,
    });
    reducerState = expenseTourSnapshotReducer(reducerState, {
      type: 'approve',
      userId: TEST_SEED.userId,
      userName: TEST_SEED.userName,
    });
    reducerState = expenseTourSnapshotReducer(reducerState, {
      type: 'markComplete',
      userId: TEST_SEED.userId,
    });
    reducerState = expenseTourSnapshotReducer(reducerState, { type: 'confirmPayment' });

    const scenes = buildExpenseTourScenes(TEST_SEED);
    expect(scenes.payment_recorded.invoice?.payment_status).toBe(reducerState.invoice?.payment_status);
    expect(scenes.payment_recorded.invoice?.id).toBe(EXPENSE_TOUR_INVOICE_ID);
  });
});