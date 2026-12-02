import type { Item } from '@/types/item';
import type { ItemDetailsSectionId } from '@/components/newcomponents/customui/item-details/itemDetailsTypes';

export const ITEMS_TOUR_SEED_ITEM_ID = -50;
export const ITEMS_TOUR_CREATED_ITEM_ID = -51;

export type ItemsTourDetailTab = ItemDetailsSectionId;

export interface ItemsTourSnapshotState {
  active: boolean;
  itemCreated: boolean;
  addDialogOpen: boolean;
  detailDialogOpen: boolean;
  detailTab: ItemsTourDetailTab;
}

export const initialItemsTourSnapshotState: ItemsTourSnapshotState = {
  active: false,
  itemCreated: false,
  addDialogOpen: false,
  detailDialogOpen: false,
  detailTab: 'overview',
};

export function seedItemsTourState(): ItemsTourSnapshotState {
  return {
    active: true,
    itemCreated: false,
    addDialogOpen: false,
    detailDialogOpen: false,
    detailTab: 'overview',
  };
}

export function openItemsTourAddDialog(prev: ItemsTourSnapshotState): ItemsTourSnapshotState {
  return { ...prev, active: true, addDialogOpen: true };
}

export function confirmItemsTourCreate(prev: ItemsTourSnapshotState): ItemsTourSnapshotState {
  return {
    ...prev,
    addDialogOpen: false,
    itemCreated: true,
    detailDialogOpen: false,
    detailTab: 'overview',
  };
}

export function openItemsTourDetail(prev: ItemsTourSnapshotState): ItemsTourSnapshotState {
  if (!prev.itemCreated) return prev;
  return { ...prev, detailDialogOpen: true, detailTab: 'overview' };
}

export function setItemsTourDetailTab(
  prev: ItemsTourSnapshotState,
  tab: ItemsTourDetailTab,
): ItemsTourSnapshotState {
  if (!prev.detailDialogOpen) return prev;
  return { ...prev, detailTab: tab };
}

export function isItemsTourCreatedItemId(id: number): boolean {
  return id === ITEMS_TOUR_CREATED_ITEM_ID;
}

export function itemsTourCreatedItem(): Item {
  return {
    id: ITEMS_TOUR_CREATED_ITEM_ID,
    workspace_id: 1,
    name: 'Tour guide cotton bobbin',
    description: 'Sample catalog row created during the items walkthrough.',
    unit: 'pcs',
    sku: 'TOUR-ITEM-001',
    item_type: 'physical',
    is_active: true,
    created_at: '2026-01-15T10:00:00.000Z',
    updated_at: null,
    created_by: 1,
    updated_by: null,
    tags: [
      {
        id: -901,
        name: 'Machine Part',
        tag_code: 'machine_part',
        color: '#9067c6',
        icon: null,
        is_system_tag: true,
      },
    ],
  };
}