import React, { useMemo, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import {
  Check,
  CreditCard,
  ExternalLink,
  FileText,
  History,
  Loader2,
  RefreshCw,
  XCircle,
} from 'lucide-react';
import TourRecordPaymentDialog from '@/components/newcomponents/customui/helpGuides/TourRecordPaymentDialog';
import AccountInvoiceOverviewPanel from '@/components/newcomponents/customui/accounts/AccountInvoiceOverviewPanel';
import InvoiceLockedBadge from '@/components/newcomponents/customui/accounts/InvoiceLockedBadge';
import BlockedActionButton from '@/components/newcomponents/customui/BlockedActionButton';
import type { AccountInvoice } from '@/types/accountInvoice';
import type { PurchaseOrderEvent } from '@/types/purchaseOrder';
import type { PoLinkedInvoiceStatus, PoSectionConfirmKey } from './purchaseOrderMilestones';
import { canVoidPoInvoice } from './purchaseOrderMilestones';
import PoVoidedInvoicesDialog from './PoVoidedInvoicesDialog';
import { getVoidedInvoicesFromPoEvents } from './poVoidedInvoiceUtils';
import InvoiceSummaryBadge from '@/components/newcomponents/customui/accounts/InvoiceSummaryBadge';
import { formatInvLabel } from '@/components/newcomponents/customui/accounts/invoiceDisplayUtils';

export interface PoLinkedInvoiceCardProps {
  invoiceId: number | null;
  invoice: AccountInvoice | undefined;
  invoiceStatus: PoLinkedInvoiceStatus;
  invoiceLocked: boolean;
  hasSupplier: boolean;
  hasUnsavedSupplier?: boolean;
  baseSectionsConfirmed?: boolean;
  isSyncingDraft?: boolean;
  /** PO has invoice_id but RTK invoice fetch not finished — show draft UI + finalize CTA */
  isLoadingLinkedInvoice?: boolean;
  accountName: string | null;
  accountId?: number | null;
  linkedOrderNumber: string;
  poNumber: string;
  events?: PurchaseOrderEvent[];
  confirmReadiness: { ok: boolean; reason?: string };
  isConfirming?: boolean;
  isVoiding?: boolean;
  onConfirmInvoice: () => void;
  onVoidInvoice: () => void;
  onOpenFullView: () => void;
  hasActiveReceiving?: boolean;
  highlightedTarget?: PoSectionConfirmKey | 'approvals' | 'approve' | 'finalize' | 'receiving' | null;
  onHighlightDismiss?: () => void;
  onFinalizeBlocked?: () => void;
  /** Tour practice payment — never posts to API (see tourRecordPayment.ts). */
  tourRecordPaymentMode?: boolean;
  onTourPaymentConfirm?: () => void;
  disableAccountNavigation?: boolean;
  disableOpenFullView?: boolean;
}

const PoLinkedInvoiceCard: React.FC<PoLinkedInvoiceCardProps> = ({
  invoiceId,
  invoice,
  invoiceStatus,
  invoiceLocked,
  hasUnsavedSupplier = false,
  baseSectionsConfirmed = false,
  isSyncingDraft = false,
  isLoadingLinkedInvoice = false,
  accountName,
  accountId: accountIdProp,
  linkedOrderNumber,
  poNumber,
  events = [],
  confirmReadiness,
  isConfirming = false,
  isVoiding = false,
  onConfirmInvoice,
  onVoidInvoice,
  onOpenFullView,
  hasActiveReceiving = false,
  highlightedTarget = null,
  onHighlightDismiss,
  onFinalizeBlocked,
  tourRecordPaymentMode = false,
  onTourPaymentConfirm,
  disableAccountNavigation = false,
  disableOpenFullView = false,
}) => {
  const [voidedDialogOpen, setVoidedDialogOpen] = useState(false);
  const [tourPaymentOpen, setTourPaymentOpen] = useState(false);
  const voidedInvoices = useMemo(() => getVoidedInvoicesFromPoEvents(events), [events]);
  const hasDraft =
    invoiceId != null &&
    (invoiceStatus === 'draft' ||
      (invoiceStatus == null && (isLoadingLinkedInvoice || isSyncingDraft)));
  const isConfirmed = invoiceStatus === 'confirmed' && invoiceId != null;
  const isFinalized = isConfirmed;
  const hasInvoice = hasDraft || isFinalized;
  const voidReadiness = canVoidPoInvoice(invoiceStatus, hasActiveReceiving);
  const navigate = useNavigate();
  const accountId = accountIdProp ?? invoice?.account_id ?? null;

  const handleViewInAccounts = () => {
    if (disableAccountNavigation || !accountId || invoiceId == null || invoiceId < 0) return;
    navigate(`/accounts/${accountId}?invoiceId=${invoiceId}`);
  };

  const canTourPay =
    tourRecordPaymentMode &&
    invoice &&
    isFinalized &&
    invoice.invoice_status !== 'voided' &&
    invoice.allow_payments &&
    invoice.payment_status !== 'paid';

  const openTourPayment = useCallback(() => setTourPaymentOpen(true), []);

  const voidedInvoicesButton =
    voidedInvoices.length > 0 ? (
      <Button
        type="button"
        size="sm"
        className="shrink-0 bg-orange-600 text-white hover:bg-orange-700 dark:bg-orange-600 dark:hover:bg-orange-500"
        onClick={() => setVoidedDialogOpen(true)}
      >
        <History className="h-3.5 w-3.5 mr-1.5" />
        Voided invoices ({voidedInvoices.length})
      </Button>
    ) : null;

  const invoiceActionsBar = (actions: React.ReactNode) => (
    <div
      className={cn(
        'flex flex-wrap items-center gap-3 pt-1',
        voidedInvoices.length > 0 ? 'justify-between' : 'justify-end'
      )}
    >
      {voidedInvoicesButton}
      <div className="flex flex-wrap items-center justify-end gap-3">{actions}</div>
    </div>
  );

  return (
    <Card
      id="po-section-invoice"
      data-help-tour="purchase.finalize-invoice"
      className="scroll-mt-6"
    >
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between gap-2">
          <CardTitle className="text-base flex items-center gap-2 min-w-0">
            <FileText className="h-4 w-4 shrink-0 text-muted-foreground" />
            <span className="truncate">Linked Invoice</span>
            {invoiceId != null ? (
              disableOpenFullView ? (
                <Badge variant="outline" className="shrink-0 font-normal">
                  {invoice ? formatInvLabel(invoice) : `Inv #${invoiceId}`}
                </Badge>
              ) : (
                <InvoiceSummaryBadge
                  invoiceId={invoiceId}
                  invoice={invoice}
                  onClick={onOpenFullView}
                />
              )
            ) : null}
          </CardTitle>
          <div className="flex shrink-0 flex-wrap items-center justify-end gap-2">
            {isConfirmed && !hasActiveReceiving && (
              <Badge variant="outline" className="status-badge status-badge--confirmed">
                Finalized
              </Badge>
            )}
            {isConfirmed && hasActiveReceiving && (
              <InvoiceLockedBadge />
            )}
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {!hasInvoice ? (
          <div className="rounded-lg border border-dashed border-border bg-muted/20 px-4 py-8 text-center space-y-2">
            {isSyncingDraft ? (
              <p className="text-sm text-muted-foreground flex items-center justify-center gap-2">
                <Loader2 className="h-4 w-4 animate-spin" />
                Syncing draft invoice…
              </p>
            ) : voidedInvoices.length > 0 ? (
              <>
                <XCircle className="h-5 w-5 mx-auto text-muted-foreground/60" aria-hidden />
                <p className="text-sm text-muted-foreground">
                  The previous invoice was voided. Re-confirm supplier and items to generate a new
                  draft.
                </p>
                <div className="flex justify-center pt-2">{voidedInvoicesButton}</div>
              </>
            ) : (
              <>
                <RefreshCw className="h-5 w-5 mx-auto text-muted-foreground/60" aria-hidden />
                <p className="text-sm text-muted-foreground">
                  {hasUnsavedSupplier
                    ? 'Save or confirm supplier first'
                    : !baseSectionsConfirmed
                      ? 'Confirm supplier, order details, and items — draft invoice syncs after that'
                      : 'Draft invoice will sync from this order shortly'}
                </p>
              </>
            )}
          </div>
        ) : (
          <>
            <div className={cn(invoiceLocked && 'opacity-[0.88] saturate-[0.92]')}>
              <AccountInvoiceOverviewPanel
                invoiceId={invoiceId!}
                invoice={invoice}
                accountName={accountName}
                linkedOrderNumber={linkedOrderNumber}
                showOrderSummary={false}
                dueDateReadOnly={isFinalized}
                showEventLog={false}
                paymentsReadOnly={tourRecordPaymentMode}
              />
            </div>

            {hasDraft &&
              invoiceActionsBar(
                <>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="shrink-0"
                    onClick={onOpenFullView}
                    disabled={disableOpenFullView}
                  >
                    Open full view
                  </Button>
                  <BlockedActionButton
                    id="po-finalize-invoice-btn"
                    size="sm"
                    className={cn(
                      'bg-green-600 hover:bg-green-700 text-white shrink-0 scroll-mt-24',
                      highlightedTarget === 'finalize' && 'po-scroll-target-highlight'
                    )}
                    onMouseEnter={() => {
                      if (highlightedTarget === 'finalize') onHighlightDismiss?.();
                    }}
                    blocked={!confirmReadiness.ok}
                    blockedHint={
                      !confirmReadiness.ok
                        ? {
                            title: 'Cannot finalize yet',
                            reason: confirmReadiness.reason ?? 'Complete the required steps first',
                          }
                        : undefined
                    }
                    isBusy={isConfirming}
                    onAction={onConfirmInvoice}
                    onBlockedClick={onFinalizeBlocked}
                  >
                    <Check className="h-3.5 w-3.5 mr-1.5" />
                    Finalize Invoice
                  </BlockedActionButton>
                </>
              )}

            {isFinalized &&
              invoiceActionsBar(
                <>
                  {canTourPay ? (
                    <Button type="button" size="sm" className="shrink-0" onClick={openTourPayment}>
                      <CreditCard className="h-3.5 w-3.5 mr-1.5" />
                      Make Payment
                    </Button>
                  ) : null}
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    className="shrink-0"
                    onClick={handleViewInAccounts}
                    disabled={!accountId || invoiceId == null || disableAccountNavigation}
                  >
                    <ExternalLink className="h-3.5 w-3.5 mr-1.5" />
                    View on Account
                  </Button>
                  <BlockedActionButton
                    size="sm"
                    variant="outline"
                    className="shrink-0 text-destructive border-destructive/40 hover:bg-destructive/10"
                    blocked={!voidReadiness.ok}
                    blockedHint={
                      !voidReadiness.ok
                        ? {
                            title: 'Cannot void anymore',
                            reason:
                              voidReadiness.reason ??
                              'Receiving has started — this invoice can no longer be voided',
                          }
                        : undefined
                    }
                    isBusy={isVoiding}
                    onAction={onVoidInvoice}
                  >
                    {isVoiding ? (
                      <Loader2 className="h-3.5 w-3.5 mr-1.5 animate-spin" />
                    ) : (
                      <XCircle className="h-3.5 w-3.5 mr-1.5" />
                    )}
                    Void invoice
                  </BlockedActionButton>
                </>
              )}
          </>
        )}
      </CardContent>
      <PoVoidedInvoicesDialog
        open={voidedDialogOpen}
        onOpenChange={setVoidedDialogOpen}
        voidedInvoices={voidedInvoices}
        accountId={accountId}
        poNumber={poNumber}
      />
      {tourRecordPaymentMode && invoice && canTourPay ? (
        <TourRecordPaymentDialog
          open={tourPaymentOpen}
          onOpenChange={setTourPaymentOpen}
          invoice={invoice}
          onConfirm={() => {
            onTourPaymentConfirm?.();
            setTourPaymentOpen(false);
          }}
        />
      ) : null}
    </Card>
  );
};

export default PoLinkedInvoiceCard;
