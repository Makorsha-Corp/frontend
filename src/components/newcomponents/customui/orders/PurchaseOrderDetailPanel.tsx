import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useFormatDateFromApi } from '@/hooks/useFormatDateFromApi';
import { appToast } from '@/lib/appToast';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import DatePickerField from '@/components/newcomponents/customui/DatePickerField';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  AlertTriangle,
  Building2,
  Package,
  Truck,
  FileText,
  CheckCircle2,
  CircleDashed,
  History,
  ArrowLeftRight,
  Clock,
  Loader2,
  Check,
  Pencil,
} from 'lucide-react';
import { SectionConfirmActions } from './PoSectionConfirmButton';
import { scrollToHighlightTarget } from '@/utils/poScrollHighlight';
import { isApprovalsBarScrollHighlight } from '@/lib/scrollTargetHighlight';
import PoLinkedInvoiceCard from './PoLinkedInvoiceCard';
import PoInvoiceWorkflowChecklist from './PoInvoiceWorkflowChecklist';
import PoApprovalsTopBar from './PoApprovalsTopBar';
import {
  ORDER_DETAIL_BODY_CLASS_LOOSE,
  ORDER_DETAIL_SCROLL_CLASS,
} from './orderListConstants';
import ManagePoApprovalsDialog from './ManagePoApprovalsDialog';
import PoEditOrderItemsButton from './PoEditOrderItemsButton';
import EditPurchaseOrderItemsDialog from './EditPurchaseOrderItemsDialog';
import PoEventLogRow from './PoEventLogRow';
import BlockedActionButton from '@/components/newcomponents/customui/BlockedActionButton';
import OrderCollaborationSection from './OrderCollaborationSection';
import {
  canConfirmPurchaseOrderSection,
  canConfirmPoInvoice,
  canMarkPurchaseOrderComplete,
  isPurchaseOrderMarkedComplete,
  canRecordPoReceiving,
  getPurchaseOrderConfirmationsStatus,
  getPurchaseOrderApprovalSectionsStatus,
  isPoFinanciallyLocked,
  purchaseOrderItemNeedsUnitPrice,
  type PoLinkedInvoiceStatus,
  type PoSectionConfirmKey,
} from './purchaseOrderMilestones';
import {
  isPoPlanningDateLocked,
  isPoStructuralDetailsLocked,
} from './orderDateEditPolicy';
import AccountInvoiceDialog from '@/components/newcomponents/customui/accounts/AccountInvoiceDialog';
import {
  InvoiceConfirmDialog,
  InvoiceVoidDialog,
} from '@/components/newcomponents/customui/accounts/InvoiceLifecycleDialogs';
import VoidPurchaseOrderDialog from './VoidPurchaseOrderDialog';
import PoReceivingDialog from './PoReceivingDialog';
import { PoItemLastOrderCell, PoItemLowestCell } from './PoItemPriceInsightLines';
import PoOrderInsightDialog from './PoOrderInsightDialog';
import PoItemPurchaseHistoryDialog from './PoItemPurchaseHistoryDialog';
import AccountViewDialog from '@/components/newcomponents/customui/accounts/AccountViewDialog';
import type { AccountViewHighlightContext } from '@/components/newcomponents/customui/accounts/accountViewContext';
import type { AccountInsightSelectContext, ItemPriceHistorySelectContext } from './PoItemPriceInsightLines';
import {
  useGetAccountInvoiceByIdQuery,
  useConfirmAccountInvoiceMutation,
  useVoidAccountInvoiceMutation,
} from '@/features/accountInvoices/accountInvoicesApi';
import AccountSelectorDialog from '@/components/newcomponents/customui/AccountSelectorDialog';
import { AccountSelectSummaryButton } from '@/components/newcomponents/customui/AccountSelectSummaryButton';
import MachineSelectorDialog from '@/components/newcomponents/customui/MachineSelectorDialog';
import { MachineSelectSummaryButton } from '@/components/newcomponents/customui/MachineSelectSummaryButton';
import type { PurchaseOrder, UpdatePurchaseOrder } from '@/types/purchaseOrder';
import type { ItemPriceInsightRow, PoItemLowestPriceMode } from '@/types/purchaseOrderItemInsights';
import {
  lowestPriceModeLabel,
  nextLowestPriceMode,
} from '@/types/purchaseOrderItemInsights';
import {
  useUpdatePurchaseOrderMutation,
  useSetPurchaseOrderSectionConfirmMutation,
  useGetPurchaseOrderByIdQuery,
  useGetPurchaseOrderItemsQuery,
  useGetPoItemPriceInsightsQuery,
  useGetPurchaseOrderApproversQuery,
  useAddPurchaseOrderApproverMutation,
  useRemovePurchaseOrderApproverMutation,
  useApprovePurchaseOrderMutation,
  useUnapprovePurchaseOrderMutation,
  useGetPurchaseOrderEventsQuery,
  useMarkPurchaseOrderCompleteMutation,
  useVoidPurchaseOrderMutation,
} from '@/features/purchaseOrders/purchaseOrdersApi';
import { useGetAccountsQuery } from '@/features/accounts/accountsApi';
import { useGetFactoriesQuery } from '@/features/factories/factoriesApi';
import { useGetMachinesQuery } from '@/features/machines/machinesApi';
import { useGetProjectsQuery } from '@/features/projects/projectsApi';
import { useGetWorkspaceMembersQuery } from '@/features/workspaces/workspaceApi';
import { useAppSelector } from '@/app/hooks';
import { API_LIMITS } from '@/constants/apiLimits';
import {
  HELP_GUIDE_DRIVER_HIGHLIGHT_TARGET_EVENT,
  HELP_GUIDE_PO_TOUR_ACTION_DONE_EVENT,
  HELP_GUIDE_PO_TOUR_ACTION_EVENT,
  HELP_GUIDE_PO_TOUR_CLOSE_RECEIVING_EVENT,
  HELP_GUIDE_PO_TOUR_OPEN_RECEIVING_EVENT,
  type HelpGuidePoDetailHighlightTarget,
  type HelpGuidePoTourAction,
} from '@/features/helpGuides/helpGuideSession';
import { usePurchaseTourSnapshotOptional } from '@/features/helpGuides/purchaseTourSnapshot';
import { isPurchaseTourSnapshotOrderId } from '@/features/helpGuides/purchaseTourSnapshotModel';
import { findVisibleHelpTourElement } from '@/features/helpGuides/helpTourVisibleElement';

function emitPoTourActionDoneForSample(
  isTourSample: boolean | undefined,
  action: HelpGuidePoTourAction,
): void {
  if (!isTourSample) return;
  window.dispatchEvent(new CustomEvent(HELP_GUIDE_PO_TOUR_ACTION_DONE_EVENT, { detail: action }));
}

const AVATAR_COLORS = [
  'bg-brand-primary',
  'bg-green-600',
  'bg-amber-600',
  'bg-sky-600',
  'bg-rose-600',
  'bg-violet-600',
  'bg-teal-600',
];

const initialsOf = (name: string | null | undefined): string => {
  if (!name) return '?';
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
};

const avatarColor = (userId: number): string => AVATAR_COLORS[userId % AVATAR_COLORS.length];

interface PurchaseOrderDetailPanelProps {
  order: PurchaseOrder;
  onClose: () => void;
  onUpdated?: () => void;
  /** When true, use the list row only (hub navigator already loaded this order). */
  skipOrderRefetch?: boolean;
  /** When false, completed orders are hidden from the sidebar list. */
  showCompleteOrders?: boolean;
}

/** Editable draft of the fields wired in this pass. */
interface PoDraft {
  account_id: number | null;
  destination_type: string;
  destination_id: number | null;
  order_date: string; // YYYY-MM-DD or ''
  expected_delivery_date: string; // YYYY-MM-DD or ''
  description: string;
  required_approvals: string; // '' = auto (all assigned)
}

const confirmedSectionCardClass = 'border-muted-foreground/15 bg-muted/20';
const confirmedSectionContentClass = 'opacity-[0.88] saturate-[0.92]';

/** Detail tables inside section Cards — body rows match scroll canvas (`bg-background`) */
const detailTableBodyRowClass =
  'bg-background hover:bg-muted/40 dark:hover:bg-muted/30';

const detailNestedTableShellClass = 'border border-border rounded-lg overflow-hidden';

const CONFIRM_EVENT_TYPES = new Set([
  'supplier_confirmed',
  'supplier_unconfirmed',
  'details_confirmed',
  'details_unconfirmed',
  'notes_confirmed',
  'notes_unconfirmed',
  'items_confirmed',
  'items_unconfirmed',
  'invoice_confirmed',
  'invoice_unconfirmed',
]);

const SECTION_CONFIRM_LABELS: Record<
  'supplier' | 'details' | 'items' | 'invoice',
  string
> = {
  supplier: 'Supplier',
  details: 'Order details',
  items: 'Order items',
  invoice: 'Draft invoice',
};

const draftFromOrder = (o: PurchaseOrder): PoDraft => ({
  account_id: o.account_id ?? null,
  destination_type: o.destination_type ?? 'storage',
  destination_id: o.destination_id ?? null,
  order_date: o.order_date ?? '',
  expected_delivery_date: o.expected_delivery_date ?? '',
  description: o.description ?? '',
  required_approvals: o.required_approvals != null ? String(o.required_approvals) : '',
});

