/** Matches backend `app.services.purchase_tour_sample` (PO number + line items). */
export const PURCHASE_TOUR_SAMPLE_PO_NUMBER = 'PO-TOUR-SAMPLE';

export const PURCHASE_TOUR_LINE_SPECS = [
  { name: 'Ring frame spare belt', unit: 'pcs', quantity_ordered: 4, unit_price: 48 },
  { name: 'Lubricating oil (20L)', unit: 'drum', quantity_ordered: 2, unit_price: 125 },
] as const;

export const PURCHASE_TOUR_CREATE_LINE1 = PURCHASE_TOUR_LINE_SPECS[0];
export const PURCHASE_TOUR_CREATE_LINE2 = PURCHASE_TOUR_LINE_SPECS[1];

export function findTourItemIdByName(
  items: { id: number; name: string }[],
  name: string,
): number | null {
  const normalized = name.trim().toLowerCase();
  const hit = items.find((i) => i.name.trim().toLowerCase() === normalized);
  return hit?.id ?? null;
}
