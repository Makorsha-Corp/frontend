/** Canonical copy for the accounts hub walkthrough (no API writes). */
import { PURCHASE_TOUR_LINE_SPECS } from '@/features/helpGuides/purchaseTourCreateSeed';
import { PURCHASE_TOUR_SAMPLE_PO_NUMBER } from '@/features/helpGuides/purchaseTourCreateSeed';

export const ACCOUNT_TOUR_ACCOUNT_NAME = 'Tour Mill Supplies';
export const ACCOUNT_TOUR_SUPPLIER_TAG_CODE = 'supplier';
export const ACCOUNT_TOUR_INVOICE_NUMBER = 'INV-TOUR-SAMPLE';
export const ACCOUNT_TOUR_LINKED_PO_NUMBER = PURCHASE_TOUR_SAMPLE_PO_NUMBER;

export const ACCOUNT_TOUR_INVOICE_AMOUNT = PURCHASE_TOUR_LINE_SPECS.reduce(
  (sum, line) => sum + line.quantity_ordered * line.unit_price,
  0,
);