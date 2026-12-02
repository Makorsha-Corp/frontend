import { describe, expect, it } from 'vitest';
import {
  buildPurchaseTourScenes,
  sceneAfterPoTourAction,
} from '@/features/helpGuides/purchaseTourScenes';
import {
  initialPurchaseTourSnapshotState,
  purchaseTourSnapshotReducer,
} from '@/features/helpGuides/purchaseTourSnapshotModel';

const TEST_SEED = {
  workspaceId: 1,
  userId: 10,
  userName: 'Tour User',
  accountId: 5,
  factoryId: 2,
};

describe('purchaseTourSnapshot', () => {
  it('maps confirm_items to items_confirmed scene without using live reducer transitions', () => {
    const scenes = buildPurchaseTourScenes(TEST_SEED);
    const fromAction = sceneAfterPoTourAction('confirm_items', TEST_SEED);
    expect(fromAction?.order.items_confirmed).toBe(true);
    expect(fromAction?.order.items_confirmed).toBe(scenes.items_confirmed.order.items_confirmed);
  });

  it('leaves isolated reducer state unchanged when computing snapshot scenes', () => {
    let reducerState = purchaseTourSnapshotReducer(initialPurchaseTourSnapshotState, {
      type: 'seed',
      params: TEST_SEED,
    });
    const beforeItemsConfirmed = reducerState.order.items_confirmed;

    sceneAfterPoTourAction('confirm_items', TEST_SEED);
    sceneAfterPoTourAction('approve', TEST_SEED);

    expect(reducerState.order.items_confirmed).toBe(beforeItemsConfirmed);
    expect(beforeItemsConfirmed).toBe(false);

    reducerState = purchaseTourSnapshotReducer(reducerState, {
      type: 'confirmItems',
      userId: TEST_SEED.userId,
      userName: TEST_SEED.userName,
    });
    expect(reducerState.order.items_confirmed).toBe(true);
  });
});