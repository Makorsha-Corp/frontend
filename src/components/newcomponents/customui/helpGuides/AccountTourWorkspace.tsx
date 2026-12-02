import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import AccountInvoiceToolbar from '@/components/newcomponents/customui/accounts/AccountInvoiceToolbar';
import AccountInvoiceNavigatorPanel from '@/components/newcomponents/customui/accounts/AccountInvoiceNavigatorPanel';
import AccountInvoiceDetailPanel from '@/components/newcomponents/customui/accounts/AccountInvoiceDetailPanel';
import { useIsLgScreen } from '@/hooks/useIsLgScreen';
import { cn } from '@/lib/utils';
import {
  ACCOUNT_TOUR_INVOICE_ID,
  isAccountTourSnapshotInvoiceId,
} from '@/features/helpGuides/accountTourSnapshotModel';
import { useAccountTourSnapshotOptional } from '@/features/helpGuides/accountTourSnapshot';
import {
  HELP_GUIDE_AC_TOUR_ACTION_DONE_EVENT,
  HELP_GUIDE_AC_TOUR_ACTION_EVENT,
  HELP_GUIDE_OPEN_SAMPLE_EVENT,
  type HelpGuideAcTourAction,
} from '@/features/helpGuides/helpGuideSession';
import { appToast } from '@/lib/appToast';
const AccountTourWorkspace: React.FC = () => {
  const tourSnapshot = useAccountTourSnapshotOptional();
  const isLgScreen = useIsLgScreen();
  const [invoiceSearch, setInvoiceSearch] = useState('');
  const [filtersExpanded, setFiltersExpanded] = useState(false);
  const [invoiceTypeFilter, setInvoiceTypeFilter] = useState<'all' | 'payable' | 'receivable'>('all');
  const [invoiceStatusFilter, setInvoiceStatusFilter] = useState<
    'all' | 'unpaid' | 'partial' | 'paid' | 'overdue' | 'voided'
  >('all');
  const [invoiceDateFrom, setInvoiceDateFrom] = useState('');
  const [invoiceDateTo, setInvoiceDateTo] = useState('');
  const [dueDateFrom, setDueDateFrom] = useState('');
  const [dueDateTo, setDueDateTo] = useState('');
  const [tourPaymentOpen, setTourPaymentOpen] = useState(false);

  const state = tourSnapshot?.state;
  const account = state?.account;
  const invoices = useMemo(() => state?.invoices ?? [], [state?.invoices]);
  const selectedInvoiceId = state?.selectedInvoiceId ?? null;
  const invoiceOrderNumberMap = useMemo(
    () => new Map(Object.entries(state?.invoiceOrderNumberMap ?? {}).map(([k, v]) => [Number(k), v])),
    [state?.invoiceOrderNumberMap],
  );

  const selectedInvoice = invoices.find((i) => i.id === selectedInvoiceId) ?? null;

  useEffect(() => {
    const onOpenSample = () => tourSnapshot?.openWorkspace();
    window.addEventListener(HELP_GUIDE_OPEN_SAMPLE_EVENT, onOpenSample);
    return () => window.removeEventListener(HELP_GUIDE_OPEN_SAMPLE_EVENT, onOpenSample);
  }, [tourSnapshot]);

  const selectInvoice = useCallback(
    (id: number | null) => {
      tourSnapshot?.selectInvoice(id);
    },
    [tourSnapshot],
  );

  useEffect(() => {
    if (selectedInvoiceId == null && invoices.length > 0) {
      selectInvoice(invoices[0]!.id);
    }
  }, [selectedInvoiceId, invoices, selectInvoice]);

  const tourCtxRef = useRef({
    selectedInvoice,
    tourPaymentOpen,
  });
  tourCtxRef.current = { selectedInvoice, tourPaymentOpen };

  useEffect(() => {
    const dispatchDone = (action: HelpGuideAcTourAction) => {
      window.dispatchEvent(new CustomEvent(HELP_GUIDE_AC_TOUR_ACTION_DONE_EVENT, { detail: action }));
    };

    const onAcTourAction = (event: Event) => {
      const action = (event as CustomEvent<HelpGuideAcTourAction>).detail;
      const c = tourCtxRef.current;
      const inv = c.selectedInvoice;
      if (!tourSnapshot || !inv || !isAccountTourSnapshotInvoiceId(inv.id)) return;

      if (action === 'confirm') {
        if (inv.invoice_status === 'confirmed') {
          dispatchDone(action);
          return;
        }
        tourSnapshot.applyTourAction('confirm');
        appToast.success('Invoice confirmed — payments can now be recorded.');
        dispatchDone(action);
        return;
      }
      if (action === 'open_payment') {
        if (c.tourPaymentOpen) {
          dispatchDone(action);
          return;
        }
        if (inv.invoice_status !== 'confirmed') {
          appToast.error('Confirm the invoice before recording payment');
          return;
        }
        setTourPaymentOpen(true);
        requestAnimationFrame(() => dispatchDone(action));
        return;
      }
      if (action === 'confirm_payment') {
        if (inv.payment_status === 'paid') {
          dispatchDone(action);
          return;
        }
        const outstanding = Number(inv.outstanding_amount);
        if (!Number.isFinite(outstanding) || outstanding <= 0) {
          appToast.error('No outstanding balance to pay');
          return;
        }
        tourSnapshot.applyTourAction('confirm_payment');
        appToast.success('Payment recorded successfully');
        setTourPaymentOpen(false);
        dispatchDone(action);
      }
    };

    window.addEventListener(HELP_GUIDE_AC_TOUR_ACTION_EVENT, onAcTourAction);
    return () => window.removeEventListener(HELP_GUIDE_AC_TOUR_ACTION_EVENT, onAcTourAction);
  }, [tourSnapshot]);

  const showDetailOnMobile = selectedInvoiceId != null;

  const toolbarSummary = useMemo(() => {
    const s = state?.summary ?? { invoiced: 0, paid: 0, outstanding: 0 };
    const hasTotals = s.invoiced > 0 || s.paid > 0 || s.outstanding > 0;
    if (hasTotals || invoices.length === 0) return s;
    return {
      invoiced: invoices.reduce((sum, inv) => sum + Number(inv.invoice_amount || 0), 0),
      paid: invoices.reduce((sum, inv) => sum + Number(inv.paid_amount || 0), 0),
      outstanding: invoices.reduce((sum, inv) => sum + Number(inv.outstanding_amount || 0), 0),
    };
  }, [state?.summary, invoices]);

  if (!state?.workspaceOpen || !account) return null;

  return (
    <div
      className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden bg-background"
      data-help-tour="accounts.detail"
      data-testid="account-tour-workspace"
    >
      <AccountInvoiceToolbar
        dataHelpTour="accounts.invoice-toolbar"
        accountName={account.name}
        accountTags={account.account_tags}
        invoiced={toolbarSummary.invoiced}
        paid={toolbarSummary.paid}
        outstanding={toolbarSummary.outstanding}
        summaryLoading={false}
        search={invoiceSearch}
        onSearchChange={setInvoiceSearch}
        invoiceTypeFilter={invoiceTypeFilter}
        onInvoiceTypeFilterChange={setInvoiceTypeFilter}
        invoiceStatusFilter={invoiceStatusFilter}
        onInvoiceStatusFilterChange={setInvoiceStatusFilter}
        invoiceDateFrom={invoiceDateFrom}
        onInvoiceDateFromChange={setInvoiceDateFrom}
        invoiceDateTo={invoiceDateTo}
        onInvoiceDateToChange={setInvoiceDateTo}
        dueDateFrom={dueDateFrom}
        onDueDateFromChange={setDueDateFrom}
        dueDateTo={dueDateTo}
        onDueDateToChange={setDueDateTo}
        filtersExpanded={filtersExpanded}
        onFiltersExpandedChange={setFiltersExpanded}
        activeFilterCount={0}
        onClearFilters={() => {
          setInvoiceSearch('');
          setInvoiceTypeFilter('all');
          setInvoiceStatusFilter('all');
          setInvoiceDateFrom('');
          setInvoiceDateTo('');
          setDueDateFrom('');
          setDueDateTo('');
        }}
      />

      <div className="flex flex-1 min-h-0 overflow-hidden bg-background">
          <AccountInvoiceNavigatorPanel
            className={cn(
              showDetailOnMobile && 'max-lg:hidden',
              !isLgScreen && !showDetailOnMobile && 'flex-1 border-r-0 max-w-none',
            )}
            invoices={invoices}
            selectedInvoiceId={selectedInvoiceId}
            invoiceOrderNumberMap={invoiceOrderNumberMap}
            isLoading={false}
            invoiceCountLabel={`${invoices.length} invoice${invoices.length === 1 ? '' : 's'}`}
            invoicePage={1}
            invoicesTotal={invoices.length}
            invoicePageSize={50}
            onInvoicePageChange={() => {}}
            onSelectInvoice={selectInvoice}
            tourNavRowInvoiceId={ACCOUNT_TOUR_INVOICE_ID}
          />

        <div
          className={cn(
            'flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden',
            !showDetailOnMobile && 'max-lg:hidden',
          )}
        >
          {selectedInvoiceId == null ? (
            <div className="flex flex-1 items-center justify-center p-6">
              <p className="text-sm text-muted-foreground">Select an invoice to view details.</p>
            </div>
          ) : (
            <div className="flex-1 min-h-0 overflow-y-auto p-4 lg:p-6">
              {!isLgScreen ? (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="mb-3 -ml-2 lg:hidden"
                  onClick={() => selectInvoice(null)}
                >
                  ← Back to invoices
                </Button>
              ) : null}
              <AccountInvoiceDetailPanel
                invoiceId={selectedInvoiceId}
                invoice={selectedInvoice ?? undefined}
                linkedOrderNumber={invoiceOrderNumberMap.get(selectedInvoiceId) ?? null}
                tourEvents={state.events}
                tourPayments={state.payments}
                confirmButtonId="ac-confirm-invoice-btn"
                makePaymentButtonId="ac-make-payment-btn"
                confirmPaymentButtonId="ac-confirm-payment-btn"
                paymentOpen={tourPaymentOpen}
                onPaymentOpenChange={setTourPaymentOpen}
                onTourConfirmPayment={() => {}}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AccountTourWorkspace;