import { describe, expect, it } from 'vitest';
import { buildWorkTourScenes } from '@/features/helpGuides/workTourScenes';
import { WORK_TOUR_ORDER_ID } from '@/features/helpGuides/workTourSnapshotModel';

const params = { workspaceId: 1, userId: 10, userName: 'Tour User' };

describe('buildWorkTourScenes', () => {
  it('progresses draft → approved → in progress → completed', () => {
    const scenes = buildWorkTourScenes(params);
    expect(scenes.seeded.order.id).toBe(WORK_TOUR_ORDER_ID);
    expect(scenes.seeded.order.status).toBe('DRAFT');
    expect(scenes.seeded.approversList.summary.met).toBe(false);

    expect(scenes.approved.approversList.summary.met).toBe(true);
    expect(scenes.approved.order.status).toBe('DRAFT');

    expect(scenes.started.order.status).toBe('IN_PROGRESS');
    expect(scenes.complete.order.status).toBe('COMPLETED');
  });
});