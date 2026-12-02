import {
  PURCHASE_TOUR_CREATE_LINE1,
  PURCHASE_TOUR_CREATE_LINE2,
  findTourItemIdByName,
} from '@/features/helpGuides/purchaseTourCreateSeed';
import type { Factory } from '@/types/factory';
import type { Machine } from '@/types/machine';
import type { Inventory } from '@/types/inventory';
import { resolveTourEntityByName, resolveTourFactory } from '@/features/helpGuides/tourEntityResolve';
import { TOUR_STORY_RING_FRAME_3, TRANSFER_TOUR_STORY } from '@/features/helpGuides/tourStoryCatalog';

/** Fake catalog ids for tour-only create (never sent to API). */
export const TRANSFER_TOUR_FAKE_ITEM_ID_BELT = -101;
export const TRANSFER_TOUR_FAKE_ITEM_ID_OIL = -102;

export const TRANSFER_TOUR_LINE = {
  name: PURCHASE_TOUR_CREATE_LINE2.name,
  quantity: 1,
} as const;

/** Step 6 highlight / autofill target (oil). */
export const TRANSFER_TOUR_CREATE_ITEM_ID = TRANSFER_TOUR_FAKE_ITEM_ID_OIL;

export interface TransferTourSourceAvailableItem {
  item_id: number;
  item_name: string | null;
  item_unit: string | null;
  available_qty: number;
}

/** Tour route: storage at 1st factory (by id) → machine at 2nd factory. */
export const TRANSFER_TOUR_SOURCE_FACTORY_INDEX = 0;
export const TRANSFER_TOUR_DEST_FACTORY_INDEX = 1;

export const TRANSFER_TOUR_DEST_MACHINE_HINTS = TOUR_STORY_RING_FRAME_3.hints;

export interface TransferTourCreateConfig {
  sourceFactoryId: number;
  destFactoryId: number;
  destMachineId: number;
  /** Canonical tour label (not API machine name). */
  destMachineLabel: string;
  destDisplayName: string;
  sourceDisplayName: string;
  orderDescription: string;
  destMachineFactoryId: number;
  destMachineSectionId: number | null;
}

export { findByNameContains, resolveTourFactory, resolveTourEntityByName } from '@/features/helpGuides/tourEntityResolve';

export function formatTransferSourceItemSummaryLabel(
  row: Pick<TransferTourSourceAvailableItem, 'item_id' | 'item_name' | 'item_unit' | 'available_qty'>,
  availLabel: string = 'avail',
): string {
  const name = row.item_name ?? `Item #${row.item_id}`;
  const unit = row.item_unit?.trim();
  const availPart = unit
    ? `${row.available_qty} ${availLabel} ${unit}`
    : `${row.available_qty} ${availLabel}`;
  return `${name} · ${availPart}`;
}

export function buildTransferTourSourceAvailableItems(
  _factoryId: number,
): TransferTourSourceAvailableItem[] {
  return [
    {
      item_id: TRANSFER_TOUR_FAKE_ITEM_ID_BELT,
      item_name: PURCHASE_TOUR_CREATE_LINE1.name,
      item_unit: PURCHASE_TOUR_CREATE_LINE1.unit,
      available_qty: 4,
    },
    {
      item_id: TRANSFER_TOUR_FAKE_ITEM_ID_OIL,
      item_name: PURCHASE_TOUR_CREATE_LINE2.name,
      item_unit: PURCHASE_TOUR_CREATE_LINE2.unit,
      available_qty: 5,
    },
  ];
}

export function buildTransferTourSnapshotStorageRows(factoryId: number): Inventory[] {
  const base = {
    workspace_id: 0,
    inventory_type: 'STORAGE' as const,
    factory_id: factoryId,
    avg_price: null,
    note: null,
    created_at: '1970-01-01T00:00:00.000Z',
    created_by: null,
    updated_at: null,
    updated_by: null,
    is_active: true,
    is_deleted: false,
    deleted_at: null,
    deleted_by: null,
  };
  return [
    {
      ...base,
      id: -1001,
      item_id: TRANSFER_TOUR_FAKE_ITEM_ID_BELT,
      item_name: PURCHASE_TOUR_CREATE_LINE1.name,
      item_unit: PURCHASE_TOUR_CREATE_LINE1.unit,
      qty: 4,
    },
    {
      ...base,
      id: -1002,
      item_id: TRANSFER_TOUR_FAKE_ITEM_ID_OIL,
      item_name: PURCHASE_TOUR_CREATE_LINE2.name,
      item_unit: PURCHASE_TOUR_CREATE_LINE2.unit,
      qty: 5,
    },
  ];
}

export function buildTransferTourCreateConfig(
  factories: readonly Factory[],
  machines: readonly Machine[],
): TransferTourCreateConfig | null {
  const orderedFactories = [...factories].sort((a, b) => a.id - b.id);
  const sourceFactory =
    resolveTourFactory(factories, [TRANSFER_TOUR_STORY.sourceDisplayName]) ??
    orderedFactories[TRANSFER_TOUR_SOURCE_FACTORY_INDEX];
  if (!sourceFactory) return null;

  const destFactory =
    orderedFactories[TRANSFER_TOUR_DEST_FACTORY_INDEX] ?? sourceFactory;

  const machinesInDestFactory = machines.filter((m) => m.factory_id === destFactory.id);
  const destMachine =
    machinesInDestFactory.length === 1
      ? machinesInDestFactory[0]
      : resolveTourEntityByName(machinesInDestFactory, TRANSFER_TOUR_DEST_MACHINE_HINTS) ??
        machinesInDestFactory[0] ??
        resolveTourEntityByName(machines, TRANSFER_TOUR_DEST_MACHINE_HINTS) ??
        machines[0];

  if (!destMachine) return null;

  return {
    sourceFactoryId: sourceFactory.id,
    destFactoryId: destFactory.id,
    destMachineId: destMachine.id,
    destMachineLabel: TRANSFER_TOUR_STORY.destDisplayName,
    destDisplayName: TRANSFER_TOUR_STORY.destDisplayName,
    sourceDisplayName: TRANSFER_TOUR_STORY.sourceDisplayName,
    orderDescription: TRANSFER_TOUR_STORY.description,
    destMachineFactoryId: destMachine.factory_id,
    destMachineSectionId: destMachine.factory_section_id ?? null,
  };
}

/** Resolve tour line from live stock (non-tour / legacy). */
export function findTransferTourItemId(
  rows: { item_id: number; item_name: string | null }[],
  preferredName: string = TRANSFER_TOUR_LINE.name,
): number | null {
  const byId = findTourItemIdByName(
    rows.map((r) => ({ id: r.item_id, name: r.item_name ?? '' })),
    preferredName,
  );
  if (byId != null) return byId;
  const first = rows[0];
  return first?.item_id ?? null;
}
