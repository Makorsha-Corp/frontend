import type { HelpGuidePoTourAction } from '@/features/helpGuides/helpGuideSession';
import {
  initialPurchaseTourSnapshotState,
  purchaseTourSnapshotReducer,
  type PurchaseTourSnapshotSeedParams,
  type PurchaseTourSnapshotState,
} from '@/features/helpGuides/purchaseTourSnapshotModel';
import { PURCHASE_TOUR_LINE_SPECS } from '@/features/helpGuides/purchaseTourCreateSeed';

export type PurchaseTourSceneId =
  | 'seeded'
  | 'items_confirmed'
  | 'approved'
  | 'invoice_finalized'
  | 'received'
  | 'complete'
  | 'payment_recorded';

export function getSceneIdForPoTourAction(
  action: HelpGuidePoTourAction,
): PurchaseTourSceneId | null {
  switch (action) {
    case 'confirm_items':
      return 'items_confirmed';
    case 'approve':
      return 'approved';
    case 'finalize_invoice':
      return 'invoice_finalized';
    case 'open_receiving':
    case 'receive_items':
    case 'receive_qty_line_0':
    case 'receive_all_line_1':
      return 'invoice_finalized';
    case 'confirm_receipt':
      return 'received';
    case 'mark_order_complete':
      return 'complete';
    default:
      return null;
  }
}

/** Apply a tour action as the next prewritten scene (no reducer transitions). */
export function sceneAfterPoTourAction(
  action: HelpGuidePoTourAction,
  params: PurchaseTourSnapshotSeedParams,
): PurchaseTourSnapshotState | null {
  const scenes = buildPurchaseTourScenes(params);
  const sceneId = getSceneIdForPoTourAction(action);
  if (!sceneId) return null;
  return scenes[sceneId] ?? null;
}

export function buildPurchaseTourScenes(
  params: PurchaseTourSnapshotSeedParams,
): Record<PurchaseTourSceneId, PurchaseTourSnapshotState> {
  const { userId, userName } = params;
  let state = purchaseTourSnapshotReducer(initialPurchaseTourSnapshotState, { type: 'seed', params });

  const seeded = state;
  state = purchaseTourSnapshotReducer(state, { type: 'confirmItems', userId, userName });
  const items_confirmed = state;

  state = purchaseTourSnapshotReducer(state, { type: 'approve', userId, userName });
  const approved = state;

  state = purchaseTourSnapshotReducer(state, { type: 'finalizeInvoice', userId });
  const invoice_finalized = state;

  const beltQty = PURCHASE_TOUR_LINE_SPECS[0].quantity_ordered;
  const oilQty = PURCHASE_TOUR_LINE_SPECS[1].quantity_ordered;
  const item0 = state.items[0]?.id;
  const item1 = state.items[1]?.id;
  const deltas =
    item0 != null && item1 != null
      ? [
          { po_item_id: item0, quantity_delta: beltQty },
          { po_item_id: item1, quantity_delta: oilQty },
        ]
      : [];
  state = purchaseTourSnapshotReducer(state, {
    type: 'applyReceive',
    userId,
    userName,
    deltas,
  });
  const received = state;

  state = purchaseTourSnapshotReducer(state, { type: 'markComplete', userId });
  const complete = state;

  state = purchaseTourSnapshotReducer(state, { type: 'confirmPayment' });
  const payment_recorded = state;

  return {
    seeded,
    items_confirmed,
    approved,
    invoice_finalized,
    received,
    complete,
    payment_recorded,
  };
}