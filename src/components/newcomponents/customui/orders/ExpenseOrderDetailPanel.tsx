import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useFormatDateFromApi } from '@/hooks/useFormatDateFromApi';
import DiscussionThread from '@/components/newcomponents/customui/DiscussionThread';
import { ReferenceId } from '@/components/newcomponents/customui/ReferenceId';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import DatePickerField from '@/components/newcomponents/customui/DatePickerField';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  useGetExpenseOrderByIdQuery,
  useGetExpenseOrderItemsQuery,
  useGetExpenseOrderApproversQuery,
  useGetExpenseOrderEventsQuery,
  useUpdateExpenseOrderMutation,
  useMarkExpenseOrderCompleteMutation,
  useAddExpenseOrderApproverMutation,
  useRemoveExpenseOrderApproverMutation,
  useApproveExpenseOrderMutation,
  useUnapproveExpenseOrderMutation,
  useCreateInvoiceFromExpenseOrderMutation,
  useVoidExpenseOrderMutation,
} from '@/features/expenseOrders/expenseOrdersApi';
import { useGetAccountInvoiceByIdQuery } from '@/features/accountInvoices/accountInvoicesApi';
import { useGetAccountsQuery } from '@/features/accounts/accountsApi';
import { useGetFactoriesQuery } from '@/features/factories/factoriesApi';
import { useGetDepartmentsQuery } from '@/features/departments/departmentsApi';
import { useGetWorkspaceMembersQuery } from '@/features/workspaces/workspaceApi';
import { useAppSelector } from '@/app/hooks';
import type { ExpenseOrder } from '@/types/expenseOrder';
import type { ExpenseOrderApprover } from '@/types/expenseOrder';
import {
  Receipt,
  Loader2,
  History,
  CheckCircle2,
  Clock,
  Pencil,
  AlertTriangle,
} from 'lucide-react';
import { appToast } from '@/lib/appToast';
import { cn } from '@/lib/utils';
import { API_LIMITS } from '@/constants/apiLimits';
import AccountSelectorDialog from '@/components/newcomponents/customui/AccountSelectorDialog';
import { AccountSelectSummaryButton } from '@/components/newcomponents/customui/AccountSelectSummaryButton';
import EoApprovalsTopBar from './EoApprovalsTopBar';
import {
  ORDER_DETAIL_BODY_CLASS,
  ORDER_DETAIL_SCROLL_CLASS,
} from './orderListConstants';
import ManageEoApprovalsDialog from './ManageEoApprovalsDialog';
import EoWorkflowChecklist from './EoWorkflowChecklist';
import EoLinkedInvoiceCard from './EoLinkedInvoiceCard';
import EditExpenseOrderItemsDialog from './EditExpenseOrderItemsDialog';
import VoidExpenseOrderDialog from './VoidExpenseOrderDialog';
import EoEventLogRow from './EoEventLogRow';
import {
  deriveExpenseOrderStage,
  eoStageBadgeClassName,
  getEoChecklistProgress,
  isExpenseOrderCompleted,
  type EoScrollSection,
} from './expenseOrderMilestones';
import {
  HELP_GUIDE_EO_TOUR_ACTION_DONE_EVENT,
  HELP_GUIDE_EO_TOUR_ACTION_EVENT,
  type HelpGuideEoTourAction,
} from '@/features/helpGuides/helpGuideSession';
import { useExpenseTourSnapshotOptional } from '@/features/helpGuides/expenseTourSnapshot';
import { isExpenseTourSnapshotOrderId } from '@/features/helpGuides/expenseTourSnapshotModel';
import { isTourRecordPaymentActive } from '@/features/helpGuides/tourRecordPayment';
import { ORDER_DISCUSSION_SECTION_ID } from '@/constants/discussion';
import { isEoDetailsReady, isEoItemsReady } from './expenseOrderReadiness';
import {
  ALLOCATION_TYPES,
  type AllocationTypeValue,
} from '@/components/newcomponents/customui/orders/expenseOrderConstants';

interface ExpenseOrderDetailPanelProps {
  order: ExpenseOrder;
  onClose: () => void;
  skipOrderRefetch?: boolean;
  showCompleteOrders?: boolean;
}

interface EoDraft {
  account_id: number | null;
  expense_category: AllocationTypeValue;
  cost_center_id: number | null;
  expense_date: string;
  due_date: string;
  description: string;
}

function draftFromOrder(order: ExpenseOrder): EoDraft {
  return {
    account_id: order.account_id,
    expense_category: (order.expense_category as AllocationTypeValue) || 'other',
    cost_center_id: order.cost_center_id,
    expense_date: order.expense_date ?? '',
    due_date: order.due_date ?? '',
    description: order.description ?? '',
  };
}

