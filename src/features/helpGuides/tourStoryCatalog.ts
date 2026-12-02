/**
 * Canonical display names + resolution hints for order help tours.
 * Create dialogs, sample details, and tour copy should import from here — not API names.
 */

import { PURCHASE_TOUR_LINE_SPECS } from '@/features/helpGuides/purchaseTourCreateSeed';
import { TOUR_FACTORY_NAME_HINTS } from '@/features/helpGuides/tourEntityResolve';

export const TOUR_STORY_FACTORY_1 = {
  label: 'Factory 1',
  hints: TOUR_FACTORY_NAME_HINTS,
} as const;

export const TOUR_STORY_RING_FRAME_3 = {
  label: 'Ring frame #3',
  hints: ['Ring frame #3', 'Rieter', 'Comber #1', 'Comber'] as const,
} as const;

export const TRANSFER_TOUR_STORY = {
  sourceDisplayName: TOUR_STORY_FACTORY_1.label,
  destDisplayName: TOUR_STORY_RING_FRAME_3.label,
  description: 'Move belts and oil to machine stock',
  routeTypeSubtitle: 'storage → machine' as const,
  items: [
    {
      name: PURCHASE_TOUR_LINE_SPECS[0].name,
      quantityRequested: 4,
      quantityTransferred: 0,
    },
    {
      name: PURCHASE_TOUR_LINE_SPECS[1].name,
      quantityRequested: 1,
      quantityTransferred: 0,
    },
  ],
} as const;

export const PURCHASE_TOUR_STORY = {
  destinationTypeLabel: 'Storage',
  destinationLocationLabel: `${TOUR_STORY_FACTORY_1.label} · Main storage`,
  description: 'Routine spares restock for ring frame section.',
  items: PURCHASE_TOUR_LINE_SPECS.map((line) => ({
    name: line.name,
    qty: String(line.quantity_ordered),
    unit: line.unit,
    unitPrice: `$${line.unit_price.toFixed(2)}`,
    total: `$${(line.quantity_ordered * line.unit_price).toFixed(2)}`,
  })),
} as const;

export const EXPENSE_TOUR_STORY = {
  costCenterTypeLabel: 'Factory',
  costCenterName: TOUR_STORY_FACTORY_1.label,
  orderDescription: 'Factory utilities — tour sample',
  lineDescription: 'Electricity',
} as const;

export const ACCOUNT_TOUR_STORY = {
  accountName: 'Tour Mill Supplies',
  invoiceNumber: 'INV-TOUR-SAMPLE',
  linkedPoNumber: 'PO-TOUR-SAMPLE',
} as const;

export const WORK_TOUR_STORY = {
  machineDisplayName: TOUR_STORY_RING_FRAME_3.label,
  workTypeLabel: 'Maintenance',
  remarks: 'Replace ring frame belt',
  assignedWorkerName: 'Karim Hossain',
  titleLine: `Replace ring frame belt · ${TOUR_STORY_RING_FRAME_3.label}`,
} as const;

export function transferTourRouteLabels(): {
  fromLabel: string;
  toLabel: string;
  routeTypeSubtitle: string;
} {
  return {
    fromLabel: TRANSFER_TOUR_STORY.sourceDisplayName,
    toLabel: TRANSFER_TOUR_STORY.destDisplayName,
    routeTypeSubtitle: TRANSFER_TOUR_STORY.routeTypeSubtitle,
  };
}
