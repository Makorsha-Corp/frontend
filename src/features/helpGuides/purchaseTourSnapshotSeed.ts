import type { PurchaseTourCreateConfig } from '@/components/newcomponents/customui/orders/AddPurchaseOrderDialog';
import { findByNameContains } from '@/features/helpGuides/tourEntityResolve';
import { PURCHASE_TOUR_SAMPLE_PO_NUMBER } from '@/features/helpGuides/purchaseTourCreateSeed';
import { PURCHASE_TOUR_ORDER_ID } from '@/features/helpGuides/purchaseTourSnapshotModel';
import { PURCHASE_TOUR_STORY } from '@/features/helpGuides/tourStoryCatalog';

export const PURCHASE_TOUR_ACCOUNT_HINT = 'Sample supplier';

export function resolveTourPurchaseAccount<T extends { id: number; name: string }>(
  accounts: readonly T[],
): T | undefined {
  if (accounts.length === 0) return undefined;
  return findByNameContains(accounts, PURCHASE_TOUR_ACCOUNT_HINT) ?? accounts[0];
}

export function buildPurchaseTourCreateConfig(args: {
  accountId: number;
  factoryId: number;
  description?: string | null;
}): PurchaseTourCreateConfig {
  return {
    tourPoId: PURCHASE_TOUR_ORDER_ID,
    accountId: args.accountId,
    destinationId: args.factoryId,
    description: args.description ?? PURCHASE_TOUR_STORY.description,
    destinationDisplayName: PURCHASE_TOUR_STORY.destinationLocationLabel,
    destinationTypeLabel: PURCHASE_TOUR_STORY.destinationTypeLabel,
  };
}

export function purchaseTourSnapshotPoNumber(): string {
  return PURCHASE_TOUR_SAMPLE_PO_NUMBER;
}
