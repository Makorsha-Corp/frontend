import React, { useEffect, useState } from 'react';
import { appToast } from '@/lib/appToast';
import { Button } from '@/components/ui/button';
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
import { Badge } from '@/components/ui/badge';
import { Loader2 } from 'lucide-react';
import { todayLocalDateKey } from '@/lib/heatmapDateKey';
import { formatInvoiceCurrency } from '@/components/newcomponents/customui/accounts/accountInvoiceFormatters';
import type { AccountInvoice } from '@/types/accountInvoice';

export interface TourRecordPaymentDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  invoice: AccountInvoice;
  onConfirm: () => void;
  onRecorded?: () => void;
  makePaymentButtonId?: string;
  confirmPaymentButtonId?: string;
}

const TourRecordPaymentDialog: React.FC<TourRecordPaymentDialogProps> = ({
  open,
  onOpenChange,
  invoice,
  onConfirm,
  onRecorded,
  makePaymentButtonId: _makePaymentButtonId,
  confirmPaymentButtonId,
}) => {
  const [paymentAmount, setPaymentAmount] = useState('');
  const [paymentDate, setPaymentDate] = useState(todayLocalDateKey());
  const [paymentMethod, setPaymentMethod] = useState('');
  const [paymentReference, setPaymentReference] = useState('');
  const [paymentNotes, setPaymentNotes] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    const outstanding = Number(invoice.outstanding_amount);
    const cents = Math.round(outstanding * 100);
    setPaymentAmount(cents > 0 ? (cents / 100).toFixed(2) : '');
    setPaymentDate(todayLocalDateKey());
    setPaymentMethod('');
    setPaymentReference('');
    setPaymentNotes('');
  }, [open, invoice.outstanding_amount]);

  const handleConfirm = () => {
    const outstandingCents = Math.round(Number(invoice.outstanding_amount) * 100);
    let amountCents = Math.round(Number(paymentAmount) * 100);
    if (!Number.isFinite(amountCents) || amountCents <= 0) {
      appToast.error('Enter a valid payment amount');
      return;
    }
    if (outstandingCents > 0 && amountCents > outstandingCents) {
      amountCents = outstandingCents;
    }
    setIsSaving(true);
    try {
      onConfirm();
      appToast.success('Payment recorded successfully');
      onOpenChange(false);
      onRecorded?.();
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="w-[min(34rem,94vw)] max-w-none border-dashed border-brand-primary/40"
        data-tour-record-payment
        data-help-tour="tour.record-payment"
      >
        <DialogHeader>
          <DialogTitle className="flex flex-wrap items-center gap-2">
            Record Payment
            <Badge variant="secondary" className="font-normal text-xs">
              Tour practice
            </Badge>
          </DialogTitle>
          <DialogDescription>
            Practice only — nothing is saved to accounts.{' '}
            {invoice.invoice_number || `Invoice #${invoice.id}`} · Outstanding{' '}
            {formatInvoiceCurrency(invoice.outstanding_amount)}
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-3">
          <div className="grid gap-1">
            <Label htmlFor="tour-payment-amount">
              Amount <span className="text-destructive">*</span>
            </Label>
            <Input
              id="tour-payment-amount"
              type="number"
              min="0.01"
              step="0.01"
              value={paymentAmount}
              onChange={(e) => setPaymentAmount(e.target.value)}
            />
          </div>
          <div className="grid gap-1">
            <Label htmlFor="tour-payment-date">
              Payment Date <span className="text-destructive">*</span>
            </Label>
            <Input
              id="tour-payment-date"
              type="date"
              value={paymentDate}
              onChange={(e) => setPaymentDate(e.target.value)}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="grid gap-1">
              <Label htmlFor="tour-payment-method">Method</Label>
              <Input
                id="tour-payment-method"
                placeholder="cash / bank_transfer / cheque / card"
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
              />
            </div>
            <div className="grid gap-1">
              <Label htmlFor="tour-payment-reference">Reference</Label>
              <Input
                id="tour-payment-reference"
                placeholder="Transaction ID / Cheque no."
                value={paymentReference}
                onChange={(e) => setPaymentReference(e.target.value)}
              />
            </div>
          </div>
          <div className="grid gap-1">
            <Label htmlFor="tour-payment-notes">Notes</Label>
            <Textarea
              id="tour-payment-notes"
              value={paymentNotes}
              onChange={(e) => setPaymentNotes(e.target.value)}
              placeholder="Optional notes"
              rows={2}
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={isSaving}>
            Cancel
          </Button>
          <Button id={confirmPaymentButtonId} onClick={handleConfirm} disabled={isSaving}>
            {isSaving ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Saving...
              </>
            ) : (
              'Record Payment'
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default TourRecordPaymentDialog;
