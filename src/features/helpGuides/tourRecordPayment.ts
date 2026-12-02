/**
 * Tour snapshot invoices use negative ids (client-only). Production payments must never target them.
 * Active order tours also use {@link isTourRecordPaymentActive} on linked invoice cards.
 */

export function isTourSnapshotInvoiceId(invoiceId: number | null | undefined): boolean {
  return invoiceId != null && invoiceId < 0;
}

export function isTourRecordPaymentActive(params: {
  snapshotActive: boolean;
  orderId: number;
  isSnapshotOrderId: (id: number | null | undefined) => boolean;
}): boolean {
  return params.snapshotActive && params.isSnapshotOrderId(params.orderId);
}

/** True when the production Record Payment dialog may call the API. */
export function canUseProductionRecordPayment(invoiceId: number): boolean {
  return !isTourSnapshotInvoiceId(invoiceId);
}