const ExpenseOrderDetailPanel: React.FC<ExpenseOrderDetailPanelProps> = ({
  order: orderProp,
  skipOrderRefetch = false,
  showCompleteOrders = false,
}) => {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [manageApprovalsOpen, setManageApprovalsOpen] = useState(false);
  const [editItemsOpen, setEditItemsOpen] = useState(false);
  const [accountPickerOpen, setAccountPickerOpen] = useState(false);
  const [scrollHighlightTarget, setScrollHighlightTarget] = useState<EoScrollSection | null>(null);
  const [markCompleteDialogOpen, setMarkCompleteDialogOpen] = useState(false);
  const [tourPaymentOpen, setTourPaymentOpen] = useState(false);
  const [voidOpen, setVoidOpen] = useState(false);
  const [showAbsoluteEventTimes, setShowAbsoluteEventTimes] = useState(false);
  const hadApprovalsBeforeEditRef = useRef(false);

  const { workspace, user } = useAppSelector((s) => s.auth);
  const currentUserId = user?.id ?? null;
  const tourSnapshotOptional = useExpenseTourSnapshotOptional();
  const activeTourSnapshot =
    tourSnapshotOptional &&
    isTourRecordPaymentActive({
      snapshotActive: tourSnapshotOptional.state.active,
      orderId: orderProp.id,
      isSnapshotOrderId: isExpenseTourSnapshotOrderId,
    })
      ? tourSnapshotOptional
      : null;
  const isSnapshot = activeTourSnapshot != null;
  const tourRecordPaymentMode = isSnapshot;
  const tourSnapshot = activeTourSnapshot;

  const { data: orderFresh } = useGetExpenseOrderByIdQuery(orderProp.id, {
    skip: skipOrderRefetch || isSnapshot,
  });
  const order = activeTourSnapshot
    ? activeTourSnapshot.state.order
    : skipOrderRefetch
      ? orderProp
      : (orderFresh ?? orderProp);

  const { data: itemsFromApi = [], isLoading: itemsLoadingApi } =
    useGetExpenseOrderItemsQuery(order.id, { skip: isSnapshot });
  const items = activeTourSnapshot ? activeTourSnapshot.state.items : itemsFromApi;
  const itemsLoading = isSnapshot ? false : itemsLoadingApi;

  const { data: approversFromApi } = useGetExpenseOrderApproversQuery(order.id, { skip: isSnapshot });
  const approversData = activeTourSnapshot ? activeTourSnapshot.state.approversList : approversFromApi;

  const { data: eventsFromApi = [] } = useGetExpenseOrderEventsQuery(order.id, { skip: isSnapshot });
  const apiEvents = activeTourSnapshot ? activeTourSnapshot.state.events : eventsFromApi;
  const { data: accounts = [] } = useGetAccountsQuery({
    skip: 0,
    limit: API_LIMITS.ACCOUNTS_LIST_MAX,
  });
  const { data: factories = [] } = useGetFactoriesQuery({ skip: 0, limit: API_LIMITS.FLEXIBLE_1000 });
  const { data: departments = [] } = useGetDepartmentsQuery({ skip: 0, limit: API_LIMITS.FLEXIBLE_1000 });
  const { data: members = [] } = useGetWorkspaceMembersQuery(workspace?.id ?? 0, {
    skip: !workspace?.id,
  });
  const { data: linkedInvoiceQuery } = useGetAccountInvoiceByIdQuery(order.invoice_id!, {
    skip: isSnapshot || order.invoice_id == null || order.invoice_id < 0,
  });
  const linkedInvoice = activeTourSnapshot
    ? activeTourSnapshot.state.invoice ?? undefined
    : order.invoice_id != null && linkedInvoiceQuery?.id === order.invoice_id
      ? linkedInvoiceQuery
      : undefined;

  const [updateOrder, { isLoading: isUpdating }] = useUpdateExpenseOrderMutation();
  const [markComplete, { isLoading: isMarkingComplete }] = useMarkExpenseOrderCompleteMutation();
  const [addApprover] = useAddExpenseOrderApproverMutation();
  const [removeApprover] = useRemoveExpenseOrderApproverMutation();
  const [approveOrder] = useApproveExpenseOrderMutation();
  const [unapproveOrder] = useUnapproveExpenseOrderMutation();
  const [createInvoice, { isLoading: isCreatingInvoice }] = useCreateInvoiceFromExpenseOrderMutation();
  const [voidOrder, { isLoading: isVoiding }] = useVoidExpenseOrderMutation();

  const approvers: ExpenseOrderApprover[] = approversData?.approvers ?? [];
  const approvalSummary = useMemo(
    () => approversData?.summary ?? { approved_count: 0, required: 0, met: true },
    [approversData?.summary],
  );
  const requiredApprovals =
    order.required_approvals != null ? String(order.required_approvals) : '';

  const orderComplete = isExpenseOrderCompleted(order);

  const [draft, setDraft] = useState<EoDraft>(() => draftFromOrder(order));
  useEffect(() => {
    setDraft(draftFromOrder(order));
  }, [order.id, order.updated_at]); // eslint-disable-line react-hooks/exhaustive-deps

  const isDirty =
    draft.account_id !== order.account_id ||
    draft.expense_category !== order.expense_category ||
    draft.cost_center_id !== order.cost_center_id ||
    draft.expense_date !== (order.expense_date ?? '') ||
    draft.due_date !== (order.due_date ?? '') ||
    draft.description !== (order.description ?? '');

  const stageName = deriveExpenseOrderStage(order, approvalSummary);
  const detailsReadiness = isEoDetailsReady(order);
  const itemsReadiness = isEoItemsReady(items);

  const myApproval =
    currentUserId != null ? approvers.find((a) => a.user_id === currentUserId) : undefined;
  const checklistProgress = useMemo(
    () => getEoChecklistProgress(order, items.length, approvalSummary, linkedInvoice),
    [order, items.length, approvalSummary, linkedInvoice],
  );

  const eoTourHelpCtxRef = useRef({
    order,
    myApprovalApproved: myApproval?.approved ?? false,
    approvalMet: approvalSummary.met,
    orderComplete,
    checklistPhase: checklistProgress.phase,
    linkedInvoice,
    tourPaymentOpen,
  });
  eoTourHelpCtxRef.current = {
    order,
    myApprovalApproved: myApproval?.approved ?? false,
    approvalMet: approvalSummary.met,
    orderComplete,
    checklistPhase: checklistProgress.phase,
    linkedInvoice,
    tourPaymentOpen,
  };

  useEffect(() => {
    if (!order.is_tour_sample) return;

    const dispatchDone = (action: HelpGuideEoTourAction) => {
      window.dispatchEvent(new CustomEvent(HELP_GUIDE_EO_TOUR_ACTION_DONE_EVENT, { detail: action }));
    };

    const onEoTourAction = async (event: Event) => {
      const action = (event as CustomEvent<HelpGuideEoTourAction>).detail;
      const c = eoTourHelpCtxRef.current;
      try {
        if (action === 'approve') {
          if (c.myApprovalApproved) {
            dispatchDone(action);
            return;
          }
          if (isSnapshot && tourSnapshot && currentUserId != null) {
            tourSnapshot.approve(currentUserId, user?.name ?? user?.email ?? null);
            appToast.success('Approved');
            dispatchDone(action);
            return;
          }
          await approveOrder(c.order.id).unwrap();
          appToast.success('Approved');
          dispatchDone(action);
          return;
        }
        if (action === 'mark_complete') {
          if (c.orderComplete) {
            dispatchDone(action);
            return;
          }
          if (c.checklistPhase !== 'mark_complete') {
            appToast.error('Draft invoice must exist before marking complete');
            return;
          }
          if (isSnapshot && tourSnapshot && currentUserId != null) {
            tourSnapshot.markComplete(currentUserId);
            appToast.success('Expense order marked complete — invoice finalized');
            dispatchDone(action);
            return;
          }
          await markComplete(c.order.id).unwrap();
          appToast.success('Expense order marked complete — invoice finalized');
          dispatchDone(action);
          return;
        }
        if (action === 'open_payment') {
          if (c.tourPaymentOpen) {
            dispatchDone(action);
            return;
          }
          const inv = c.linkedInvoice;
          if (inv?.invoice_status !== 'confirmed') {
            appToast.error('Finalize the invoice before recording payment');
            return;
          }
          if (inv.payment_status === 'paid') {
            dispatchDone(action);
            return;
          }
          setTourPaymentOpen(true);
          requestAnimationFrame(() => dispatchDone(action));
          return;
        }
        if (action === 'confirm_payment') {
          const inv = c.linkedInvoice;
          if (inv?.payment_status === 'paid') {
            dispatchDone(action);
            return;
          }
          if (inv?.invoice_status !== 'confirmed' || !inv.allow_payments) {
            appToast.error('Invoice is not ready for payment');
            return;
          }
          const outstandingCents = Math.round(Number(inv.outstanding_amount) * 100);
          if (!Number.isFinite(outstandingCents) || outstandingCents <= 0) {
            appToast.error('No outstanding balance to pay');
            return;
          }
          if (!tourRecordPaymentMode || !tourSnapshot) {
            appToast.error('Practice payment is only available during the guided tour');
            return;
          }
          tourSnapshot.confirmPayment();
          appToast.success('Payment recorded successfully');
          setTourPaymentOpen(false);
          dispatchDone(action);
        }
      } catch (err: unknown) {
        const e = err as { data?: { detail?: string } };
        appToast.error(e?.data?.detail || 'Tour action failed');
      }
    };

    window.addEventListener(HELP_GUIDE_EO_TOUR_ACTION_EVENT, onEoTourAction);
    return () => window.removeEventListener(HELP_GUIDE_EO_TOUR_ACTION_EVENT, onEoTourAction);
  }, [
    order.is_tour_sample,
    order.id,
    approveOrder,
    markComplete,
    tourRecordPaymentMode,
    tourSnapshot,
    isSnapshot,
    currentUserId,
    user?.name,
    user?.email,
  ]);
  const assignedUserIds = new Set(approvers.map((a) => a.user_id));
  const assignableMembers = members.filter(
    (m) => m.status === 'active' && !assignedUserIds.has(m.user_id)
  );

  const accountName = order.account_id
    ? accounts.find((a) => a.id === order.account_id)?.name ?? `#${order.account_id}`
    : null;

  const allocationSummary = (() => {
    if (order.expense_category === 'factory') {
      const name = factories.find((f) => f.id === order.cost_center_id)?.name;
      return `Factory${name ? `: ${name}` : ''}`;
    }
    if (order.expense_category === 'department') {
      const name = departments.find((d) => d.id === order.cost_center_id)?.name;
      return `Department${name ? `: ${name}` : ''}`;
    }
    return 'Other';
  })();

  const formatCurrency = (v: number | null | undefined) =>
    v != null
      ? new Intl.NumberFormat('en-US', {
          style: 'currency',
          currency: 'USD',
          minimumFractionDigits: 2,
        }).format(v)
      : '—';

  const formatDate = useFormatDateFromApi();

  const qtyWithUnit = (qty: number, unit: string | null) => (unit ? `${qty} ${unit}` : String(qty));

  const scrollToSection = (section: EoScrollSection) => {
    const id =
      section === 'details'
        ? 'eo-section-details'
        : section === 'items'
          ? 'eo-section-items'
          : section === 'invoice'
            ? 'eo-section-invoice'
            : 'eo-section-approvals';
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    setScrollHighlightTarget(section);
  };

  const dismissScrollHighlight = () => setScrollHighlightTarget(null);

  const saveDraftIfDirty = async () => {
    if (isSnapshot) return;
    if (!isDirty) return;
    await updateOrder({
      id: order.id,
      data: {
        account_id: draft.account_id,
        expense_category: draft.expense_category,
        cost_center_id: draft.expense_category === 'other' ? null : draft.cost_center_id,
        expense_date: draft.expense_date || null,
        due_date: draft.due_date || null,
        description: draft.description.trim() || null,
      },
    }).unwrap();
  };

  const requestMarkComplete = () => {
    if (order.is_tour_sample) {
      void handleMarkComplete();
      return;
    }
    setMarkCompleteDialogOpen(true);
  };

  const handleMarkComplete = async () => {
    setMarkCompleteDialogOpen(false);
    try {
      if (isSnapshot && tourSnapshot && currentUserId != null) {
        tourSnapshot.markComplete(currentUserId);
        window.dispatchEvent(
          new CustomEvent(HELP_GUIDE_EO_TOUR_ACTION_DONE_EVENT, { detail: 'mark_complete' }),
        );
        appToast.success('Expense order completed — invoice finalized.');
        return;
      }
      await markComplete(order.id).unwrap();
      if (order.is_tour_sample) {
        window.dispatchEvent(
          new CustomEvent(HELP_GUIDE_EO_TOUR_ACTION_DONE_EVENT, { detail: 'mark_complete' }),
        );
      }
      const hint = showCompleteOrders || order.is_tour_sample
        ? ''
        : ' Hidden from open orders list — enable Complete in the sidebar to see it there.';
      appToast.success(`Expense order completed — invoice finalized.${hint}`);
    } catch (err: unknown) {
      const e = err as { data?: { detail?: string } };
      appToast.error(e?.data?.detail || 'Failed to mark complete');
    }
  };

  const handleSave = async () => {
    if (draft.expense_category !== 'other' && draft.cost_center_id == null) {
      appToast.error(`Select a ${draft.expense_category} for this expense order`);
      return;
    }
    if (!draft.description.trim()) {
      appToast.error('Description is required');
      return;
    }
    const hadApprovals = approvalSummary.approved_count > 0;
    try {
      await saveDraftIfDirty();
      if (hadApprovals) {
        appToast.success('Changes saved — recorded approvals were reset');
      } else {
        appToast.success('Changes saved');
      }
    } catch (err: unknown) {
      const e = err as { data?: { detail?: string } };
      appToast.error(e?.data?.detail || 'Failed to save');
    }
  };

  const handleDiscard = () => setDraft(draftFromOrder(order));

  const handleAddApprover = async (userId: number) => {
    try {
      await addApprover({ eoId: order.id, user_id: userId }).unwrap();
    } catch (err: unknown) {
      const e = err as { data?: { detail?: string } };
      appToast.error(e?.data?.detail || 'Failed to add approver');
    }
  };

  const handleRemoveApprover = async (userId: number) => {
    try {
      await removeApprover({ eoId: order.id, userId }).unwrap();
    } catch (err: unknown) {
      const e = err as { data?: { detail?: string } };
      appToast.error(e?.data?.detail || 'Failed to remove approver');
    }
  };

  const handleRequiredApprovalsChange = async (value: string) => {
    const trimmed = value.trim();
    const parsed = trimmed === '' ? null : Number(trimmed);
    if (parsed != null && (Number.isNaN(parsed) || parsed < 0)) return;
    try {
      await updateOrder({
        id: order.id,
        data: { required_approvals: parsed },
      }).unwrap();
    } catch (err: unknown) {
      const e = err as { data?: { detail?: string } };
      appToast.error(e?.data?.detail || 'Failed to update required approvals');
    }
  };

  const handleToggleMyApproval = async () => {
    if (currentUserId == null || !myApproval) return;
    try {
      if (isSnapshot && tourSnapshot) {
        if (!myApproval.approved) {
          tourSnapshot.approve(currentUserId, user?.name ?? user?.email ?? null);
          window.dispatchEvent(
            new CustomEvent(HELP_GUIDE_EO_TOUR_ACTION_DONE_EVENT, { detail: 'approve' }),
          );
        }
        return;
      }
      if (myApproval.approved) {
        await unapproveOrder(order.id).unwrap();
      } else {
        await approveOrder(order.id).unwrap();
        if (order.is_tour_sample) {
          window.dispatchEvent(
            new CustomEvent(HELP_GUIDE_EO_TOUR_ACTION_DONE_EVENT, { detail: 'approve' }),
          );
        }
      }
    } catch (err: unknown) {
      const e = err as { data?: { detail?: string } };
      appToast.error(e?.data?.detail || 'Failed to update approval');
    }
  };

  const handleCreateInvoice = async () => {
    if (isSnapshot) return;
    try {
      await createInvoice(order.id).unwrap();
      appToast.success('Draft invoice created');
    } catch (err: unknown) {
      const e = err as { data?: { detail?: string } };
      appToast.error(e?.data?.detail || 'Failed to create invoice');
    }
  };

  const handleVoidExpenseOrder = async (voidNote: string) => {
    try {
      await voidOrder({ id: order.id, void_note: voidNote }).unwrap();
      appToast.success(`Expense order ${order.expense_number} voided`);
      setVoidOpen(false);
    } catch (err: unknown) {
      const e = err as { data?: { detail?: string } };
      appToast.error(e?.data?.detail || 'Failed to void expense order');
    }
  };

  return (
    <div data-help-tour="expense.detail" className="flex flex-col h-full min-h-0 overflow-hidden">
      <div ref={scrollContainerRef} className={ORDER_DETAIL_SCROLL_CLASS}>
          <EoApprovalsTopBar
            orderId={order.id}
            approvers={approvers}
            approvalSummary={approvalSummary}
            currentUserId={currentUserId}
            myApproval={myApproval}
            highlighted={scrollHighlightTarget === 'approvals'}
            onHighlightDismiss={dismissScrollHighlight}
            onManage={() => setManageApprovalsOpen(true)}
            onToggleMyApproval={handleToggleMyApproval}
            isVoided={order.voided}
            onVoidOrder={orderComplete ? undefined : () => setVoidOpen(true)}
            withdrawBlocked={orderComplete}
          />

          <div className={ORDER_DETAIL_BODY_CLASS}>
          {order.voided && (
            <div className="rounded-lg border border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-950/40 px-4 py-3 space-y-1">
              <div className="flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 shrink-0 text-red-600 dark:text-red-400" />
                <p className="text-sm font-semibold text-red-700 dark:text-red-300">
                  This expense order has been voided
                </p>
              </div>
              {order.void_note && (
                <p className="text-xs text-red-600 dark:text-red-400 pl-6">
                  Reason: {order.void_note}
                </p>
              )}
            </div>
          )}

          <div className={cn('space-y-4', order.voided && 'opacity-40 pointer-events-none select-none')}>

          <div className="grid grid-cols-1 lg:grid-cols-[1fr_min(280px,32%)] gap-4 items-start">
            <Card
              id="eo-section-details"
              className={cn(
                'scroll-mt-6',
                scrollHighlightTarget === 'details' && 'po-scroll-target-highlight'
              )}
              onMouseEnter={() => {
                if (scrollHighlightTarget === 'details') dismissScrollHighlight();
              }}
            >
              <CardHeader className="pb-3">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0">
                    <CardTitle className="text-base flex items-center gap-2">
                      <Receipt className="h-4 w-4 text-muted-foreground" />
                      Order details
                    </CardTitle>
                    <p className="text-sm text-muted-foreground mt-1 break-words">
                      {allocationSummary} ·{' '}
                      <ReferenceId tone="inherit" weight="medium">
                        {order.expense_number}
                      </ReferenceId>
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0 self-start">
                    <Badge
                      variant="secondary"
                      className={cn('text-xs', eoStageBadgeClassName(stageName))}
                    >
                      {stageName}
                    </Badge>
                  </div>
                </div>
                {!orderComplete && !detailsReadiness.ok && (
                  <p className="mt-2 text-xs text-amber-600 dark:text-amber-400">{detailsReadiness.reason}</p>
                )}
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-2">
                    <Label className="text-xs text-muted-foreground uppercase tracking-wide">Account</Label>
                    <AccountSelectSummaryButton
                      onClick={() => {
                        if (!orderComplete) setAccountPickerOpen(true);
                      }}
                      ariaLabel="Select account"
                      selectedLine={accountName}
                      staleNumericId={draft.account_id != null ? String(draft.account_id) : null}
                      compactLabel
                      className={orderComplete ? 'pointer-events-none opacity-60' : undefined}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-xs text-muted-foreground uppercase tracking-wide">Attribute to</Label>
                    <Select
                      value={draft.expense_category}
                      onValueChange={(v) =>
                        setDraft((d) => ({ ...d, expense_category: v as AllocationTypeValue, cost_center_id: null }))
                      }
                      disabled={orderComplete}
                    >
                      <SelectTrigger className="bg-background">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {ALLOCATION_TYPES.map((c) => (
                          <SelectItem key={c.value} value={c.value}>
                            {c.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {draft.expense_category !== 'other' && (
                  <div className="space-y-2">
                    <Label className="text-xs text-muted-foreground uppercase tracking-wide">
                      {draft.expense_category === 'factory' ? 'Factory' : 'Department'}
                    </Label>
                    <Select
                      value={draft.cost_center_id != null ? String(draft.cost_center_id) : 'none'}
                      onValueChange={(v) =>
                        setDraft((d) => ({ ...d, cost_center_id: v === 'none' ? null : Number(v) }))
                      }
                      disabled={orderComplete}
                    >
                      <SelectTrigger className="bg-background">
                        <SelectValue placeholder="Select…" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">—</SelectItem>
                        {(draft.expense_category === 'factory' ? factories : departments).map((o) => (
                          <SelectItem key={o.id} value={String(o.id)}>
                            {o.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="space-y-2">
                    <Label className="text-xs text-muted-foreground uppercase tracking-wide">Created</Label>
                    <div className="flex items-center gap-2 h-9 px-3 rounded-md border border-dashed border-border bg-muted/30 text-sm">
                      {formatDate(order.created_at)}
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-xs text-muted-foreground uppercase tracking-wide">
                      {orderComplete ? 'Completed' : 'Expense date'}
                    </Label>
                    {orderComplete ? (
                      <div className="flex items-center gap-2 h-9 px-3 rounded-md border border-dashed border-border bg-muted/30 text-sm">
                        {formatDate(order.completed_at)}
                      </div>
                    ) : (
                      <DatePickerField
                        value={draft.expense_date}
                        onChange={(expense_date) => setDraft((d) => ({ ...d, expense_date }))}
                        disabled={orderComplete}
                        triggerClassName="h-10 w-full px-3 text-sm"
                        aria-label="Expense date"
                      />
                    )}
                  </div>
                  <div className="space-y-2">
                    <Label className="text-xs text-muted-foreground uppercase tracking-wide">Due date</Label>
                    <DatePickerField
                      value={draft.due_date}
                      onChange={(due_date) => setDraft((d) => ({ ...d, due_date }))}
                      disabled={orderComplete}
                      placeholder="Optional"
                      recurrenceStartDate={draft.expense_date}
                      triggerClassName="h-10 w-full px-3 text-sm"
                      aria-label="Due date"
                    />
                  </div>
                </div>

                <div className="space-y-3 pt-2 border-t border-border">
                  <div className="space-y-1.5">
                    <label htmlFor="eo-description" className="text-xs font-medium text-muted-foreground">
                      Description *
                    </label>
                    <Input
                      id="eo-description"
                      value={draft.description}
                      onChange={(e) => setDraft((d) => ({ ...d, description: e.target.value }))}
                      placeholder="e.g. PC fix"
                      className="bg-background"
                      disabled={orderComplete}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            <EoWorkflowChecklist
              className="max-lg:h-auto max-lg:w-full scroll-mt-6"
              order={order}
              itemCount={items.length}
              approvalSummary={approvalSummary}
              linkedInvoice={linkedInvoice}
              onScrollToSection={scrollToSection}
              onMarkComplete={requestMarkComplete}
              isMarkingComplete={isMarkingComplete}
              markCompleteButtonId={order.is_tour_sample ? 'eo-mark-complete-btn' : undefined}
            />
          </div>

          <Card
            id="eo-section-items"
            className={cn(
              'scroll-mt-6',
              scrollHighlightTarget === 'items' && 'po-scroll-target-highlight'
            )}
            onMouseEnter={() => {
              if (scrollHighlightTarget === 'items') dismissScrollHighlight();
            }}
          >
            <CardHeader className="pb-3">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0">
                  <CardTitle className="text-base flex items-center gap-2">
                    <Receipt className="h-4 w-4 text-muted-foreground" />
                    Expenses ({items.length})
                  </CardTitle>
                  {items.length > 0 && (
                    <p className="text-xs text-muted-foreground mt-1">
                      Total {formatCurrency(order.total_amount)}
                    </p>
                  )}
                </div>
                <div className="flex items-center gap-2 shrink-0 self-start">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="h-8"
                    onClick={() => {
                      hadApprovalsBeforeEditRef.current = approvalSummary.approved_count > 0;
                      setEditItemsOpen(true);
                    }}
                    disabled={orderComplete}
                  >
                    <Pencil className="h-3.5 w-3.5 mr-1" />
                    Edit expenses
                  </Button>
                </div>
              </div>
              {!orderComplete && !itemsReadiness.ok && (
                <p className="mt-2 text-xs text-amber-600 dark:text-amber-400">{itemsReadiness.reason}</p>
              )}
            </CardHeader>
            <CardContent className="p-0">
              {itemsLoading ? (
                <p className="text-sm text-muted-foreground py-8 px-4 lg:px-6">Loading expenses…</p>
              ) : items.length === 0 ? (
                <div className="px-4 py-8 text-center lg:px-6">
                  <p className="text-sm text-muted-foreground">No expense lines</p>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    className="mt-3"
                    onClick={() => {
                      hadApprovalsBeforeEditRef.current = approvalSummary.approved_count > 0;
                      setEditItemsOpen(true);
                    }}
                    disabled={orderComplete}
                  >
                    Add expenses
                  </Button>
                </div>
              ) : (
                <>
                  <div className="divide-y divide-border lg:hidden">
                    {items.map((it) => (
                      <div key={it.id} className="px-4 py-3 space-y-1.5">
                        <div className="flex items-start justify-between gap-3">
                          <p className="min-w-0 text-sm font-medium text-card-foreground">
                            <span className="text-muted-foreground font-normal mr-1.5">#{it.line_number}</span>
                            {it.description ?? '—'}
                          </p>
                          <p className="shrink-0 text-sm font-medium tabular-nums">
                            {formatCurrency(it.line_subtotal)}
                          </p>
                        </div>
                        <p className="text-xs text-muted-foreground">
                          {qtyWithUnit(it.quantity, it.unit)} · {formatCurrency(it.unit_price)} each
                        </p>
                      </div>
                    ))}
                  </div>
                  <div className="hidden lg:block overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow className="bg-muted/50">
                          <TableHead className="py-2 w-10">#</TableHead>
                          <TableHead className="py-2">Description</TableHead>
                          <TableHead className="py-2">Qty</TableHead>
                          <TableHead className="py-2">Unit price</TableHead>
                          <TableHead className="py-2">Line total</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {items.map((it) => (
                          <TableRow key={it.id} className="border-b border-border">
                            <TableCell className="py-2 text-muted-foreground">{it.line_number}</TableCell>
                            <TableCell className="py-2 font-medium text-sm">{it.description ?? '—'}</TableCell>
                            <TableCell className="py-2">{qtyWithUnit(it.quantity, it.unit)}</TableCell>
                            <TableCell className="py-2">{formatCurrency(it.unit_price)}</TableCell>
                            <TableCell className="py-2">{formatCurrency(it.line_subtotal)}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                </>
              )}
            </CardContent>
          </Card>

          <EoLinkedInvoiceCard
            order={order}
            invoice={linkedInvoice}
            events={apiEvents}
            accountName={accountName}
            approvalSummary={approvalSummary}
            isCreatingInvoice={isCreatingInvoice}
            onCreateInvoice={handleCreateInvoice}
            highlighted={scrollHighlightTarget === 'invoice'}
            onHighlightDismiss={dismissScrollHighlight}
            invoiceFetchEnabled={!isSnapshot}
            disableAccountNavigation={isSnapshot}
            makePaymentButtonId={order.is_tour_sample ? 'eo-make-payment-btn' : undefined}
            confirmPaymentButtonId={order.is_tour_sample ? 'eo-confirm-payment-btn' : undefined}
            paymentOpen={order.is_tour_sample ? tourPaymentOpen : undefined}
            onPaymentOpenChange={order.is_tour_sample ? setTourPaymentOpen : undefined}
            tourRecordPaymentMode={tourRecordPaymentMode}
            onTourPaymentConfirm={
              isSnapshot && tourSnapshot ? () => tourSnapshot.confirmPayment() : undefined
            }
            onPaymentRecorded={
              order.is_tour_sample
                ? () => {
                    setTourPaymentOpen(false);
                    window.dispatchEvent(
                      new CustomEvent(HELP_GUIDE_EO_TOUR_ACTION_DONE_EVENT, { detail: 'confirm_payment' }),
                    );
                  }
                : undefined
            }
          />

          <div id={ORDER_DISCUSSION_SECTION_ID}>
            <DiscussionThread
              entityType="expense_order"
              entityId={order.id}
              snapshotDiscussions={activeTourSnapshot ? activeTourSnapshot.state.discussions : undefined}
              readOnly={isSnapshot}
            />
          </div>

          <Card className="flex flex-col max-h-[min(32rem,50vh)] overflow-hidden">
            <CardHeader className="p-4 pb-3 shrink-0">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
                <div className="flex items-center gap-3 flex-wrap min-w-0">
                  <CardTitle className="text-base flex items-center gap-2">
                    <History className="h-4 w-4 text-muted-foreground" />
                    Event Log
                    <Badge variant="outline" className="ml-1 font-normal">
                      {apiEvents.length}
                    </Badge>
                  </CardTitle>
                </div>
                <p className="text-xs text-muted-foreground shrink-0">
                  Created {formatDate(order.created_at)} · Updated{' '}
                  {formatDate(order.updated_at ?? order.created_at)}
                </p>
              </div>
            </CardHeader>
            <CardContent className="flex-1 min-h-0 overflow-y-auto pt-0">
              {apiEvents.length === 0 ? (
                <div className="rounded-lg border border-dashed border-border bg-muted/20 px-4 py-8 text-center">
                  <History className="h-6 w-6 text-muted-foreground/50 mx-auto mb-1" />
                  <p className="text-sm font-medium text-muted-foreground">No activity yet</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {apiEvents.map((event, idx) => (
                    <EoEventLogRow
                      key={event.id}
                      event={{
                        id: event.id,
                        event_type: event.event_type,
                        description: event.description,
                        created_at: event.created_at,
                        performer_name: event.performer_name,
                        metadata: event.metadata,
                      }}
                      isLast={idx === apiEvents.length - 1}
                      showAbsoluteTimes={showAbsoluteEventTimes}
                      onToggleTimestampDisplay={() => setShowAbsoluteEventTimes((v) => !v)}
                    />
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
          </div>
          </div>
      </div>

      {isDirty && !orderComplete && (
        <div className="shrink-0 border-t border-border bg-card px-4 py-3 flex flex-wrap items-center justify-end gap-2 sm:gap-3 lg:px-6">
          <span className="mr-auto text-sm text-muted-foreground flex items-center gap-1.5 w-full sm:w-auto">
            <Clock className="h-4 w-4" />
            Unsaved changes
          </span>
          <Button variant="outline" size="sm" onClick={handleDiscard} disabled={isUpdating}>
            Discard
          </Button>
          <Button
            size="sm"
            onClick={handleSave}
            disabled={isUpdating}
            className="bg-brand-primary hover:bg-brand-primary-hover"
          >
            {isUpdating ? (
              <Loader2 className="h-4 w-4 mr-1 animate-spin" />
            ) : (
              <CheckCircle2 className="h-4 w-4 mr-1" />
            )}
            Save Changes
          </Button>
        </div>
      )}

      <ManageEoApprovalsDialog
        open={manageApprovalsOpen}
        onOpenChange={setManageApprovalsOpen}
        approvers={approvers}
        assignableMembers={assignableMembers}
        requiredApprovals={requiredApprovals}
        onRequiredApprovalsChange={(v) => void handleRequiredApprovalsChange(v)}
        onAddApprover={handleAddApprover}
        onRemoveApprover={(userId) => void handleRemoveApprover(userId)}
      />

      <EditExpenseOrderItemsDialog
        open={editItemsOpen}
        onOpenChange={setEditItemsOpen}
        eoId={order.id}
        items={items}
        onSaved={() => {
          if (hadApprovalsBeforeEditRef.current) {
            appToast.neutral('Expenses updated — recorded approvals were reset', { icon: '⚠️' });
          }
        }}
      />

      <VoidExpenseOrderDialog
        open={voidOpen}
        onOpenChange={setVoidOpen}
        onVoid={handleVoidExpenseOrder}
        isVoiding={isVoiding}
        eoNumber={order.expense_number}
        hasDraftInvoice={linkedInvoice?.invoice_status === 'draft'}
      />

      <AccountSelectorDialog
        open={accountPickerOpen}
        onOpenChange={setAccountPickerOpen}
        title="Select account"
        description="Optional header account for this expense order."
        selectedAccountId={draft.account_id ?? undefined}
        allowClear
        onSelect={(account) =>
          setDraft((d) => ({ ...d, account_id: account?.id ?? null }))
        }
      />

      <Dialog open={markCompleteDialogOpen} onOpenChange={setMarkCompleteDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Complete this expense order?</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">
            This will confirm the linked invoice and complete the order, setting the invoice to
            finalized status. This cannot be undone.
          </p>
          <DialogFooter className="gap-2 sm:gap-0">
            <Button
              type="button"
              variant="outline"
              onClick={() => setMarkCompleteDialogOpen(false)}
              disabled={isMarkingComplete}
            >
              Cancel
            </Button>
            <Button
              type="button"
              onClick={handleMarkComplete}
              disabled={isMarkingComplete}
              className="bg-brand-primary hover:bg-brand-primary-hover"
            >
              {isMarkingComplete && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Confirm & Complete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ExpenseOrderDetailPanel;
