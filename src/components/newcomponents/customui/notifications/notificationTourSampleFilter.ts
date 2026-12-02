import { PURCHASE_TOUR_SAMPLE_PO_NUMBER } from '@/features/helpGuides/purchaseTourCreateSeed';
import type { BackendNotification } from '@/types/notification';

/** Workspace tour PO — no approval / invoice alert UX. */
export function isPurchaseTourSampleNotification(
  entityType: string,
  entityLabel: string | null | undefined,
): boolean {
  return (
    entityType === 'purchase_order' &&
    (entityLabel?.trim() ?? '') === PURCHASE_TOUR_SAMPLE_PO_NUMBER
  );
}

export function shouldHideTourSampleBackendNotification(n: BackendNotification): boolean {
  return isPurchaseTourSampleNotification(n.entity_type, n.entity_label);
}
