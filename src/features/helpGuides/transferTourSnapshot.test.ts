import { describe, expect, it } from 'vitest';
import { buildTransferTourScenes } from '@/features/helpGuides/transferTourScenes';
import { TRANSFER_TOUR_ORDER_ID } from '@/features/helpGuides/transferTourSnapshotModel';

const TEST_SEED = {
  workspaceId: 1,
  userId: 42,
  userName: 'Tour User',
  sourceFactoryId: 10,
  destMachineId: 55,
  description: 'Move belts and oil to machine stock',
};

describe('transferTourScenes', () => {
  it('builds seeded snapshot with storage to machine route and two lines', () => {
    const scenes = buildTransferTourScenes(TEST_SEED);
    expect(scenes.seeded.active).toBe(true);
    expect(scenes.seeded.order.id).toBe(TRANSFER_TOUR_ORDER_ID);
    expect(scenes.seeded.order.source_location_type).toBe('storage');
    expect(scenes.seeded.order.source_location_id).toBe(10);
    expect(scenes.seeded.order.destination_location_type).toBe('machine');
    expect(scenes.seeded.order.destination_location_id).toBe(55);
    expect(scenes.seeded.items).toHaveLength(2);
    expect(scenes.seeded.items.every((row) => row.transferred_at == null)).toBe(true);
    expect(scenes.approved.approversList.summary.met).toBe(true);
    expect(scenes.complete.order.order_completed).toBe(true);
    expect(scenes.complete.items.every((row) => row.transferred_at != null)).toBe(true);
  });
});