const PurchaseOrderDetailPanel: React.FC<PurchaseOrderDetailPanelProps> = ({
  order: orderFromList,
  onUpdated,
  skipOrderRefetch = false,
  showCompleteOrders = false,
}) => {
  const tourSnapshotOptional = usePurchaseTourSnapshotOptional();
  const activeTourSnapshot =
    tourSnapshotOptional?.state.active === true && isPurchaseTourSnapshotOrderId(orderFromList.id)
      ? tourSnapshotOptional
      : null;
  const isSnapshot = activeTourSnapshot != null;
  const tourRecordPaymentMode = isSnapshot;
  const tourSnapshot = activeTourSnapshot;

  const { data: orderDetail } = useGetPurchaseOrderByIdQuery(orderFromList.id, {
    skip: skipOrderRefetch || isSnapshot,
  });
  const order = activeTourSnapshot
    ? activeTourSnapshot.state.order
    : skipOrderRefetch
      ? orderFromList
      : (orderDetail ?? orderFromList);

  const [updatePurchaseOrder, { isLoading: isSaving }] = useUpdatePurchaseOrderMutation();
  const [setSectionConfirm] = useSetPurchaseOrderSectionConfirmMutation();
  const [markOrderComplete, { isLoading: isMarkingOrderComplete }] =
    useMarkPurchaseOrderCompleteMutation();
  const [confirmInvoice, { isLoading: isConfirmingInvoice }] = useConfirmAccountInvoiceMutation();
  const [voidInvoice, { isLoading: isVoidingInvoice }] = useVoidAccountInvoiceMutation();
  const [voidPurchaseOrder, { isLoading: isVoidingPo }] = useVoidPurchaseOrderMutation();

  const {
    data: linkedInvoiceQuery,
    isFetching: isFetchingLinkedInvoice,
    isLoading: isLoadingLinkedInvoice,
  } = useGetAccountInvoiceByIdQuery(order.invoice_id!, {
    skip: isSnapshot || order.invoice_id == null,
  });
  const linkedInvoice = activeTourSnapshot
    ? (activeTourSnapshot.state.invoice ?? undefined)
    : order.invoice_id != null && linkedInvoiceQuery?.id === order.invoice_id
      ? linkedInvoiceQuery
      : undefined;
  const linkedInvoiceStatus: PoLinkedInvoiceStatus = linkedInvoice?.invoice_status ?? null;
  const linkedInvoiceQueryPending =
    order.invoice_id != null &&
    (isLoadingLinkedInvoice || isFetchingLinkedInvoice) &&
    linkedInvoice == null;
  const [confirmingSection, setConfirmingSection] = useState<
    'supplier' | 'details' | 'items' | 'invoice' | null
  >(null);
  const [editItemsOpen, setEditItemsOpen] = useState(false);
  const [editItemsFocusLineId, setEditItemsFocusLineId] = useState<number | null>(null);
  const [unconfirmWarningOpen, setUnconfirmWarningOpen] = useState(false);
  const [pendingUnconfirmSection, setPendingUnconfirmSection] =
    useState<PoSectionConfirmKey | null>(null);
  const [invoiceDialogOpen, setInvoiceDialogOpen] = useState(false);
  const [confirmInvoiceOpen, setConfirmInvoiceOpen] = useState(false);
  const [voidInvoiceOpen, setVoidInvoiceOpen] = useState(false);
  const [voidPoOpen, setVoidPoOpen] = useState(false);
  const [accountPickerOpen, setAccountPickerOpen] = useState(false);
  const [machinePickerOpen, setMachinePickerOpen] = useState(false);
  const [machineDisplayLine, setMachineDisplayLine] = useState('');
  const [manageApprovalsOpen, setManageApprovalsOpen] = useState(false);
  const [lowestPriceMode, setLowestPriceMode] = useState<PoItemLowestPriceMode>('avg_supplier');
  const [insightDialogOpen, setInsightDialogOpen] = useState(false);
  const [insightDialogPoId, setInsightDialogPoId] = useState<number | null>(null);
  const [itemHistoryOpen, setItemHistoryOpen] = useState(false);
  const [itemHistoryItemId, setItemHistoryItemId] = useState<number | null>(null);
  const [itemHistoryItemName, setItemHistoryItemName] = useState<string | null>(null);
  const [itemHistoryItemUnit, setItemHistoryItemUnit] = useState<string | null>(null);
  const [accountViewOpen, setAccountViewOpen] = useState(false);
  const [accountViewId, setAccountViewId] = useState<number | null>(null);
  const [accountViewName, setAccountViewName] = useState<string | null>(null);
  const [accountViewHighlight, setAccountViewHighlight] = useState<AccountViewHighlightContext>({});
  const [scrollHighlightTarget, setScrollHighlightTarget] = useState<
    PoSectionConfirmKey | 'approvals' | 'approve' | 'finalize' | 'receiving' | null
  >(null);
  /** driver.js step — same po-scroll-target-highlight as checklist pulses; no 3.5s auto-clear */
  const [helpGuideSpotlightTarget, setHelpGuideSpotlightTarget] =
    useState<HelpGuidePoDetailHighlightTarget>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const scrollHighlightGenerationRef = useRef(0);

  const { workspace, user } = useAppSelector((s) => s.auth);
  const currentUserId = user?.id ?? null;

  const { data: accounts = [] } = useGetAccountsQuery({ skip: 0, limit: API_LIMITS.ACCOUNTS_LIST_MAX });
  const { data: factories = [] } = useGetFactoriesQuery({ skip: 0, limit: API_LIMITS.FLEXIBLE_1000 });
  const { data: machines = [] } = useGetMachinesQuery({ skip: 0, limit: API_LIMITS.FLEXIBLE_1000 });
  const { data: projects = [] } = useGetProjectsQuery({ skip: 0, limit: API_LIMITS.FLEXIBLE_1000 });
  const { data: members = [] } = useGetWorkspaceMembersQuery(workspace?.id ?? 0, {
    skip: !workspace?.id,
  });
  const { data: approversData } = useGetPurchaseOrderApproversQuery(order.id, { skip: isSnapshot });
  const approvers = (activeTourSnapshot ? activeTourSnapshot.state.approversList.approvers : approversData?.approvers) ?? [];
  const approvalSummary =
    (activeTourSnapshot ? activeTourSnapshot.state.approversList.summary : approversData?.summary) ?? {
      approved_count: 0,
      required: 0,
      met: true,
    };

  const {
    data: itemsFromApi = [],
    isLoading: itemsLoadingApi,
    isUninitialized: itemsUninitialized,
  } = useGetPurchaseOrderItemsQuery(order.id, { skip: isSnapshot });
  const items = activeTourSnapshot ? activeTourSnapshot.state.items : itemsFromApi;
  const itemsLoading = isSnapshot ? false : itemsLoadingApi;
  const canLoadItemPriceInsights =
    !isSnapshot &&
    Boolean(order.id && workspace?.id && !itemsLoading && !itemsUninitialized && items.length > 0);
  const {
    data: itemPriceInsights,
    isFetching: itemPriceInsightsLoading,
    isError: itemPriceInsightsError,
  } = useGetPoItemPriceInsightsQuery(order.id, {
    skip: !canLoadItemPriceInsights,
    refetchOnMountOrArgChange: true,
  });
  const insightsByItemId = useMemo(() => {
    const map = new Map<number, ItemPriceInsightRow>();
    for (const row of itemPriceInsights?.items ?? []) {
      map.set(Number(row.item_id), row);
    }
    return map;
  }, [itemPriceInsights]);
  const { data: eventsFromApi = [] } = useGetPurchaseOrderEventsQuery(order.id, { skip: isSnapshot });
  const events = activeTourSnapshot ? activeTourSnapshot.state.events : eventsFromApi;
  const [showConfirmEvents, setShowConfirmEvents] = useState(false);
  const [showAbsoluteEventTimes, setShowAbsoluteEventTimes] = useState(false);

  const filteredEvents = useMemo(
    () =>
      showConfirmEvents ? events : events.filter((e) => !CONFIRM_EVENT_TYPES.has(e.event_type)),
    [events, showConfirmEvents]
  );
  const [addApprover] = useAddPurchaseOrderApproverMutation();
  const [removeApprover] = useRemovePurchaseOrderApproverMutation();
  const [approveOrder, { isLoading: isApproving }] = useApprovePurchaseOrderMutation();
  const [unapproveOrder, { isLoading: isUnapproving }] = useUnapprovePurchaseOrderMutation();

  // Show all assigned approvers in the header, approved first.
  const myApproval = currentUserId != null ? approvers.find((a) => a.user_id === currentUserId) : undefined;
  const assignedUserIds = new Set(approvers.map((a) => a.user_id));
  const assignableMembers = members.filter(
    (m) => m.status === 'active' && !assignedUserIds.has(m.user_id)
  );

  const handleAddApprover = async (userId: number) => {
    try {
      await addApprover({ poId: order.id, user_id: userId }).unwrap();
      appToast.success('Approver added');
    } catch (err: unknown) {
      const e = err as { data?: { detail?: string } };
      appToast.error(e?.data?.detail || 'Failed to add approver');
    }
  };

  const handleRemoveApprover = async (userId: number) => {
    try {
      await removeApprover({ poId: order.id, userId }).unwrap();
      appToast.success('Approver removed');
    } catch (err: unknown) {
      const e = err as { data?: { detail?: string } };
      appToast.error(e?.data?.detail || 'Failed to remove approver');
    }
  };

  const handleToggleMyApproval = async () => {
    if (isSnapshot) return;
    try {
      if (myApproval?.approved) {
        if (linkedInvoice?.receiving_started) {
          appToast.error('Cannot withdraw approval — receiving has started on this invoice');
          return;
        }
        await unapproveOrder(order.id).unwrap();
        appToast.success('Approval withdrawn');
      } else {
        const approvalSections = getPurchaseOrderApprovalSectionsStatus(order);
        if (!approvalSections.allConfirmed) {
          appToast.error(approvalSections.reason ?? 'Confirm all sections before approving');
          return;
        }
        await approveOrder(order.id).unwrap();
        appToast.success('Approved');
        emitPoTourActionDoneForSample(order.is_tour_sample, 'approve');
      }
    } catch (err: unknown) {
      const e = err as { data?: { detail?: string } };
      appToast.error(e?.data?.detail || 'Failed to update approval');
    }
  };

  // Page-wide edit draft. Reset whenever a different order is opened.
  const [draft, setDraft] = useState<PoDraft>(() => draftFromOrder(order));
  useEffect(() => {
    setDraft(draftFromOrder(order));
    setMachineDisplayLine('');
    setLowestPriceMode('avg_supplier');
  }, [order.id]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (draft.destination_type !== 'machine' || draft.destination_id == null) {
      return;
    }
    const machine = machines.find((m) => m.id === draft.destination_id);
    if (machine) {
      setMachineDisplayLine((prev) => prev || machine.name);
    }
  }, [draft.destination_type, draft.destination_id, machines]);

  const patch = (changes: Partial<PoDraft>) => setDraft((d) => ({ ...d, ...changes }));

  // Build a payload of only the fields that differ from the saved order.
  const invoiceLocked = isPoFinanciallyLocked(linkedInvoiceStatus);
  const isPoVoided = order.voided ?? false;
  const isPoCompleted = order.order_completed === true || order.current_status_name === 'Complete';
  const supplierConfirmed = order.supplier_confirmed ?? false;
  const detailsConfirmed = order.details_confirmed ?? false;
  const itemsConfirmed = order.items_confirmed ?? false;
  const supplierDisabled = invoiceLocked || supplierConfirmed || isPoVoided;
  const structuralDetailsDisabled = isPoStructuralDetailsLocked(
    invoiceLocked,
    detailsConfirmed,
    isPoVoided,
  );
  const planningDatesDisabled = isPoPlanningDateLocked(invoiceLocked, isPoVoided);
  const itemsSectionConfirmed = itemsConfirmed || invoiceLocked || isPoVoided;

  const confirmReadiness = canConfirmPoInvoice(order, approvalSummary.met, linkedInvoiceStatus);
  const receivingReadiness = canRecordPoReceiving(linkedInvoiceStatus);
  const orderComplete = isPurchaseOrderMarkedComplete(order);
  const manageReceivingBlocked =
    orderComplete || !receivingReadiness.ok || items.length === 0;
  const manageReceivingHint = orderComplete
    ? {
        title: 'Order complete',
        reason: 'Receiving cannot be changed after this order is marked complete.',
      }
    : !receivingReadiness.ok
      ? {
          title: 'Invoice not finalized',
          reason: receivingReadiness.reason ?? 'Finalize the invoice before recording receiving',
        }
      : items.length === 0
        ? { title: 'No items', reason: 'Add line items before recording receiving' }
        : undefined;
  const effectiveAccountId = draft.account_id ?? order.account_id ?? null;
  const hasSupplier = effectiveAccountId != null;
  const hasUnsavedSupplier =
    draft.account_id != null && draft.account_id !== order.account_id;
  const confirmationsStatus = getPurchaseOrderConfirmationsStatus(order);
  const awaitingTourDraftSync =
    !isSnapshot &&
    order.is_tour_sample &&
    confirmationsStatus.allConfirmed &&
    order.invoice_id == null &&
    !invoiceLocked;
  const approvalSectionsStatus = getPurchaseOrderApprovalSectionsStatus(order);
  const itemsMissingPriceCount = itemsConfirmed
    ? 0
    : items.filter((i) => purchaseOrderItemNeedsUnitPrice(i.unit_price)).length;

  const effectiveOrderFields = useMemo(
    () => ({
      account_id: draft.account_id ?? order.account_id ?? null,
      destination_type: draft.destination_type ?? order.destination_type ?? null,
      destination_id: draft.destination_id ?? order.destination_id ?? null,
      order_date: draft.order_date || order.order_date || null,
    }),
    [draft, order]
  );

  const sectionConfirmReadiness = useMemo(
    () => ({
      supplier: canConfirmPurchaseOrderSection('supplier', effectiveOrderFields, items),
      details: canConfirmPurchaseOrderSection('details', effectiveOrderFields, items),
      items: canConfirmPurchaseOrderSection('items', effectiveOrderFields, items),
      invoice: canConfirmPurchaseOrderSection(
        'invoice',
        order,
        items,
        linkedInvoiceStatus,
        order.invoice_id
      ),
    }),
    [effectiveOrderFields, items, order, linkedInvoiceStatus]
  );

  const markCompleteReadiness = useMemo(
    () => canMarkPurchaseOrderComplete(order, items),
    [order, items]
  );

  const poTourHelpCtxRef = useRef({
    order,
    itemsConfirmed,
    sectionItemsReady: { ok: false as boolean, reason: undefined as string | undefined },
    approvalSectionsStatus,
    myApprovalApproved: false,
    confirmReadiness,
    linkedInvoiceStatus,
    manageReceivingBlocked: true,
    receivingOpen: false,
    markCompleteReadiness: { ok: false as boolean, reason: undefined as string | undefined },
    orderComplete: false,
  });
  poTourHelpCtxRef.current = {
    order,
    itemsConfirmed,
    sectionItemsReady: {
      ok: sectionConfirmReadiness.items.ok,
      reason: sectionConfirmReadiness.items.reason,
    },
    approvalSectionsStatus,
    myApprovalApproved: myApproval?.approved ?? false,
    confirmReadiness,
    linkedInvoiceStatus,
    manageReceivingBlocked,
    receivingOpen: poTourHelpCtxRef.current.receivingOpen,
    markCompleteReadiness: {
      ok: markCompleteReadiness.ok,
      reason: markCompleteReadiness.reason,
    },
    orderComplete,
  };

  useEffect(() => {
    if (!order.is_tour_sample) return;

    const onPoTourAction = async (event: Event) => {
      const action = (event as CustomEvent<HelpGuidePoTourAction>).detail;
      const c = poTourHelpCtxRef.current;
      const dispatchDone = () => {
        window.dispatchEvent(
          new CustomEvent(HELP_GUIDE_PO_TOUR_ACTION_DONE_EVENT, { detail: action }),
        );
      };

      try {
        if (action === 'confirm_items') {
          if (c.itemsConfirmed) {
            dispatchDone();
            return;
          }
          if (!c.sectionItemsReady.ok) {
            appToast.error(c.sectionItemsReady.reason ?? 'Order items not ready to confirm');
            return;
          }
          if (isSnapshot && tourSnapshot && currentUserId != null) {
            tourSnapshot.confirmItems(currentUserId, user?.name ?? user?.email ?? null);
            appToast.success(`${SECTION_CONFIRM_LABELS.items} confirmed`);
            dispatchDone();
            return;
          }
          await setSectionConfirm({ poId: c.order.id, section: 'items', confirmed: true }).unwrap();
          appToast.success(`${SECTION_CONFIRM_LABELS.items} confirmed`);
          onUpdated?.();
          dispatchDone();
          return;
        }
        if (action === 'approve') {
          if (c.myApprovalApproved) {
            dispatchDone();
            return;
          }
          if (!c.approvalSectionsStatus.allConfirmed) {
            appToast.error(
              c.approvalSectionsStatus.reason ?? 'Confirm all sections before approving',
            );
            return;
          }
          if (isSnapshot && tourSnapshot && currentUserId != null) {
            tourSnapshot.approve(currentUserId, user?.name ?? user?.email ?? null);
            appToast.success('Approved');
            dispatchDone();
            return;
          }
          await approveOrder(c.order.id).unwrap();
          appToast.success('Approved');
          onUpdated?.();
          dispatchDone();
          return;
        }
        if (action === 'finalize_invoice') {
          if (c.order.invoice_id == null) {
            appToast.error('Draft invoice has not synced yet — wait a moment and try again');
            return;
          }
          if (c.linkedInvoiceStatus != null && c.linkedInvoiceStatus !== 'draft') {
            if (c.linkedInvoiceStatus === 'confirmed') {
              dispatchDone();
            }
            return;
          }
          if (!c.confirmReadiness.ok) {
            appToast.error(c.confirmReadiness.reason ?? 'Cannot finalize invoice yet');
            return;
          }
          if (isSnapshot && tourSnapshot && currentUserId != null) {
            tourSnapshot.finalizeInvoice(currentUserId);
            appToast.success('Invoice confirmed — payments can now be recorded.');
            dispatchDone();
            return;
          }
          await confirmInvoice(c.order.invoice_id).unwrap();
          appToast.success('Invoice confirmed — payments can now be recorded.');
          onUpdated?.();
          dispatchDone();
          return;
        }
        if (action === 'open_receiving') {
          if (c.receivingOpen) {
            dispatchDone();
            return;
          }
          if (c.manageReceivingBlocked) {
            appToast.error(
              manageReceivingHint?.reason ?? 'Finalize the invoice before recording receiving',
            );
            return;
          }
          setReceivingOpen(true);
          dispatchDone();
          return;
        }
        if (action === 'mark_order_complete') {
          if (c.orderComplete) {
            dispatchDone();
            return;
          }
          if (!c.markCompleteReadiness.ok) {
            appToast.error(c.markCompleteReadiness.reason ?? 'Cannot mark order complete yet');
            return;
          }
          if (isSnapshot && tourSnapshot && currentUserId != null) {
            tourSnapshot.markComplete(currentUserId);
            appToast.success('Purchase order marked complete');
            dispatchDone();
            return;
          }
          await markOrderComplete(c.order.id).unwrap();
          appToast.success('Purchase order marked complete');
          onUpdated?.();
          dispatchDone();
        }
      } catch (err: unknown) {
        const e = err as { data?: { detail?: string } };
        if (e?.data?.detail) appToast.error(e.data.detail);
      }
    };

    window.addEventListener(HELP_GUIDE_PO_TOUR_ACTION_EVENT, onPoTourAction);
    return () => window.removeEventListener(HELP_GUIDE_PO_TOUR_ACTION_EVENT, onPoTourAction);
  }, [
    order.is_tour_sample,
    order.id,
    isSnapshot,
    tourSnapshot,
    currentUserId,
    user,
    setSectionConfirm,
    approveOrder,
    confirmInvoice,
    markOrderComplete,
    onUpdated,
    manageReceivingHint?.reason,
  ]);

  useEffect(() => {
    if (!scrollHighlightTarget) return;
    const timer = window.setTimeout(() => setScrollHighlightTarget(null), 3500);
    return () => window.clearTimeout(timer);
  }, [scrollHighlightTarget]);

  useEffect(() => {
    if (!awaitingTourDraftSync) return;
    onUpdated?.();
    const timer = window.setInterval(() => onUpdated?.(), 2_000);
    return () => window.clearInterval(timer);
  }, [awaitingTourDraftSync, onUpdated]);

  const visualHighlightTarget = helpGuideSpotlightTarget ?? scrollHighlightTarget;

  const clearScrollHighlights = () => {
    setScrollHighlightTarget(null);
    setHelpGuideSpotlightTarget(null);
  };

  const dismissScrollHighlight = clearScrollHighlights;

  const scrollToPoSection = (section: PoSectionConfirmKey) => {
    const generation = ++scrollHighlightGenerationRef.current;
    const cardId =
      section === 'supplier'
        ? 'po-section-supplier'
        : section === 'details'
          ? 'po-section-details'
          : section === 'invoice'
            ? 'po-section-invoice'
            : 'po-section-items';
    const confirmEl = document.getElementById(`po-confirm-${section}`);
    const element = confirmEl ?? document.getElementById(cardId);

    clearScrollHighlights();

    void scrollToHighlightTarget({
      container: scrollContainerRef.current,
      element,
      onScrollStart: () => {},
      onScrollEnd: () => {
        if (generation !== scrollHighlightGenerationRef.current) return;
        setScrollHighlightTarget(section);
      },
    });
  };

  const scrollToFinalizeInvoice = () => {
    const generation = ++scrollHighlightGenerationRef.current;
    const element = document.getElementById('po-finalize-invoice-btn');

    clearScrollHighlights();

    void scrollToHighlightTarget({
      container: scrollContainerRef.current,
      element,
      onScrollStart: () => {},
      onScrollEnd: () => {
        if (generation !== scrollHighlightGenerationRef.current) return;
        setScrollHighlightTarget('finalize');
      },
    });
  };

  const scrollToManageApprovalsCard = () => {
    const generation = ++scrollHighlightGenerationRef.current;
    const element = document.getElementById('po-section-approvals');

    clearScrollHighlights();

    void scrollToHighlightTarget({
      container: scrollContainerRef.current,
      element,
      onScrollStart: () => {},
      onScrollEnd: () => {
        if (generation !== scrollHighlightGenerationRef.current) return;
        setScrollHighlightTarget('approvals');
      },
    });
  };

  const scrollToApproveButton = () => {
    const generation = ++scrollHighlightGenerationRef.current;
    const found = findVisibleHelpTourElement('#po-approve-order-btn');
    const element = found instanceof HTMLElement ? found : null;

    clearScrollHighlights();

    void scrollToHighlightTarget({
      container: scrollContainerRef.current,
      element,
      onScrollStart: () => {},
      onScrollEnd: () => {
        if (generation !== scrollHighlightGenerationRef.current) return;
        setScrollHighlightTarget('approve');
      },
    });
  };
  const scrollToApproveButtonRef = useRef(scrollToApproveButton);
  scrollToApproveButtonRef.current = scrollToApproveButton;

  const scrollToApprovalsFromChecklist = () => {
    if (
      myApproval &&
      !myApproval.approved &&
      !isPoVoided &&
      findVisibleHelpTourElement('#po-approve-order-btn') != null
    ) {
      scrollToApproveButton();
      return;
    }
    scrollToManageApprovalsCard();
  };

  useEffect(() => {
    if (!order.is_tour_sample) return;

    const onDriverHighlight = (e: Event) => {
      const detail = (e as CustomEvent<HelpGuidePoDetailHighlightTarget>).detail;
      setHelpGuideSpotlightTarget(detail ?? null);
      if (detail === 'approve') {
        requestAnimationFrame(() => {
          scrollToApproveButtonRef.current();
        });
      }
    };

    window.addEventListener(HELP_GUIDE_DRIVER_HIGHLIGHT_TARGET_EVENT, onDriverHighlight);
    return () =>
      window.removeEventListener(HELP_GUIDE_DRIVER_HIGHLIGHT_TARGET_EVENT, onDriverHighlight);
  }, [order.is_tour_sample]);

  const pendingLabelToSection = (label: string): PoSectionConfirmKey | null => {
    switch (label) {
      case 'Supplier':
        return 'supplier';
      case 'Order details':
        return 'details';
      case 'Items':
        return 'items';
      default:
        return null;
    }
  };

  const handleFinalizeBlocked = () => {
    if (!approvalSummary.met) {
      scrollToApproveButton();
      return;
    }
    if (!confirmationsStatus.allConfirmed) {
      const firstPending = confirmationsStatus.pendingLabels[0];
      const section = firstPending ? pendingLabelToSection(firstPending) : null;
      if (section) scrollToPoSection(section);
    }
  };

  const scrollToManageReceiving = () => {
    const generation = ++scrollHighlightGenerationRef.current;
    const element = document.getElementById('po-manage-receiving-btn');

    clearScrollHighlights();

    void scrollToHighlightTarget({
      container: scrollContainerRef.current,
      element,
      onScrollStart: () => {},
      onScrollEnd: () => {
        if (generation !== scrollHighlightGenerationRef.current) return;
        setScrollHighlightTarget('receiving');
      },
    });
  };

  const openManageApprovals = () => setManageApprovalsOpen(true);

  const changedFields = useMemo<UpdatePurchaseOrder>(() => {
    const payload: UpdatePurchaseOrder = {};
    if (!supplierDisabled) {
      if (draft.account_id != null && draft.account_id !== order.account_id) {
        payload.account_id = draft.account_id;
      }
    }
    if (!structuralDetailsDisabled) {
      if (draft.destination_type !== order.destination_type) {
        payload.destination_type = draft.destination_type;
      }
      if (draft.destination_id != null && draft.destination_id !== order.destination_id) {
        payload.destination_id = draft.destination_id;
      }
      const orderDate = draft.order_date || null;
      if (orderDate !== (order.order_date ?? null)) payload.order_date = orderDate;
      const desc = draft.description.trim() ? draft.description : null;
      if (desc !== (order.description ?? null)) payload.description = desc;
    }
    const expDate = draft.expected_delivery_date || null;
    if (expDate !== (order.expected_delivery_date ?? null)) payload.expected_delivery_date = expDate;
    const required = draft.required_approvals.trim() === '' ? null : Number(draft.required_approvals);
    if (required !== (order.required_approvals ?? null)) payload.required_approvals = required;
    return payload;
  }, [draft, order, supplierDisabled, structuralDetailsDisabled]);

  const handleConfirmInvoice = async () => {
    if (order.is_tour_sample && linkedInvoiceStatus === 'confirmed') {
      emitPoTourActionDoneForSample(true, 'finalize_invoice');
      return;
    }
    if (!order.invoice_id || !confirmReadiness.ok) return;
    if (isSnapshot && tourSnapshot && currentUserId != null) {
      tourSnapshot.finalizeInvoice(currentUserId);
      appToast.success('Invoice confirmed — payments can now be recorded.');
      emitPoTourActionDoneForSample(order.is_tour_sample, 'finalize_invoice');
      return;
    }
    try {
      await confirmInvoice(order.invoice_id).unwrap();
      appToast.success('Invoice confirmed — payments can now be recorded.');
      setConfirmInvoiceOpen(false);
      emitPoTourActionDoneForSample(order.is_tour_sample, 'finalize_invoice');
      onUpdated?.();
    } catch (err: unknown) {
      const e = err as { data?: { detail?: string } };
      appToast.error(e?.data?.detail || 'Failed to confirm invoice');
    }
  };

  const storageFactoryName =
    order.destination_type === 'storage'
      ? factories.find((f) => f.id === order.destination_id)?.name
      : undefined;

  const handleMarkOrderComplete = async () => {
    if (!markCompleteReadiness.ok) {
      appToast.error(markCompleteReadiness.reason ?? 'Cannot mark order complete yet');
      return;
    }
    if (isSnapshot && tourSnapshot && currentUserId != null) {
      tourSnapshot.markComplete(currentUserId);
      appToast.success('Purchase order marked complete');
      emitPoTourActionDoneForSample(order.is_tour_sample, 'mark_order_complete');
      return;
    }
    try {
      const updated = await markOrderComplete(order.id).unwrap();
      const baseMessage =
        order.destination_type === 'storage'
          ? storageFactoryName
            ? `Purchase order complete — items added to ${storageFactoryName} storage`
            : 'Purchase order complete — items added to factory storage'
          : 'Purchase order marked complete';
      let listHint = '';
      if (!showCompleteOrders) {
        listHint = updated.paid
          ? ' Hidden from open orders list — enable Complete in the sidebar to see it there.'
          : ' Stays in the open list until the invoice is fully paid.';
      }
      appToast.success(`${baseMessage}${listHint}`);
      emitPoTourActionDoneForSample(order.is_tour_sample, 'mark_order_complete');
      onUpdated?.();
    } catch (err: unknown) {
      const e = err as { data?: { detail?: string } };
      appToast.error(e?.data?.detail || 'Failed to mark order complete');
    }
  };

  const handleVoidInvoice = async (voidNote: string) => {
    if (!order.invoice_id) return;
    try {
      await voidInvoice({
        id: order.invoice_id,
        void_note: voidNote,
        poId: order.id,
      }).unwrap();
      appToast.success(
        'Invoice voided — re-confirm supplier and items to generate a new draft invoice'
      );
      setVoidInvoiceOpen(false);
      onUpdated?.();
    } catch (err: unknown) {
      const e = err as { data?: { detail?: string } };
      appToast.error(e?.data?.detail || 'Failed to void invoice');
    }
  };

  const handleVoidPurchaseOrder = async (voidNote: string) => {
    try {
      await voidPurchaseOrder({ id: order.id, void_note: voidNote }).unwrap();
      appToast.success(`Purchase order ${order.po_number} voided`);
      setVoidPoOpen(false);
      onUpdated?.();
    } catch (err: unknown) {
      const e = err as { data?: { detail?: string } };
      appToast.error(e?.data?.detail || 'Failed to void purchase order');
    }
  };

  const sectionSaveKeys: Record<PoSectionConfirmKey, (keyof UpdatePurchaseOrder)[]> = {
    supplier: ['account_id'],
    details: ['destination_type', 'destination_id', 'order_date', 'description'],
    items: [],
    invoice: [],
  };

  const sectionHasUnsavedChanges = (section: PoSectionConfirmKey): boolean =>
    sectionSaveKeys[section].some((key) => key in changedFields);

  const saveSectionFields = async (section: PoSectionConfirmKey): Promise<boolean> => {
    const payload: UpdatePurchaseOrder = {};
    for (const key of sectionSaveKeys[section]) {
      if (key in changedFields) {
        (payload as Record<string, unknown>)[key] = changedFields[key];
      }
    }
    if (Object.keys(payload).length === 0) return true;
    try {
      await updatePurchaseOrder({ id: order.id, data: payload }).unwrap();
      return true;
    } catch (err: unknown) {
      const e = err as { data?: { detail?: string } };
      appToast.error(e?.data?.detail || 'Failed to save section changes');
      return false;
    }
  };

  const requestSectionConfirmToggle = (
    section: PoSectionConfirmKey,
    currentlyConfirmed: boolean
  ) => {
    if (!currentlyConfirmed) {
      if (!sectionConfirmReadiness[section].ok) {
        appToast.error(sectionConfirmReadiness[section].reason ?? 'Section not ready to confirm');
        return;
      }
      void handleToggleSectionConfirm(section, true);
      return;
    }
    setPendingUnconfirmSection(section);
    setUnconfirmWarningOpen(true);
  };

  const handleConfirmSectionUnconfirm = () => {
    if (!pendingUnconfirmSection) return;
    const section = pendingUnconfirmSection;
    setUnconfirmWarningOpen(false);
    setPendingUnconfirmSection(null);
    void handleToggleSectionConfirm(section, false);
  };

  const handleToggleSectionConfirm = async (
    section: 'supplier' | 'details' | 'items' | 'invoice',
    nextConfirmed: boolean
  ) => {
  if (isSnapshot) {
      if (
        nextConfirmed &&
        section === 'items' &&
        currentUserId != null &&
        tourSnapshot &&
        !order.items_confirmed
      ) {
        tourSnapshot.confirmItems(currentUserId, user?.name ?? user?.email ?? null);
        appToast.success(`${SECTION_CONFIRM_LABELS.items} confirmed`);
        emitPoTourActionDoneForSample(order.is_tour_sample, 'confirm_items');
      }
      return;
    }
    setConfirmingSection(section);
    try {
      if (
        nextConfirmed &&
        section !== 'invoice' &&
        sectionHasUnsavedChanges(section as PoSectionConfirmKey)
      ) {
        const saved = await saveSectionFields(section as PoSectionConfirmKey);
        if (!saved) return;
      }
      await setSectionConfirm({ poId: order.id, section, confirmed: nextConfirmed }).unwrap();
      const label = SECTION_CONFIRM_LABELS[section];
      appToast.success(nextConfirmed ? `${label} confirmed` : `${label} unconfirmed`);
      if (order.is_tour_sample && nextConfirmed && section === 'items') {
        emitPoTourActionDoneForSample(true, 'confirm_items');
      }
      onUpdated?.();
    } catch (err: unknown) {
      const e = err as { data?: { detail?: string } };
      appToast.error(e?.data?.detail || 'Failed to update confirm');
    } finally {
      setConfirmingSection(null);
    }
  };

  const isDirty = Object.keys(changedFields).length > 0;

  const handleSave = async () => {
    if (isSnapshot || !isDirty) return;
    try {
      await updatePurchaseOrder({ id: order.id, data: changedFields }).unwrap();
      appToast.success('Purchase order updated');
      onUpdated?.();
    } catch (err: unknown) {
      const e = err as { data?: { detail?: string } };
      appToast.error(e?.data?.detail || 'Failed to save changes');
    }
  };

  const handleDiscard = () => setDraft(draftFromOrder(order));

  const locationOptions =
    draft.destination_type === 'storage'
      ? factories.map((f) => ({ id: f.id, name: f.name }))
      : projects.map((p) => ({ id: p.id, name: p.name }));

  // --- order items (wired) ---
  const totalOrdered = items.reduce((sum, i) => sum + Number(i.quantity_ordered), 0);
  const totalReceived = items.reduce((sum, i) => sum + Number(i.quantity_received), 0);
  const fullyReceivedCount = items.filter(
    (i) => Number(i.quantity_received) >= Number(i.quantity_ordered)
  ).length;
  const subtotal = Number(order.subtotal ?? 0);

  const [receivingOpen, setReceivingOpen] = useState(false);

  useEffect(() => {
    poTourHelpCtxRef.current.receivingOpen = receivingOpen;
  }, [receivingOpen]);

  useEffect(() => {
    if (!order.is_tour_sample) return;
    const onCloseReceiving = () => setReceivingOpen(false);
    const onOpenReceiving = () => setReceivingOpen(true);
    window.addEventListener(HELP_GUIDE_PO_TOUR_CLOSE_RECEIVING_EVENT, onCloseReceiving);
    window.addEventListener(HELP_GUIDE_PO_TOUR_OPEN_RECEIVING_EVENT, onOpenReceiving);
    return () => {
      window.removeEventListener(HELP_GUIDE_PO_TOUR_CLOSE_RECEIVING_EVENT, onCloseReceiving);
      window.removeEventListener(HELP_GUIDE_PO_TOUR_OPEN_RECEIVING_EVENT, onOpenReceiving);
    };
  }, [order.is_tour_sample]);

  const openReceiving = () => {
    if (orderComplete) return;
    setReceivingOpen(true);
    emitPoTourActionDoneForSample(order.is_tour_sample, 'open_receiving');
  };

  const openEditItems = (lineId?: number) => {
    if (invoiceLocked) return;
    setEditItemsFocusLineId(lineId ?? null);
    setEditItemsOpen(true);
  };

  const handleEditItemsOpenChange = (open: boolean) => {
    setEditItemsOpen(open);
    if (!open) setEditItemsFocusLineId(null);
  };

  const formatCurrency = (v: number) =>
    new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(v);
  const formatDate = useFormatDateFromApi();

  const openInsightOrder = (purchaseOrderId: number) => {
    setInsightDialogPoId(purchaseOrderId);
    setInsightDialogOpen(true);
  };

  const openItemPurchaseHistory = ({
    itemId,
    itemName,
  }: ItemPriceHistorySelectContext) => {
    const line = items.find((row) => row.item_id === itemId);
    setItemHistoryItemId(itemId);
    setItemHistoryItemName(itemName ?? line?.item_name ?? null);
    setItemHistoryItemUnit(line?.item_unit ?? null);
    setItemHistoryOpen(true);
  };

  const handleItemHistorySelectPurchaseOrder = (purchaseOrderId: number) => {
    openInsightOrder(purchaseOrderId);
  };

  const openInsightAccount = (
    accountId: number,
    accountName: string | null,
    context: AccountInsightSelectContext,
  ) => {
    setAccountViewId(accountId);
    setAccountViewName(accountName);
    setAccountViewHighlight({
      itemId: context.itemId,
      itemName: context.itemName,
      purchaseOrderId: order.id,
    });
    setAccountViewOpen(true);
  };

  const handleAccountViewOpenChange = (open: boolean) => {
    setAccountViewOpen(open);
    if (!open) {
      setAccountViewHighlight({});
    }
  };

  return (
    <div
      data-help-tour="purchase.detail"
      className="flex flex-col h-full min-h-0 overflow-hidden bg-background"
    >
      <div className="flex flex-1 min-h-0">
        <div
          ref={scrollContainerRef}
          className={ORDER_DETAIL_SCROLL_CLASS}
        >
        <PoApprovalsTopBar
          orderId={order.id}
          approvers={approvers}
          approvalSummary={approvalSummary}
          currentUserId={currentUserId}
          myApproval={myApproval}
          approvalSectionsStatus={approvalSectionsStatus}
          approvalWithdrawBlocked={linkedInvoice?.receiving_started === true || isPoCompleted}
          approvalWithdrawBlockedReason={
            isPoCompleted ? 'Order is complete — approval cannot be withdrawn' : undefined
          }
          isApproving={isApproving}
          isUnapproving={isUnapproving}
          highlighted={isApprovalsBarScrollHighlight(visualHighlightTarget)}
          onHighlightDismiss={dismissScrollHighlight}
          onManage={openManageApprovals}
          onToggleMyApproval={handleToggleMyApproval}
          isVoided={isPoVoided}
          onVoidOrder={() => setVoidPoOpen(true)}
        />

        <div className={ORDER_DETAIL_BODY_CLASS_LOOSE}>
        {isPoVoided && (
          <div className="rounded-lg border border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-950/40 px-4 py-3 space-y-1">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 shrink-0 text-red-600 dark:text-red-400" />
              <p className="text-sm font-semibold text-red-700 dark:text-red-300">
                This purchase order has been voided
              </p>
            </div>
            {order.void_note && (
              <p className="text-xs text-red-600 dark:text-red-400 pl-6">
                Reason: {order.void_note}
              </p>
            )}
          </div>
        )}

        <div className={cn('space-y-6', isPoVoided && 'opacity-40 pointer-events-none select-none')}>

        <div className="grid grid-cols-1 lg:grid-cols-3 lg:grid-rows-[auto_auto] gap-4 lg:items-stretch">
          {/* Order Details */}
          <Card
            id="po-section-details"
            className={cn(
              'order-1 lg:col-span-2 lg:row-start-1 flex flex-col scroll-mt-6',
              structuralDetailsDisabled && confirmedSectionCardClass
            )}
          >
            <CardHeader className="p-4 pb-2 shrink-0">
              <div className="flex items-center justify-between gap-2">
                <CardTitle className="text-base flex items-center gap-2">
                  <FileText className="h-4 w-4 text-muted-foreground" />
                  Order Details
                </CardTitle>
                {invoiceLocked ? (
                  <SectionConfirmActions
                    confirmed
                    invoiceLocked
                    label="order details"
                    variant="system"
                  />
                ) : (
                  <SectionConfirmActions
                    id="po-confirm-details"
                    confirmed={detailsConfirmed}
                    invoiceLocked={invoiceLocked}
                    onToggle={() => requestSectionConfirmToggle('details', detailsConfirmed)}
                    isLoading={confirmingSection === 'details'}
                    label="order details"
                    highlighted={visualHighlightTarget === 'details'}
                    onHighlightDismiss={dismissScrollHighlight}
                  />
                )}
              </div>
            </CardHeader>
            <CardContent className="p-4 pt-0 space-y-3">
              <div
                className={cn(
                  'space-y-3',
                  structuralDetailsDisabled && confirmedSectionContentClass
                )}
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-2">
                    <Label className="text-xs text-muted-foreground uppercase tracking-wide">Destination Type</Label>
                    <Select
                      value={draft.destination_type}
                      onValueChange={(v) => {
                        patch({ destination_type: v, destination_id: null });
                        setMachineDisplayLine('');
                      }}
                      disabled={structuralDetailsDisabled}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="storage">Storage</SelectItem>
                        <SelectItem value="machine">Machine</SelectItem>
                        <SelectItem value="project">Project</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-xs text-muted-foreground uppercase tracking-wide">Location</Label>
                    {draft.destination_type === 'machine' ? (
                      <>
                        <MachineSelectSummaryButton
                          onClick={() => {
                            if (!structuralDetailsDisabled) setMachinePickerOpen(true);
                          }}
                          ariaLabel={
                            machineDisplayLine
                              ? `Change machine. Current: ${machineDisplayLine}`
                              : 'Select machine'
                          }
                          selectedLine={machineDisplayLine || null}
                          staleNumericId={
                            machineDisplayLine || draft.destination_id == null
                              ? null
                              : String(draft.destination_id)
                          }
                          compactLabel
                          className={cn('mt-0', structuralDetailsDisabled && 'pointer-events-none')}
                        />
                        <MachineSelectorDialog
                          open={machinePickerOpen}
                          onOpenChange={setMachinePickerOpen}
                          title="Select destination machine"
                          description="Pick factory and section, highlight a machine, then confirm."
                          onSelect={(m, ctx) => {
                            patch({ destination_id: m.id });
                            setMachineDisplayLine(
                              `${ctx.factoryAbbreviation} · ${ctx.sectionAbbreviation} · ${ctx.machineName}`
                            );
                          }}
                        />
                      </>
                    ) : (
                      <Select
                        value={draft.destination_id != null ? String(draft.destination_id) : undefined}
                        onValueChange={(v) => patch({ destination_id: Number(v) })}
                        disabled={structuralDetailsDisabled}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select location" />
                        </SelectTrigger>
                        <SelectContent>
                          {locationOptions.map((opt) => (
                            <SelectItem key={opt.id} value={String(opt.id)}>
                              {opt.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                  </div>
                </div>
                <div className="space-y-2 sm:max-w-xs">
                  <Label className="text-xs text-muted-foreground uppercase tracking-wide">Order Date</Label>
                  <DatePickerField
                    value={draft.order_date}
                    onChange={(order_date) => patch({ order_date })}
                    disabled={structuralDetailsDisabled}
                    triggerClassName="h-10 w-full px-3 text-sm"
                    aria-label="Order date"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-xs text-muted-foreground uppercase tracking-wide">Description</Label>
                  <Textarea
                    placeholder="Add a description for this order..."
                    value={draft.description}
                    onChange={(e) => patch({ description: e.target.value })}
                    className="min-h-[56px] resize-none"
                    disabled={structuralDetailsDisabled}
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-2">
                  <Label className="text-xs text-muted-foreground uppercase tracking-wide">
                    Expected Delivery
                  </Label>
                  <DatePickerField
                    value={draft.expected_delivery_date}
                    onChange={(expected_delivery_date) => patch({ expected_delivery_date })}
                    disabled={planningDatesDisabled}
                    placeholder="Optional"
                    recurrenceStartDate={draft.order_date}
                    triggerClassName="h-10 w-full px-3 text-sm"
                    aria-label="Expected delivery date"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-xs text-muted-foreground uppercase tracking-wide">Completed</Label>
                  <div className="flex items-center gap-2 h-9 px-3 rounded-md border border-dashed border-border bg-muted/30 text-sm">
                    {order.actual_delivery_date ? (
                      <span className="text-card-foreground">{formatDate(order.actual_delivery_date)}</span>
                    ) : (
                      <span className="text-muted-foreground text-xs leading-tight">
                        Set when all items received
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Supplier */}
          <Card
            id="po-section-supplier"
            className={cn(
              'order-2 lg:col-span-2 lg:row-start-2 scroll-mt-6',
              supplierDisabled && confirmedSectionCardClass
            )}
          >
            <CardHeader className="p-4 pb-2">
              <div className="flex items-center justify-between gap-2">
                <CardTitle className="text-base flex items-center gap-2">
                  <Building2 className="h-4 w-4 text-muted-foreground" />
                  Supplier
                </CardTitle>
                {invoiceLocked ? (
                  <SectionConfirmActions
                    confirmed
                    invoiceLocked
                    label="supplier"
                    variant="system"
                  />
                ) : (
                  <SectionConfirmActions
                    id="po-confirm-supplier"
                    confirmed={supplierConfirmed}
                    invoiceLocked={invoiceLocked}
                    onToggle={() => requestSectionConfirmToggle('supplier', supplierConfirmed)}
                    isLoading={confirmingSection === 'supplier'}
                    label="supplier"
                    highlighted={visualHighlightTarget === 'supplier'}
                    onHighlightDismiss={dismissScrollHighlight}
                  />
                )}
              </div>
            </CardHeader>
            <CardContent className="p-4 pt-0">
              <div className={supplierDisabled ? confirmedSectionContentClass : undefined}>
                <AccountSelectSummaryButton
                  onClick={() => {
                    if (!supplierDisabled) setAccountPickerOpen(true);
                  }}
                  ariaLabel={
                    draft.account_id != null
                      ? `Change supplier. Current account ID ${draft.account_id}`
                      : 'Select supplier'
                  }
                  selectedLine={accounts.find((a) => a.id === draft.account_id)?.name ?? null}
                  staleNumericId={draft.account_id != null ? String(draft.account_id) : null}
                  className={cn('mt-0', supplierDisabled && 'pointer-events-none')}
                />
                <AccountSelectorDialog
                  open={accountPickerOpen}
                  onOpenChange={setAccountPickerOpen}
                  title="Select supplier"
                  description="Search and pick the supplier account for this purchase order."
                  selectedAccountId={draft.account_id ?? undefined}
                  onSelect={(account) => {
                    if (!account) return;
                    patch({ account_id: account.id });
                  }}
                />
              </div>
            </CardContent>
          </Card>

          <PoInvoiceWorkflowChecklist
            className="order-3 max-lg:h-auto max-lg:w-full lg:col-start-3 lg:row-start-1 lg:row-span-2 lg:h-full scroll-mt-6"
            invoiceId={order.invoice_id ?? null}
            invoiceStatus={linkedInvoiceStatus}
            hasSupplier={hasSupplier}
            confirmationsStatus={confirmationsStatus}
            sections={[
              {
                section: 'details',
                label: 'Order details',
                confirmed: detailsConfirmed,
                readinessHint: sectionConfirmReadiness.details.ok
                  ? undefined
                  : sectionConfirmReadiness.details.reason,
              },
              {
                section: 'supplier',
                label: 'Supplier',
                confirmed: supplierConfirmed,
                readinessHint: sectionConfirmReadiness.supplier.ok
                  ? undefined
                  : sectionConfirmReadiness.supplier.reason,
              },
              {
                section: 'items',
                label: 'Items',
                confirmed: itemsConfirmed,
                readinessHint: sectionConfirmReadiness.items.ok
                  ? undefined
                  : sectionConfirmReadiness.items.reason,
              },
            ]}
            approvalSummary={approvalSummary}
            items={items}
            invoicePaymentStatus={order.invoice_payment_status}
            orderCompleted={isPurchaseOrderMarkedComplete(order)}
            markCompleteReadiness={markCompleteReadiness}
            onMarkOrderComplete={handleMarkOrderComplete}
            isMarkingOrderComplete={isMarkingOrderComplete}
            destinationType={order.destination_type}
            storageFactoryName={storageFactoryName}
            onScrollToSection={scrollToPoSection}
            onScrollToFinalize={scrollToFinalizeInvoice}
            onScrollToManageApprovals={scrollToApprovalsFromChecklist}
            onScrollToReceiving={scrollToManageReceiving}
            onScrollToPayments={() => scrollToPoSection('invoice')}
          />
        </div>

        {/* Order Items (WIRED) */}
        <Card
          id="po-section-items"
          className={cn('scroll-mt-6', itemsSectionConfirmed && confirmedSectionCardClass)}
        >
          <CardHeader className="pb-4">
            <div className="flex items-center justify-between gap-3 flex-wrap">
              <CardTitle
                className={`text-base flex items-center gap-2 ${itemsSectionConfirmed ? confirmedSectionContentClass : ''}`}
              >
                <Package className="h-4 w-4 text-muted-foreground" />
                Order Items and Prices
                <Badge variant="outline" className="ml-1 font-normal">{items.length}</Badge>
              </CardTitle>
              <div className="flex items-center gap-2 shrink-0">
                {invoiceLocked ? (
                  <SectionConfirmActions
                    confirmed
                    invoiceLocked
                    label="order items and prices"
                    variant="system"
                  />
                ) : (
                  <SectionConfirmActions
                    id="po-confirm-items"
                    confirmed={itemsConfirmed}
                    invoiceLocked={invoiceLocked}
                    onToggle={() => requestSectionConfirmToggle('items', itemsConfirmed)}
                    isLoading={confirmingSection === 'items'}
                    label="order items and prices"
                    highlighted={visualHighlightTarget === 'items'}
                    onHighlightDismiss={dismissScrollHighlight}
                  />
                )}
              </div>
            </div>
          </CardHeader>
          <CardContent className={`pt-0 ${itemsSectionConfirmed ? confirmedSectionContentClass : ''}`}>
            {itemsLoading ? (
              <div className="flex justify-center py-8">
                <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
              </div>
            ) : items.length === 0 ? (
              <div className="rounded-lg border border-dashed border-border bg-muted/20 px-4 py-8 text-center">
                <Package className="h-6 w-6 text-muted-foreground/50 mx-auto mb-1" />
                <p className="text-sm font-medium text-muted-foreground">No items on this order</p>
              </div>
            ) : (
              <div className="space-y-2">
                {itemsMissingPriceCount > 0 ? (
                  <p className="text-xs text-amber-700 dark:text-amber-400">
                    {itemsMissingPriceCount === 1
                      ? '1 item still needs a unit price — required before you can confirm order items.'
                      : `${itemsMissingPriceCount} items still need unit prices — required before you can confirm order items.`}
                  </p>
                ) : null}
              <div className={detailNestedTableShellClass}>
                <Table>
                    <TableHeader>
                      <TableRow className="bg-muted/50">
                        <TableHead className="py-2 w-12 text-center">#</TableHead>
                        <TableHead className="py-2">Item</TableHead>
                        <TableHead className="py-2 w-36" data-testid="po-insights-col-last-order">
                          Last order
                        </TableHead>
                        <TableHead className="py-2 w-36">
                          <button
                            type="button"
                            data-testid="po-insights-col-lowest-toggle"
                            className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-foreground hover:underline cursor-pointer"
                            onClick={() => setLowestPriceMode(nextLowestPriceMode(lowestPriceMode))}
                            title="Click to change lowest-price comparison mode for all items"
                            aria-label={`Lowest price comparison: ${lowestPriceModeLabel(lowestPriceMode)}. Click to cycle.`}
                          >
                            Lowest ({lowestPriceModeLabel(lowestPriceMode)})
                            <ArrowLeftRight className="h-3 w-3 shrink-0 opacity-70" aria-hidden />
                          </button>
                        </TableHead>
                        <TableHead className="py-2 text-right w-24">Ordered</TableHead>
                        {receivingReadiness.ok ? (
                          <TableHead className="py-2 text-right w-28">Received</TableHead>
                        ) : null}
                        <TableHead className="py-2 text-right w-24">Unit Price</TableHead>
                        <TableHead className="py-2 text-right w-28">Subtotal</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {items.map((item) => {
                        const ordered = Number(item.quantity_ordered);
                        const received = Number(item.quantity_received);
                        const isComplete = received >= ordered;
                        const needsPrice =
                          !itemsConfirmed && purchaseOrderItemNeedsUnitPrice(item.unit_price);
                        const insightRow = insightsByItemId.get(Number(item.item_id));
                        const insightCellLoading =
                          itemsLoading || (canLoadItemPriceInsights && itemPriceInsightsLoading);
                        return (
                          <TableRow
                            key={item.id}
                            className={cn(
                              detailTableBodyRowClass,
                              needsPrice && 'bg-amber-50/60 dark:bg-amber-950/20',
                              !needsPrice &&
                                receivingReadiness.ok &&
                                isComplete &&
                                'bg-green-50/50 dark:bg-green-950/20'
                            )}
                          >
                            <TableCell className="py-2 text-center text-muted-foreground text-sm">{item.line_number}</TableCell>
                            <TableCell className="py-2">
                              <span className="font-medium text-sm">{item.item_name ?? `Item #${item.item_id}`}</span>
                              {needsPrice ? (
                                <p className="mt-0.5 text-xs text-amber-700 dark:text-amber-400">
                                  Set unit price
                                </p>
                              ) : null}
                            </TableCell>
                            <TableCell className="py-2 align-top">
                              <PoItemLastOrderCell
                                row={insightRow}
                                itemId={item.item_id}
                                itemName={item.item_name}
                                isLoading={insightCellLoading}
                                isError={itemPriceInsightsError}
                                formatCurrency={formatCurrency}
                                onSelectPriceHistory={openItemPurchaseHistory}
                                onSelectAccount={openInsightAccount}
                              />
                            </TableCell>
                            <TableCell className="py-2 align-top">
                              <PoItemLowestCell
                                row={insightRow}
                                itemId={item.item_id}
                                itemName={item.item_name}
                                isLoading={insightCellLoading}
                                isError={itemPriceInsightsError}
                                lowestMode={lowestPriceMode}
                                formatCurrency={formatCurrency}
                                onSelectPriceHistory={openItemPurchaseHistory}
                                onSelectAccount={openInsightAccount}
                              />
                            </TableCell>
                            <TableCell className="py-2 text-right text-sm">
                              {ordered} {item.item_unit ?? ''}
                            </TableCell>
                            {receivingReadiness.ok ? (
                              <TableCell className="py-2 text-right text-sm">
                                <span
                                  className={
                                    isComplete
                                      ? 'text-green-600 dark:text-green-400 font-medium'
                                      : received > 0
                                        ? 'text-amber-600 dark:text-amber-400 font-medium'
                                        : 'text-muted-foreground'
                                  }
                                >
                                  {received} / {ordered}
                                </span>
                              </TableCell>
                            ) : null}
                            <TableCell className="py-2 text-right text-sm">
                              {item.unit_price != null ? (
                                formatCurrency(Number(item.unit_price))
                              ) : needsPrice ? (
                                <Button
                                  type="button"
                                  variant="outline"
                                  size="sm"
                                  className="ml-auto h-7 shrink-0 border-amber-400/70 bg-amber-50/90 px-2.5 text-xs font-medium text-amber-800 shadow-sm hover:bg-amber-100 dark:border-amber-600/70 dark:bg-amber-950/50 dark:text-amber-300 dark:hover:bg-amber-950/70"
                                  onClick={() => openEditItems(item.id)}
                                >
                                  <Pencil className="mr-1 h-3 w-3" />
                                  Set price
                                </Button>
                              ) : (
                                '—'
                              )}
                            </TableCell>
                            <TableCell className="py-2 text-right text-sm font-medium">
                              {item.line_subtotal != null ? (
                                formatCurrency(Number(item.line_subtotal))
                              ) : needsPrice ? (
                                <span className="font-normal text-amber-700 dark:text-amber-400">—</span>
                              ) : (
                                '—'
                              )}
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </div>
              </div>
            )}
            <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                <BlockedActionButton
                  id="po-manage-receiving-btn"
                  size="sm"
                  className={cn(
                    'h-8 w-fit bg-brand-primary hover:bg-brand-primary-hover text-primary-foreground',
                    visualHighlightTarget === 'receiving' && 'po-scroll-target-highlight'
                  )}
                  onMouseEnter={dismissScrollHighlight}
                  onAction={openReceiving}
                  blocked={manageReceivingBlocked}
                  blockedHint={manageReceivingHint}
                  blockedClassName="opacity-60 cursor-not-allowed"
                  popoverSide="bottom"
                  popoverAlign="start"
                >
                  <Truck className="h-4 w-4 mr-1" />
                  Manage receiving
                </BlockedActionButton>
                {!invoiceLocked && (
                  <PoEditOrderItemsButton
                    itemsConfirmed={itemsConfirmed}
                    onEdit={() => openEditItems()}
                    className="h-8 w-fit"
                  />
                )}
                {receivingReadiness.ok ? (
                  <span
                    className={`text-xs font-medium ${
                      totalOrdered > 0 && totalReceived >= totalOrdered
                        ? 'text-green-600 dark:text-green-400'
                        : 'text-muted-foreground'
                    }`}
                  >
                    {totalReceived} / {totalOrdered} received
                    {items.length > 0 && ` · ${fullyReceivedCount}/${items.length} items complete`}
                  </span>
                ) : null}
              </div>
              {items.length > 0 ? (
                <div className="text-right space-y-1 sm:pr-2">
                  <div className="flex items-center justify-between gap-8 text-sm">
                    <span className="text-muted-foreground">Subtotal:</span>
                    <span className="font-medium">{formatCurrency(subtotal)}</span>
                  </div>
                  <div className="flex items-center justify-between gap-8 text-base pt-2 border-t border-border">
                    <span className="font-semibold">Total:</span>
                    <span className="font-bold text-card-foreground">{formatCurrency(Number(order.total_amount ?? subtotal))}</span>
                  </div>
                </div>
              ) : null}
            </div>
          </CardContent>
        </Card>

        <PoLinkedInvoiceCard
          invoiceId={order.invoice_id ?? null}
          invoice={linkedInvoice}
          invoiceStatus={linkedInvoiceStatus}
          invoiceLocked={invoiceLocked}
          hasSupplier={hasSupplier}
          hasUnsavedSupplier={hasUnsavedSupplier}
          baseSectionsConfirmed={confirmationsStatus.allConfirmed}
          isSyncingDraft={confirmingSection != null || awaitingTourDraftSync}
          isLoadingLinkedInvoice={linkedInvoiceQueryPending}
          accountName={
            accounts.find((a) => a.id === effectiveAccountId)?.name ?? null
          }
          accountId={effectiveAccountId}
          linkedOrderNumber={order.po_number}
          poNumber={order.po_number}
          events={events}
          confirmReadiness={confirmReadiness}
          isConfirming={isConfirmingInvoice}
          isVoiding={isVoidingInvoice}
          onConfirmInvoice={() => {
            if (order.is_tour_sample) {
              void handleConfirmInvoice();
            } else {
              setConfirmInvoiceOpen(true);
            }
          }}
          onVoidInvoice={() => setVoidInvoiceOpen(true)}
          onOpenFullView={() => setInvoiceDialogOpen(true)}
          hasActiveReceiving={items.some((i) => Number(i.quantity_received ?? 0) > 0)}
          highlightedTarget={visualHighlightTarget}
          onHighlightDismiss={dismissScrollHighlight}
          onFinalizeBlocked={handleFinalizeBlocked}
          tourRecordPaymentMode={tourRecordPaymentMode}
          disableAccountNavigation={tourRecordPaymentMode}
          disableOpenFullView={tourRecordPaymentMode}
          onTourPaymentConfirm={
            isSnapshot && tourSnapshot ? () => tourSnapshot.confirmPayment() : undefined
          }
        />

        </div>{/* end voided-dimmer wrapper — editable sections only */}

        <OrderCollaborationSection
          discussionEntityType="purchase_order"
          attachmentEntityType="purchase_order"
          entityId={order.id}
          readOnly={isPoVoided}
          snapshotDiscussions={activeTourSnapshot ? activeTourSnapshot.state.discussions : undefined}
        />

        {/* Event Log (WIRED) */}
        <Card
          id="po-event-log"
          className="flex flex-col max-h-[min(32rem,50vh)] overflow-hidden scroll-mt-6"
        >
          <CardHeader className="p-4 pb-3 shrink-0">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
              <div className="flex items-center gap-3 flex-wrap min-w-0">
                <CardTitle className="text-base flex items-center gap-2">
                  <History className="h-4 w-4 text-muted-foreground" />
                  Event Log
                  <Badge variant="outline" className="ml-1 font-normal">{filteredEvents.length}</Badge>
                </CardTitle>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className={cn(
                    'h-7 gap-1.5 px-2 text-xs font-normal text-muted-foreground hover:text-foreground',
                    showConfirmEvents &&
                      'text-green-600 hover:text-green-700 dark:text-green-400 dark:hover:text-green-300'
                  )}
                  onClick={() => setShowConfirmEvents((v) => !v)}
                  aria-pressed={showConfirmEvents}
                  aria-label={showConfirmEvents ? 'Hide confirm events' : 'Show confirm events'}
                >
                  {showConfirmEvents ? (
                    <Check className="h-3.5 w-3.5" />
                  ) : (
                    <CircleDashed className="h-3.5 w-3.5" />
                  )}
                  Show confirms
                </Button>
              </div>
              <p className="text-xs text-muted-foreground shrink-0">
                Created {formatDate(order.created_at)} · Updated{' '}
                {formatDate(order.updated_at ?? order.created_at)}
              </p>
            </div>
          </CardHeader>
          <CardContent className="flex-1 min-h-0 overflow-y-auto pt-0">
            {events.length === 0 ? (
              <div className="rounded-lg border border-dashed border-border bg-muted/20 px-4 py-8 text-center">
                <History className="h-6 w-6 text-muted-foreground/50 mx-auto mb-1" />
                <p className="text-sm font-medium text-muted-foreground">No activity yet</p>
              </div>
            ) : filteredEvents.length === 0 ? (
              <div className="rounded-lg border border-dashed border-border bg-muted/20 px-4 py-8 text-center">
                <CircleDashed className="h-6 w-6 text-muted-foreground/50 mx-auto mb-1" />
                <p className="text-sm font-medium text-muted-foreground">No events to show</p>
                <p className="text-xs text-muted-foreground mt-1">Turn on Show confirms to see section confirm activity</p>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredEvents.map((event, idx) => (
                  <PoEventLogRow
                    key={event.id}
                    event={event}
                    isLast={idx === filteredEvents.length - 1}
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

      {/* Page-wide Save bar */}
      {isDirty && (
        <div className="shrink-0 border-t border-border bg-card px-6 py-3 flex items-center justify-end gap-3">
          <span className="mr-auto text-sm text-muted-foreground flex items-center gap-1.5">
            <Clock className="h-4 w-4" />
            Unsaved changes
          </span>
          <Button variant="outline" size="sm" onClick={handleDiscard} disabled={isSaving}>
            Discard
          </Button>
          <Button
            size="sm"
            onClick={handleSave}
            disabled={isSaving}
            className="bg-brand-primary hover:bg-brand-primary-hover"
          >
            {isSaving ? <Loader2 className="h-4 w-4 mr-1 animate-spin" /> : <CheckCircle2 className="h-4 w-4 mr-1" />}
            Save Changes
          </Button>
        </div>
      )}

      <PoReceivingDialog
        open={receivingOpen}
        onOpenChange={setReceivingOpen}
        poId={order.id}
        items={items}
        isTourSample={order.is_tour_sample}
        onSaved={() => {
          onUpdated?.();
          appToast.success('Receiving updated');
        }}
      />

      {order.invoice_id && !isSnapshot ? (
        <AccountInvoiceDialog
          invoiceId={order.invoice_id}
          accountId={order.account_id}
          accountName={accounts.find((a) => a.id === order.account_id)?.name ?? null}
          linkedOrderNumber={order.po_number}
          open={invoiceDialogOpen}
          onOpenChange={setInvoiceDialogOpen}
          showOrderSummary={false}
        />
      ) : null}

      {order.invoice_id ? (
        <>
          <InvoiceConfirmDialog
            open={confirmInvoiceOpen}
            onOpenChange={setConfirmInvoiceOpen}
            onConfirm={handleConfirmInvoice}
            isConfirming={isConfirmingInvoice}
            extraDescription="Confirming will lock this purchase order and post the payable to the supplier account."
          />
          <InvoiceVoidDialog
            open={voidInvoiceOpen}
            onOpenChange={setVoidInvoiceOpen}
            onVoid={handleVoidInvoice}
            isVoiding={isVoidingInvoice}
            extraWarning="The linked purchase order will become editable again and all order approvals will be cleared."
          />
        </>
      ) : null}

      <EditPurchaseOrderItemsDialog
        open={editItemsOpen}
        onOpenChange={handleEditItemsOpenChange}
        poId={order.id}
        items={items}
        focusLineId={editItemsFocusLineId}
        onSaved={onUpdated}
      />

      <VoidPurchaseOrderDialog
        open={voidPoOpen}
        onOpenChange={setVoidPoOpen}
        onVoid={handleVoidPurchaseOrder}
        isVoiding={isVoidingPo}
        poNumber={order.po_number}
        hasConfirmedInvoice={linkedInvoiceStatus === 'confirmed'}
        hasDraftInvoice={linkedInvoiceStatus === 'draft'}
        hasPostedReceiving={totalReceived > 0}
        isOrderComplete={isPoCompleted}
      />

      <ManagePoApprovalsDialog
        open={manageApprovalsOpen}
        onOpenChange={setManageApprovalsOpen}
        approvers={approvers}
        assignableMembers={assignableMembers}
        requiredApprovals={draft.required_approvals}
        onRequiredApprovalsChange={(value) => patch({ required_approvals: value })}
        onAddApprover={handleAddApprover}
        onRemoveApprover={handleRemoveApprover}
        initialsOf={initialsOf}
        avatarColor={avatarColor}
      />

      <PoItemPurchaseHistoryDialog
        open={itemHistoryOpen}
        onOpenChange={setItemHistoryOpen}
        itemId={itemHistoryItemId}
        itemName={itemHistoryItemName}
        itemUnit={itemHistoryItemUnit}
        excludePurchaseOrderId={order.id}
        onSelectPurchaseOrder={handleItemHistorySelectPurchaseOrder}
      />

      <PoOrderInsightDialog
        open={insightDialogOpen}
        onOpenChange={setInsightDialogOpen}
        purchaseOrderId={insightDialogPoId}
      />

      <AccountViewDialog
        accountId={accountViewId}
        open={accountViewOpen}
        onOpenChange={handleAccountViewOpenChange}
        accountName={accountViewName}
        highlightContext={accountViewHighlight}
      />

      <Dialog
        open={unconfirmWarningOpen}
        onOpenChange={(open) => {
          setUnconfirmWarningOpen(open);
          if (!open) setPendingUnconfirmSection(null);
        }}
      >
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Unconfirm section?</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">
            All current order approvals will be withdrawn. Approvers must approve the order again
            after sections are re-confirmed.
          </p>
          {linkedInvoiceStatus === 'draft' && (
            <p className="text-sm text-muted-foreground">
              The linked draft invoice will be deleted. Re-confirming sections generates a new
              draft.
            </p>
          )}
          <DialogFooter className="gap-2 sm:gap-0">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setUnconfirmWarningOpen(false);
                setPendingUnconfirmSection(null);
              }}
            >
              Cancel
            </Button>
            <Button type="button" onClick={handleConfirmSectionUnconfirm}>
              Unconfirm
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default PurchaseOrderDetailPanel;
