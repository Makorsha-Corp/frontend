import { PURCHASE_TOUR_LINE_SPECS } from '@/features/helpGuides/purchaseTourCreateSeed';

export const MACHINE_TOUR_MACHINE_NAME = 'Carding line A';

const machineTourItemLine = PURCHASE_TOUR_LINE_SPECS[0];

export const MACHINE_TOUR_CATALOG_ITEM_ID = -31;
export const MACHINE_TOUR_MACHINE_ITEM_ID = -3101;

export const MACHINE_TOUR_ITEM_DRAFT = {
  item_id: MACHINE_TOUR_CATALOG_ITEM_ID,
  name: machineTourItemLine.name,
  unit: machineTourItemLine.unit,
  qty: machineTourItemLine.quantity_ordered,
  req_qty: 2 as number | null,
  defective_qty: null as number | null,
};