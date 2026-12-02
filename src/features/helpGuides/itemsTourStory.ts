import type { Item } from '@/types/item';
import type { ItemSummary } from '@/types/itemSummary';
import {
  ITEMS_TOUR_CREATED_ITEM_ID,
  ITEMS_TOUR_SEED_ITEM_ID,
  itemsTourCreatedItem,
} from '@/features/helpGuides/itemsTourSnapshotModel';

const emptyOrderStats = {
  purchase_qty: 0,
  transfer_qty: 0,
  sales_qty: 0,
  total_quantity: 0,
  total_spend: 0,
  line_count: 0,
};

const emptyPeriodPricing = {
  avg_unit_price_weighted: null,
  min_unit_price: null,
  max_unit_price: null,
};

export const ITEMS_TOUR_SEED_CATALOG_ITEM: Item = {
  id: ITEMS_TOUR_SEED_ITEM_ID,
  workspace_id: 1,
  name: 'Ring frame spindle oil',
  description: 'Lubricant for ring frame spindles.',
  unit: 'L',
  sku: 'SAMPLE-SEED-1',
  item_type: 'physical',
  is_active: true,
  created_at: '2025-06-01T08:00:00.000Z',
  updated_at: null,
  created_by: 1,
  updated_by: null,
  tags: [
    {
      id: -902,
      name: 'Consumable',
      tag_code: 'consumable',
      color: '#3b82f6',
      icon: null,
      is_system_tag: true,
    },
  ],
};

export function buildItemsTourSummary(item: Item): ItemSummary {
  const isCreated = item.id === ITEMS_TOUR_CREATED_ITEM_ID;
  const base = isCreated ? itemsTourCreatedItem() : item;

  return {
    item: {
      id: base.id,
      workspace_id: base.workspace_id,
      name: base.name,
      description: base.description,
      unit: base.unit,
      sku: base.sku ?? null,
      is_active: base.is_active,
      created_at: base.created_at,
      updated_at: base.updated_at,
      created_by: base.created_by,
      updated_by: base.updated_by,
      tags: (base.tags ?? []).map((tag) => ({
        id: tag.id,
        name: tag.name,
        tag_code: tag.tag_code,
        color: tag.color,
        icon: tag.icon,
        is_system_tag: tag.is_system_tag,
      })),
    },
    kpis: {
      storage_qty_total: isCreated ? 240 : 80,
      machine_placement_count: isCreated ? 1 : 0,
      product_qty_total: 0,
      factory_count_with_stock: 1,
    },
    inventory_rows: [
      {
        factory_id: 1,
        factory_name: 'Mill 1',
        inventory_type: 'STORAGE',
        qty: isCreated ? 240 : 80,
        avg_price: isCreated ? 45 : 120,
        est_value: isCreated ? 10800 : 9600,
      },
    ],
    product_rows: [],
    machine_placements: isCreated
      ? [
          {
            machine_id: -30,
            machine_name: 'Ring Frame #3',
            factory_id: 1,
            factory_name: 'Mill 1',
            factory_section_id: 1,
            factory_section_name: 'Spinning',
            qty: 12,
            req_qty: 20,
            defective_qty: 0,
            is_low_stock: true,
          },
        ]
      : [],
    order_stats: {
      days_30: emptyOrderStats,
      days_90: isCreated
        ? {
            purchase_qty: 500,
            transfer_qty: 120,
            sales_qty: 0,
            total_quantity: 620,
            total_spend: 22500,
            line_count: 3,
          }
        : emptyOrderStats,
      all_time: emptyOrderStats,
    },
    pricing: {
      last_unit_price: isCreated ? 45 : null,
      open_po_line_count: isCreated ? 1 : 0,
      open_qty_outstanding: isCreated ? 100 : 0,
      period: {
        days_30: emptyPeriodPricing,
        days_90: {
          avg_unit_price_weighted: isCreated ? 45 : null,
          min_unit_price: isCreated ? 42 : null,
          max_unit_price: isCreated ? 48 : null,
        },
        all_time: emptyPeriodPricing,
      },
    },
    supplier_stats: {
      period: {
        days_30: { highlights: { cheapest: null, most_frequent: null }, suppliers: [] },
        days_90: {
          highlights: {
            cheapest: isCreated
              ? {
                  account_id: -10,
                  account_name: 'Akbar Spares Ltd',
                  order_count: 2,
                  total_qty: 500,
                  total_spend: 22500,
                  avg_unit_price_weighted: 45,
                  last_unit_price: 45,
                  last_order_date: '2026-01-10',
                }
              : null,
            most_frequent: null,
          },
          suppliers: isCreated
            ? [
                {
                  account_id: -10,
                  account_name: 'Akbar Spares Ltd',
                  order_count: 2,
                  total_qty: 500,
                  total_spend: 22500,
                  avg_unit_price_weighted: 45,
                  last_unit_price: 45,
                  last_order_date: '2026-01-10',
                },
              ]
            : [],
        },
        all_time: { highlights: { cheapest: null, most_frequent: null }, suppliers: [] },
      },
    },
    usage_counts: {
      formula_count: 0,
      batch_line_count: 0,
      project_component_count: 0,
      work_order_line_count: 0,
    },
    usage_details: {
      formulas: [],
      batches: [],
      projects: [],
      work_orders: [],
    },
    recent_activity: isCreated
      ? [
          {
            source: 'inventory',
            performed_at: '2026-01-12T14:30:00.000Z',
            transaction_type: 'purchase_order',
            quantity: 200,
            factory_id: 1,
            factory_name: 'Mill 1',
            machine_id: null,
            machine_name: null,
            inventory_type: 'STORAGE',
            order_type: 'purchase_order',
            order_id: -100,
            order_number: 'PO-TOUR-001',
          },
        ]
      : [],
  };
}