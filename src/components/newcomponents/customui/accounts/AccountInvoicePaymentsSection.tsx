import React, { useEffect, useMemo, useRef, useState } from 'react';
import { appToast } from '@/lib/appToast';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { todayLocalDateKey } from '@/lib/heatmapDateKey';
import { CreditCard, Loader2, XCircle, AlertTriangle, Eye, EyeOff } from 'lucide-react';
import {
  useCreateInvoicePaymentMutation,
  useGetInvoicePaymentsByInvoiceQuery,
  useVoidInvoicePaymentMutation,
} from '@/features/invoicePayments/invoicePaymentsApi';
import type { AccountInvoice } from '@/types/accountInvoice';
import type { InvoicePayment } from '@/types/invoicePayment';
import { formatInvoiceCurrency } from './accountInvoiceFormatters';
import { INVOICE_EVENT_VISUALS } from './invoiceEventVisuals';
import { cn } from '@/lib/utils';
import { canUseProductionRecordPayment, isTourSnapshotInvoiceId } from '@/features/helpGuides/tourRecordPayment';
import { HELP_GUIDE_AC_TOUR_ACTION_EVENT } from '@/features/helpGuides/helpGuideSession';

function formatPaymentDate(d: string): string {
  return new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

const initialsOf = (name: string | null | undefined): string => {
  if (!name) return '?';
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
};

const PAYMENT_ICON = INVOICE_EVENT_VISUALS.payment_recorded;

interface AccountInvoicePaymentsSectionProps {
  invoice: AccountInvoice;
  embedded?: boolean;
  highlightPaymentId?: number;
  readOnly?: boolean;
  makePaymentButtonId?: string;
  confirmPaymentButtonId?: string;
  paymentOpen?: boolean;
  onPaymentOpenChange?: (open: boolean) => void;
  onPaymentRecorded?: () => void;
  tourPayments?: InvoicePayment[];
  onTourPaymentSubmit?: () => void;
  onTourMakePaymentClick?: () => void;
}

const AccountInvoicePaymentsSection: React.FC<AccountInvoicePaymentsSectionProps> = ({
  invoice,
  embedded = false,
  highlightPaymentId,
  readOnly = false,
  makePaymentButtonId,
  confirmPaymentButtonId,
  paymentOpen: paymentOpenProp,
  onPaymentOpenChange,
  onPaymentRecorded,
  tourPayments,
  onTourPaymentSubmit,
  onTourMakePaymentClick,
}) => {
  const isTourInvoice = isTourSnapshotInvoiceId(invoice.id);
  const { data: fetchedPayments = [], isLoading: isLoadingPayments } = useGetInvoicePaymentsByInvoiceQuery(
    { invoice_id: invoice.id, skip: 0, limit: 100 },
    { skip: !invoice.id || isTourInvoice },
  );
  const payments = useMemo(
    () => (isTourInvoice ? (tourPayments ?? []) : fetchedPayments),
    [isTourInvoice, tourPayments, fetchedPayments],
  );

  const [createPayment, { isLoading: isCreatingPayment }] = useCreateInvoicePaymentMutation();
  const [voidPayment, { isLoading: isVoidingPayment }] = useVoidInvoicePaymentMutation();

  // Make payment dialog
  const [paymentOpenInternal, setPaymentOpenInternal] = useState(false);
  const paymentOpenControlled = paymentOpenProp !== undefined;
  const paymentOpen = paymentOpenControlled ? paymentOpenProp! : paymentOpenInternal;
  const setPaymentOpen = (open: boolean) => {
    onPaymentOpenChange?.(open);
    if (!paymentOpenControlled) setPaymentOpenInternal(open);
  };
  const [paymentAmount, setPaymentAmount] = useState('');
  const [paymentDate, setPaymentDate] = useState(() => todayLocalDateKey());
  const [paymentMethod, setPaymentMethod] = useState('');
  const [paymentReference, setPaymentReference] = useState('');
  const [paymentNotes, setPaymentNotes] = useState('');

  // Void payment dialog
  const [voidTargetPayment, setVoidTargetPayment] = useState<InvoicePayment | null>(null);
  const [voidNote, setVoidNote] = useState('');
  const [voidAcknowledged, setVoidAcknowledged] = useState(false);

  // Show voided toggle — expanded by default on voided invoices
  const [showVoided, setShowVoided] = useState(
    () => invoice.invoice_status === 'voided'
  );
  const highlightRef = useRef<HTMLDivElement | null>(null);
  const paymentOpenWasRef = useRef(false);

  useEffect(() => {
    const cents = Math.round(Number(invoice.outstanding_amount) * 100);
    const safe = Number.isFinite(cents) && cents > 0 ? (cents / 100).toFixed(2) : '';
    if (paymentOpen && !paymentOpenWasRef.current) {
      setPaymentAmount(safe);
      setPaymentDate(todayLocalDateKey());
      setPaymentMethod('');
      setPaymentReference('');
      setPaymentNotes('');
    } else if (paymentOpen && cents > 0) {
      setPaymentAmount((prev) => {
        const prevCents = Math.round(Number(prev) * 100);
        if (!Number.isFinite(prevCents) || prevCents > cents) return safe;
        return prev;
      });
    }
    paymentOpenWasRef.current = paymentOpen;
  }, [paymentOpen, invoice.id, invoice.outstanding_amount]);

  const isConfirmed = invoice.invoice_status === 'confirmed';
  const isFinalized = isConfirmed;
  const isDraft = invoice.invoice_status === 'draft';
  const isVoided = invoice.invoice_status === 'voided';

  useEffect(() => {
    setShowVoided(invoice.invoice_status === 'voided');
  }, [invoice.id, invoice.invoice_status]);

  useEffect(() => {
    if (highlightPaymentId == null || !highlightRef.current) return;
    highlightRef.current.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }, [highlightPaymentId, payments]);

  const activePayments = payments.filter((p) => !p.is_voided);
  const voidedPayments = payments.filter((p) => p.is_voided);

  const outstandingCents = () => {
    const cents = Math.round(Number(invoice.outstanding_amount) * 100);
    return Number.isFinite(cents) && cents > 0 ? cents : 0;
  };

  const openPaymentDialog = () => {
    const cents = outstandingCents();
    setPaymentAmount(cents > 0 ? (cents / 100).toFixed(2) : '');
    setPaymentDate(todayLocalDateKey());
    setPaymentMethod('');
    setPaymentReference('');
    setPaymentNotes('');
    setPaymentOpen(true);
  };

  const handleCreatePayment = async () => {
    if (!canUseProductionRecordPayment(invoice.id)) {
      if (onTourPaymentSubmit) {
        window.dispatchEvent(
          new CustomEvent(HELP_GUIDE_AC_TOUR_ACTION_EVENT, { detail: 'confirm_payment' }),
        );
        return;
      }
      appToast.error('Use the tour practice payment on guided orders');
      return;
    }
    const outstanding = outstandingCents();
    let amountCents = Math.round(Number(paymentAmount) * 100);
    if (!Number.isFinite(amountCents) || amountCents <= 0) {
      appToast.error('Enter a valid payment amount');
      return;
    }
    if (outstanding > 0 && amountCents > outstanding) amountCents = outstanding;
    const amount = amountCents / 100;
    try {
      await createPayment({
        invoice_id: invoice.id,
        payment_amount: amount,
        payment_date: paymentDate,
        payment_method: paymentMethod || undefined,
        payment_reference: paymentReference || undefined,
        notes: paymentNotes || undefined,
      }).unwrap();
      appToast.success('Payment recorded successfully');
      setPaymentOpen(false);
      onPaymentRecorded?.();
    } catch (err: unknown) {
      const e = err as { data?: { detail?: string } };
      appToast.error(e?.data?.detail || 'Failed to record payment');
    }
  };

  const openVoidDialog = (payment: InvoicePayment) => {
    setVoidTargetPayment(payment);
    setVoidNote('');
    setVoidAcknowledged(false);
  };

  const handleVoidPayment = async () => {
    if (!voidTargetPayment) return;
    if (!voidNote.trim()) { appToast.error('A void reason is required'); return; }
    if (!voidAcknowledged) { appToast.error('Please confirm you understand the consequences'); return; }
    try {
      await voidPayment({ id: voidTargetPayment.id, void_note: voidNote.trim() }).unwrap();
      appToast.success('Payment voided successfully');
      setVoidTargetPayment(null);
      setVoidNote('');
      setVoidAcknowledged(false);
    } catch (err: unknown) {
      const e = err as { data?: { detail?: string } };
      appToast.error(e?.data?.detail || 'Failed to void payment');
    }
  };

  const isPaid = invoice.payment_status === 'paid';
  const canAddPayment = isFinalized && invoice.allow_payments && !isVoided && !isPaid;
  const addPaymentDisabledReason = isDraft
    ? 'Invoice must be finalized before payments can be recorded'
    : isPaid
      ? 'Invoice is already paid'
    : !invoice.allow_payments
      ? invoice.payment_locked_reason || 'Payments are locked for this invoice'
      : null;

  return (
    <>
      <Card className={cn(embedded && 'border-0 bg-transparent shadow-none')}>
        <CardHeader className="p-4 pb-3">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
            <CardTitle className="flex items-center gap-2 text-base">
              <CreditCard className="h-4 w-4 text-muted-foreground" />
              Payments
              <Badge variant="outline" className="ml-1 font-normal">
                {activePayments.length}
              </Badge>
            </CardTitle>
            {!isVoided && !readOnly && canAddPayment && (
              <Button
                id={makePaymentButtonId}
                size="sm"
                onClick={() => {
                  if (onTourMakePaymentClick) {
                    onTourMakePaymentClick();
                    return;
                  }
                  openPaymentDialog();
                }}
              >
                <CreditCard className="mr-1.5 h-4 w-4" />
                Make Payment
              </Button>
            )}
            {!isVoided && !readOnly && !canAddPayment && addPaymentDisabledReason && (
              <p className="text-xs text-muted-foreground">{addPaymentDisabledReason}</p>
            )}
          </div>
        </CardHeader>

        <CardContent
          className={cn(
            'pt-0',
            activePayments.length > 4 && 'max-h-[min(16rem,30vh)] overflow-y-auto'
          )}
        >
          {isLoadingPayments && !isTourInvoice ? (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Loader2 className="h-4 w-4 animate-spin" />
              Loading payments...
            </div>
          ) : activePayments.length === 0 && voidedPayments.length === 0 ? (
            <div className="rounded-lg border border-dashed border-border bg-muted/20 px-4 py-8 text-center">
              <CreditCard className="mx-auto mb-1 h-6 w-6 text-muted-foreground/50" />
              <p className="text-sm font-medium text-muted-foreground">No payments recorded yet</p>
            </div>
          ) : (
            <div className="space-y-2">
              {activePayments.map((p) => (
                <div
                  key={p.id}
                  ref={p.id === highlightPaymentId ? highlightRef : undefined}
                  className={cn(
                    'flex items-start justify-between gap-3 rounded-lg border border-border bg-muted/20 px-3 py-2.5 text-sm',
                    p.id === highlightPaymentId &&
                      'bg-brand-primary/10 ring-2 ring-brand-primary ring-offset-2 ring-offset-background',
                  )}
                >
                  <div className="flex min-w-0 items-start gap-3">
                    <div
                      className={cn(
                        'flex h-8 w-8 shrink-0 items-center justify-center rounded-full',
                        PAYMENT_ICON.wrap
                      )}
                    >
                      <CreditCard className={cn('h-4 w-4', PAYMENT_ICON.color)} />
                    </div>
                    <div className="min-w-0 space-y-0.5">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                        <span className="font-semibold text-card-foreground">
                          {formatInvoiceCurrency(p.payment_amount)}
                        </span>
                        <span className="text-muted-foreground">{formatPaymentDate(p.payment_date)}</span>
                        {p.payment_method && (
                          <span className="text-muted-foreground capitalize">
                            · {p.payment_method.replace('_', ' ')}
                          </span>
                        )}
                      </div>
                      {p.payment_reference && (
                        <p className="text-xs text-muted-foreground">Ref: {p.payment_reference}</p>
                      )}
                      {p.notes && <p className="text-xs text-muted-foreground">{p.notes}</p>}
                      {p.created_by_name ? (
                        <div className="mt-0.5 flex items-center gap-2">
                          <div className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand-primary text-[10px] font-semibold text-white">
                            {initialsOf(p.created_by_name)}
                          </div>
                          <span className="text-xs text-muted-foreground">{p.created_by_name}</span>
                        </div>
                      ) : null}
                    </div>
                  </div>
                  {isFinalized && !readOnly && (
                    <button
                      type="button"
                      onClick={() => openVoidDialog(p)}
                      className="shrink-0 pt-0.5 text-destructive transition-colors hover:text-destructive/80"
                      title="Void this payment"
                    >
                      <XCircle className="h-4 w-4" />
                    </button>
                  )}
                </div>
              ))}

              {voidedPayments.length > 0 && (
                <div className="space-y-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setShowVoided((v) => !v)}
                    className="flex items-center gap-1.5 text-xs text-muted-foreground transition-colors hover:text-card-foreground"
                  >
                    {showVoided ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                    {showVoided ? 'Hide' : 'Show'} {voidedPayments.length} voided payment
                    {voidedPayments.length !== 1 ? 's' : ''}
                  </button>

                  {showVoided &&
                    voidedPayments.map((p) => (
                      <div
                        key={p.id}
                        className="rounded-lg border border-border bg-muted/20 px-3 py-2.5 text-sm opacity-60"
                      >
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                          <span className="font-semibold text-muted-foreground line-through">
                            {formatInvoiceCurrency(p.payment_amount)}
                          </span>
                          <span className="text-muted-foreground">{formatPaymentDate(p.payment_date)}</span>
                          <span className="inline-flex items-center gap-1 rounded-full bg-red-100 px-2 py-0.5 text-[10px] font-medium text-red-600 dark:bg-red-950 dark:text-red-400">
                            <XCircle className="h-2.5 w-2.5" />
                            Voided
                          </span>
                        </div>
                        {p.void_note && (
                          <p className="mt-1 text-xs text-muted-foreground">Reason: {p.void_note}</p>
                        )}
                      </div>
                    ))}
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {!readOnly && (
        <>
      {/* ── Make payment dialog ── */}
      <Dialog open={paymentOpen} onOpenChange={setPaymentOpen}>
        <DialogContent className="w-[min(34rem,94vw)] max-w-none" data-production-record-payment>
          <DialogHeader>
            <DialogTitle>Record Payment</DialogTitle>
            <DialogDescription>
              {invoice.invoice_number || `Invoice #${invoice.id}`} · Outstanding{' '}
              {formatInvoiceCurrency(invoice.outstanding_amount)}
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-3">
            <div className="grid gap-1">
              <Label htmlFor={`payment-amount-${invoice.id}`}>Amount <span className="text-destructive">*</span></Label>
              <Input
                id={`payment-amount-${invoice.id}`}
                type="number"
                min="0.01"
                step="0.01"
                value={paymentAmount}
                onChange={(e) => setPaymentAmount(e.target.value)}
              />
            </div>
            <div className="grid gap-1">
              <Label htmlFor={`payment-date-${invoice.id}`}>Payment Date <span className="text-destructive">*</span></Label>
              <Input
                id={`payment-date-${invoice.id}`}
                type="date"
                value={paymentDate}
                onChange={(e) => setPaymentDate(e.target.value)}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="grid gap-1">
                <Label htmlFor={`payment-method-${invoice.id}`}>Method</Label>
                <Input
                  id={`payment-method-${invoice.id}`}
                  placeholder="cash / bank_transfer / cheque / card"
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                />
              </div>
              <div className="grid gap-1">
                <Label htmlFor={`payment-reference-${invoice.id}`}>Reference</Label>
                <Input
                  id={`payment-reference-${invoice.id}`}
                  placeholder="Transaction ID / Cheque no."
                  value={paymentReference}
                  onChange={(e) => setPaymentReference(e.target.value)}
                />
              </div>
            </div>
            <div className="grid gap-1">
              <Label htmlFor={`payment-notes-${invoice.id}`}>Notes</Label>
              <Textarea
                id={`payment-notes-${invoice.id}`}
                value={paymentNotes}
                onChange={(e) => setPaymentNotes(e.target.value)}
                placeholder="Optional notes"
                rows={2}
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setPaymentOpen(false)} disabled={isCreatingPayment}>
              Cancel
            </Button>
            <Button
              id={confirmPaymentButtonId}
              onClick={handleCreatePayment}
              disabled={isCreatingPayment}
            >
              {isCreatingPayment ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Saving...</> : 'Record Payment'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ── Void payment dialog ── */}
      <Dialog
        open={!!voidTargetPayment}
        onOpenChange={(o) => { if (!o) { setVoidTargetPayment(null); setVoidNote(''); setVoidAcknowledged(false); } }}
      >
        <DialogContent className="w-[min(30rem,94vw)] max-w-none">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-destructive">
              <AlertTriangle className="h-5 w-5" />
              Void Payment
            </DialogTitle>
            {voidTargetPayment && (
              <DialogDescription>
                You are voiding a payment of{' '}
                <strong>{formatInvoiceCurrency(voidTargetPayment.payment_amount)}</strong>. The invoice balance will be recalculated automatically.
              </DialogDescription>
            )}
          </DialogHeader>

          <div className="space-y-3">
            <div className="space-y-1.5">
              <Label htmlFor="void-payment-note">
                Reason for voiding <span className="text-destructive">*</span>
              </Label>
              <Textarea
                id="void-payment-note"
                placeholder="Describe why this payment is being voided..."
                value={voidNote}
                onChange={(e) => setVoidNote(e.target.value)}
                rows={3}
                className="resize-none"
              />
            </div>

            <label className="flex items-start gap-3 cursor-pointer group">
              <input
                type="checkbox"
                checked={voidAcknowledged}
                onChange={(e) => setVoidAcknowledged(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-border accent-destructive cursor-pointer"
              />
              <span className="text-sm text-muted-foreground group-hover:text-card-foreground transition-colors">
                I understand this payment will be permanently voided and cannot be reversed.
              </span>
            </label>
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => { setVoidTargetPayment(null); setVoidNote(''); setVoidAcknowledged(false); }}
              disabled={isVoidingPayment}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleVoidPayment}
              disabled={isVoidingPayment || !voidNote.trim() || !voidAcknowledged}
            >
              {isVoidingPayment ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Voiding...</> : 'Void Payment'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
        </>
      )}
    </>
  );
};

export default AccountInvoicePaymentsSection;
