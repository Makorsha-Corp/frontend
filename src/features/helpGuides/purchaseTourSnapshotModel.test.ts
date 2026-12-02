import { describe, expect, it } from 'vitest';
import {
  initialPurchaseTourSnapshotState,
  PURCHASE_TOUR_INVOICE_ID,
  PURCHASE_TOUR_ORDER_ID,
  purchaseTourSnapshotReducer,
} from '@/features/helpGuides/purchaseTourSnapshotModel';

const seedParams = {
  workspaceId: 1,
  userId: 42,
  userName: 'Tour User',
  accountId: 5,
  factoryId: 3,
};

describe('purchaseTourSnapshotReducer', () => {
  it('confirm items → approve → finalize → receive all lines → mark complete', () => {
    let state = purchaseTourSnapshotReducer(initialPurchaseTourSnapshotState, {
      type: 'seed',
      params: seedParams,
    });
    expect(state.active).toBe(true);
    expect(state.order.id).toBe(PURCHASE_TOUR_ORDER_ID);
    expect(state.order.items_confirmed).toBe(false);
    expect(state.order.invoice_id).toBeNull();
    expect(state.items).toHaveLength(2);

    state = purchaseTourSnapshotReducer(state, {
      type: 'confirmItems',
      userId: seedParams.userId,
      userName: seedParams.userName,
    });
    expect(state.order.items_confirmed).toBe(true);
    expect(state.order.invoice_id).toBe(PURCHASE_TOUR_INVOICE_ID);
    expect(state.invoice?.invoice_status).toBe('draft');

    state = purchaseTourSnapshotReducer(state, {
      type: 'approve',
      userId: seedParams.userId,
      userName: seedParams.userName,
    });
    expect(state.approversList.summary.met).toBe(true);

    state = purchaseTourSnapshotReducer(state, {
      type: 'finalizeInvoice',
      userId: seedParams.userId,
    });
    expect(state.invoice?.invoice_status).toBe('confirmed');
    expect(state.order.invoice_confirmed).toBe(true);

    const deltas = state.items.map((row) => ({
      po_item_id: row.id,
      quantity_delta: Number(row.quantity_ordered),
    }));
    state = purchaseTourSnapshotReducer(state, {
      type: 'applyReceive',
      userId: seedParams.userId,
      userName: seedParams.userName,
      deltas,
    });
    expect(state.receiveEvents).toHaveLength(1);
    expect(state.items.every((i) => Number(i.quantity_received) >= Number(i.quantity_ordered))).toBe(
      true,
    );

    state = purchaseTourSnapshotReducer(state, {
      type: 'markComplete',
      userId: seedParams.userId,
    });
    expect(state.order.order_completed).toBe(true);

    state = purchaseTourSnapshotReducer(state, { type: 'confirmPayment' });
    expect(state.invoice?.payment_status).toBe('paid');
    expect(state.invoice?.outstanding_amount).toBe(0);
  });
});
