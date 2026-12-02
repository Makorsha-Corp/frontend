import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useAppDispatch } from '@/app/hooks';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { StepNumberInput } from '@/components/ui/step-number-input';
import {
  useAddWorkOrderApproverMutation,
  useAddWorkOrderItemMutation,
  useCreateWorkOrderProgramMutation,
  useCreateWorkOrderSheetEntryMutation,
  useGetWorkOrderApproversQuery,
  useGetWorkOrderByIdQuery,
  useGetWorkOrderItemsQuery,
  useRemoveWorkOrderApproverMutation,
  useRemoveWorkOrderItemMutation,
  useUpdateWorkOrderMutation,
  useUpdateWorkOrderItemMutation,
} from '@/features/workOrders/workOrdersApi';
import {
  useCreateWorkOrderTemplateMutation,
  workOrderTemplatesApi,
} from '@/features/workOrderTemplates/workOrderTemplatesApi';
import type { Machine } from '@/types/machine';
import type { WorkOrderType } from '@/types/workOrderType';
import type { Item } from '@/types/item';
import type { WorkOrderTemplate, WorkOrderTemplateItem, WorkOrderTemplateApprover } from '@/types/workOrderTemplate';
import type { Account } from '@/types/account';
import type { WorkspaceMember } from '@/types/workspace';
import type {
  WorkOrderItemActionType,
  WorkOrderItemSourceType,
  WorkOrderPriority,
} from '@/types/workOrder';
import {
  WORK_ORDER_ITEM_ACTION_OPTIONS,
  WORK_ORDER_ITEM_ACTION_EXPLAINER,
  WORK_ORDER_PRIORITIES,
  priorityLabel,
  workOrderItemActionLabel,
} from '@/pages/newpages/orders/workOrderConstants';
import { ChevronDown, ChevronRight, Loader2, Package, Plus, Receipt, Trash2, Wrench } from 'lucide-react';
import { OptionalPanelSummaryButton } from './OptionalPanelSummaryButton';
import { format, parseISO, startOfDay } from 'date-fns';
import { appToast } from '@/lib/appToast';
import WorkerNamesInput from '@/components/newcomponents/customui/orders/WorkerNamesInput';
import MachineSelectorDialog from '@/components/newcomponents/customui/MachineSelectorDialog';
import { MachineSelectSummaryButton } from '@/components/newcomponents/customui/MachineSelectSummaryButton';
import ItemSelectorDialog, { type ItemSelection } from '@/components/newcomponents/customui/ItemSelectorDialog';
import { ItemSelectSummaryButton } from '@/components/newcomponents/customui/ItemSelectSummaryButton';
import WorkOrderTemplateSelector from './WorkOrderTemplateSelector';
import WorkProgramSummaryStrip from './WorkProgramSummaryStrip';
import ManageWoApprovalsDialog from './ManageWoApprovalsDialog';
import { draftApproversFromUserIds } from './transferOrderApprovals';
import { cn } from '@/lib/utils';
import type { WorkOrder } from '@/types/workOrder';
import { workOrderEntryErrorMessage } from '@/pages/newpages/orders/workOrderEntryFeedback';
import { findOpenWorkOrderSlotConflict } from '@/pages/newpages/orders/workOrderSlotConflict';
import { resolveWorkOrderWindow } from '@/pages/newpages/orders/workOrderWindow';
import {
  durationMinutesFromWindow,
  mergeWorkWhenDate,
  utcInstantToWorkWhen,
  workWhenClock,
  workWhenDate,
} from '@/pages/newpages/orders/workOrderWhen';
import WorkWhenPicker from '@/components/newcomponents/customui/WorkWhenPicker';
import { useMillTimezone } from '@/hooks/useMillTimezone';
import { WorkOrderSlotConflictDialog } from '@/components/newcomponents/customui/orders/WorkOrderSlotConflictDialog';
import {
  buildMachineQtyMap,
  buildStorageQtyMap,
  computeWorkOrderStockShortfalls,
} from '@/pages/newpages/orders/workOrderStockShortfall';
import { WorkOrderStockShortfallDialog } from '@/components/newcomponents/customui/orders/WorkOrderStockShortfallDialog';
import { useGetInventoryListQuery } from '@/features/inventory/inventoryApi';
import { useGetMachineItemsQuery } from '@/features/machineItems/machineItemsApi';
import DatePickerField from '@/components/newcomponents/customui/DatePickerField';
import {
  RecurrenceCadenceField,
  recurrenceRowControlClassName,
  type WorkOrderRecurrenceCadenceValue,
} from '@/components/newcomponents/customui/orders/RecurrenceCadenceField';
import { DEFAULT_RECURRENCE_CADENCE } from '@/pages/newpages/orders/workOrderRecurrenceCadence';
import { HoverCard, HoverCardContent, HoverCardPortal, HoverCardTrigger } from '@/components/ui/hover-card';
import {
  defaultRecurrenceEndDate,
  RECURRENCE_END_RANGE_HINT,
  validateRecurrenceSpan,
} from '@/pages/newpages/orders/workOrderTemplateLabels';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { listPlannedRecurrenceDates } from '@/pages/newpages/orders/workOrderRecurrenceDates';
import LineItemCommitCheckButton, {
  partDraftHintText,
} from '@/components/newcomponents/customui/orders/LineItemCommitCheckButton';
import {
  handleUnaddedItemDraftOnSubmit,
  hasUncommittedPartDraft,
  useLineItemAddButtonHighlight,
} from '@/components/newcomponents/customui/orders/useLineItemAddButtonHighlight';
import { HELP_GUIDE_TOUR_ID } from '@/features/helpGuides/helpGuideTourIds';
import {
  HELP_GUIDE_WORK_CREATE_DONE_EVENT,
  HELP_GUIDE_TOUR_WORK_FOOTER_AUTOFILL_EVENT,
  HELP_GUIDE_TOUR_WORK_CREATE_AUTOFILL_EVENT,
  HELP_GUIDE_TOUR_WORK_DATE_READY_EVENT,
  HELP_GUIDE_TOUR_WORK_MACHINE_READY_EVENT,
  HELP_GUIDE_TOUR_WORK_TYPE_READY_EVENT,
  HELP_GUIDE_TOUR_WORK_WORKERS_READY_EVENT,
  HELP_GUIDE_TOUR_WORK_RECURRING_READY_EVENT,
  HELP_GUIDE_TOUR_WORK_RECURRING_CLICK_EVENT,
  HELP_GUIDE_WORK_ORDER_SUBMIT_EVENT,
  useHelpGuideTourActive,
  type WorkTourCreateAutofillPhase,
} from '@/features/helpGuides/helpGuideSession';
import {
  WORK_TOUR_FAKE_MACHINE_ID,
  type WorkTourCreateConfig,
} from '@/features/helpGuides/workTourCreateSeed';
import { workTourRecurrenceEndIso } from '@/features/helpGuides/workTourDates';
import { WORK_TOUR_PRESET } from '@/features/helpGuides/workTourPreset';

const FOOTER_TEMPLATE_HINT =
  'Templates prefill row defaults. Turn on Recurring on the row to schedule a series (with or without a template).';

interface PartLineDraft {
  key: string;
  woItemId?: number;
  itemId: string;
  quantity: string;
  actionType: WorkOrderItemActionType;
  sourceType: WorkOrderItemSourceType;
  sourceMachineId?: number;
  replacedItemId: string;
}

const makeKey = () => `${Date.now()}-${Math.random().toString(36).slice(2)}`;

const emptyPartLine = (): PartLineDraft => ({
  key: makeKey(),
  itemId: '',
  quantity: '1',
  actionType: 'CONSUME',
  sourceType: 'storage',
  replacedItemId: '',
});

const emptyFooterPartDraft = () => ({
  itemId: '',
  quantity: '1',
  replacedItemId: '',
  sourceType: 'storage' as WorkOrderItemSourceType,
  sourceMachineId: undefined as number | undefined,
});

function formatItemDisplayLabel(selection: ItemSelection): string {
  const base = selection.itemUnit
    ? `${selection.itemName} (${selection.itemUnit})`
    : selection.itemName;
  if (
    (selection.selectionSource === 'storage' || selection.selectionSource === 'machine') &&
    selection.availableQty != null
  ) {
    return `${base} · ${selection.availableQty} on hand`;
  }
  return base;
}

function partSourceLabel(sourceType: WorkOrderItemSourceType): string {
  return sourceType === 'machine' ? 'machine stock' : 'storage';
}

export interface SheetMaintenanceEntryFormProps {
  sheetDate: string;
  factoryId: number | null;
  sectionId: number | null;
  machines: Machine[];
  workOrderTypes: WorkOrderType[];
  partItems: Item[];
  templates: WorkOrderTemplate[];
  accounts: Account[];
  members: WorkspaceMember[];
  defaultMachineId?: number | null;
  mode?: 'create' | 'edit';
  workOrderId?: number;
  embedded?: boolean;
  layout?: 'dialog' | 'footer';
  showFooterHeader?: boolean;
  disabled?: boolean;
  showWorkDate?: boolean;
  submitLabel?: string;
  slotCheckOrders?: WorkOrder[];
  onSuccess?: () => void;
  onCancel?: () => void;
  tourCreateConfig?: WorkTourCreateConfig | null;
}

const SheetMaintenanceEntryForm: React.FC<SheetMaintenanceEntryFormProps> = ({
  sheetDate,
  factoryId,
  sectionId,
  machines,
  workOrderTypes,
  partItems,
  templates,
  accounts,
  members,
  defaultMachineId,
  mode = 'create',
  workOrderId,
  embedded = false,
  layout = 'dialog',
  showFooterHeader = true,
  disabled = false,
  showWorkDate = false,
  submitLabel,
  slotCheckOrders,
  onSuccess,
  onCancel,
  tourCreateConfig = null,
}) => {
  const dispatch = useAppDispatch();
  const [machineId, setMachineId] = useState('');
  const [workWhen, setWorkWhen] = useState(sheetDate);
  const [durationMinutes, setDurationMinutes] = useState('');
  const millTimezone = useMillTimezone();
  const [machinePickerOpen, setMachinePickerOpen] = useState(false);
  const [worksTypeId, setWorksTypeId] = useState('');
  const [workers, setWorkers] = useState('');
  const [remarks, setRemarks] = useState('');
  const [partsOpen, setPartsOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [partsOverlayOpen, setPartsOverlayOpen] = useState(false);
  const [moreOverlayOpen, setMoreOverlayOpen] = useState(false);
  const [lines, setLines] = useState<PartLineDraft[]>(() =>
    layout === 'footer' ? [] : [emptyPartLine()],
  );
  const [partsActionType, setPartsActionType] = useState<WorkOrderItemActionType>('CONSUME');
  /** Footer-only: explicit "no parts this visit" vs picking an action before adding lines. */
  const [footerPartsIntent, setFooterPartsIntent] = useState<'none' | WorkOrderItemActionType>('none');
  const [partDraft, setPartDraft] = useState(emptyFooterPartDraft);
  const [addHintOpen, setAddHintOpen] = useState(false);
  const [unaddedHintOpen, setUnaddedHintOpen] = useState(false);
  const {
    addButtonHighlighted,
    pulseAddButtonHighlight,
    dismissAddButtonHighlight,
  } = useLineItemAddButtonHighlight();
  const [itemPickerOpen, setItemPickerOpen] = useState(false);
  const [itemPickerTarget, setItemPickerTarget] = useState<'item' | 'replaced'>('item');
  const [itemLabels, setItemLabels] = useState<Record<string, string>>({});

  const [selectedTemplateId, setSelectedTemplateId] = useState('');
  const [recurringEnabled, setRecurringEnabled] = useState(false);
  const [recurrenceCadence, setRecurrenceCadence] =
    useState<WorkOrderRecurrenceCadenceValue>(DEFAULT_RECURRENCE_CADENCE);
  const [recurrenceEndDate, setRecurrenceEndDate] = useState('');
  const [priority, setPriority] = useState<WorkOrderPriority>('MEDIUM');
  const [billTo, setBillTo] = useState<'internal' | 'external'>('internal');
  const [accountId, setAccountId] = useState('');
  const [hasMiscCost, setHasMiscCost] = useState<'no' | 'yes'>('no');
  const [cost, setCost] = useState('');
  const [approverUserIds, setApproverUserIds] = useState<number[]>([]);
  const [manageApprovalsOpen, setManageApprovalsOpen] = useState(false);

  const isEdit = mode === 'edit' && workOrderId != null;
  const tourCreateMode = Boolean(tourCreateConfig && layout === 'footer' && !isEdit);
  const workTourActive = useHelpGuideTourActive([HELP_GUIDE_TOUR_ID.workOrders]);
  const tourCreateSeedAppliedRef = useRef(false);
  const tourMachineAdvanceEmittedRef = useRef(false);
  const tourTypeAdvanceEmittedRef = useRef(false);
  const templateLocked = Boolean(selectedTemplateId) && !isEdit;

  const { data: editOrder } = useGetWorkOrderByIdQuery(workOrderId!, { skip: !isEdit });
  const { data: editItems = [] } = useGetWorkOrderItemsQuery(workOrderId!, { skip: !isEdit });
  const { data: editApproversData } = useGetWorkOrderApproversQuery(workOrderId!, { skip: !isEdit });

  const [submitEntry, { isLoading: isCreating }] = useCreateWorkOrderSheetEntryMutation();
  const [createProgram, { isLoading: isCreatingProgram }] = useCreateWorkOrderProgramMutation();
  const [updateOrder, { isLoading: isUpdating }] = useUpdateWorkOrderMutation();
  const [addItem] = useAddWorkOrderItemMutation();
  const [updateItem] = useUpdateWorkOrderItemMutation();
  const [removeItem] = useRemoveWorkOrderItemMutation();
  const [addApprover] = useAddWorkOrderApproverMutation();
  const [removeApprover] = useRemoveWorkOrderApproverMutation();
  const [createTemplate] = useCreateWorkOrderTemplateMutation();
  const [loadingTemplateId, setLoadingTemplateId] = useState<number | null>(null);
  const [prefilled, setPrefilled] = useState(false);
  const footerActionBarRef = useRef<HTMLDivElement>(null);

  const isLoading = isCreating || isCreatingProgram || isUpdating;

  const machinesInScope = useMemo(() => {
    if (sectionId) return machines.filter((m) => m.factory_section_id === sectionId);
    return machines;
  }, [machines, sectionId]);

  const activeMembers = useMemo(
    () => members.filter((m) => m.status === 'active'),
    [members],
  );

  const assignableApproverMembers = useMemo(
    () => activeMembers.filter((m) => !approverUserIds.includes(m.user_id)),
    [activeMembers, approverUserIds],
  );

  const draftApprovers = useMemo(
    () => draftApproversFromUserIds(approverUserIds, activeMembers),
    [approverUserIds, activeMembers],
  );

  const resolvedMachineId = machineId ? Number(machineId) : null;

  const inventoryPartLinesForStock = useMemo(
    () =>
      lines.filter(
        (l) =>
          l.itemId &&
          Number(l.quantity) > 0 &&
          (l.actionType !== 'REPLACE' || l.replacedItemId),
      ),
    [lines],
  );

  const machineIdsForStock = useMemo(() => {
    const ids = new Set<number>();
    if (resolvedMachineId) ids.add(resolvedMachineId);
    for (const line of inventoryPartLinesForStock) {
      if (line.sourceType === 'machine') {
        ids.add(line.sourceMachineId ?? resolvedMachineId ?? 0);
      }
    }
    ids.delete(0);
    return [...ids].sort((a, b) => a - b);
  }, [inventoryPartLinesForStock, resolvedMachineId]);

  const stockMachineId0 = machineIdsForStock[0];
  const stockMachineId1 = machineIdsForStock[1];
  const stockMachineId2 = machineIdsForStock[2];
  const stockMachineId3 = machineIdsForStock[3];

  const { data: storageInventory = [] } = useGetInventoryListQuery(
    { factory_id: factoryId!, inventory_type: 'STORAGE', limit: 500 },
    { skip: !factoryId },
  );
  const { data: stockMachineItems0 = [] } = useGetMachineItemsQuery(
    { machine_id: stockMachineId0!, limit: 500 },
    { skip: !stockMachineId0 },
  );
  const { data: stockMachineItems1 = [] } = useGetMachineItemsQuery(
    { machine_id: stockMachineId1!, limit: 500 },
    { skip: !stockMachineId1 },
  );
  const { data: stockMachineItems2 = [] } = useGetMachineItemsQuery(
    { machine_id: stockMachineId2!, limit: 500 },
    { skip: !stockMachineId2 },
  );
  const { data: stockMachineItems3 = [] } = useGetMachineItemsQuery(
    { machine_id: stockMachineId3!, limit: 500 },
    { skip: !stockMachineId3 },
  );

  const selectedMachine = useMemo(
    () => machinesInScope.find((m) => String(m.id) === machineId) ?? machines.find((m) => String(m.id) === machineId),
    [machines, machinesInScope, machineId],
  );

  useEffect(() => {
    if (defaultMachineId) setMachineId(String(defaultMachineId));
  }, [defaultMachineId]);

  useEffect(() => {
    if (isEdit) return;
    if (showWorkDate) {
      setWorkWhen((prev) => mergeWorkWhenDate(prev, sheetDate));
      return;
    }
    setWorkWhen((prev) => mergeWorkWhenDate(prev, sheetDate));
  }, [sheetDate, isEdit, showWorkDate]);

  useEffect(() => {
    if (!isEdit || !editOrder || prefilled) return;
    setMachineId(editOrder.machine_id ? String(editOrder.machine_id) : '');
    setWorksTypeId(String(editOrder.work_order_type_id));
    setWorkers(editOrder.assigned_to ?? '');
    setRemarks(editOrder.description ?? '');
    setPriority(editOrder.priority);
    if (editOrder.account_id) {
      setBillTo('external');
      setAccountId(String(editOrder.account_id));
      setHasMiscCost('no');
      setCost('');
    } else if (editOrder.cost != null && Number(editOrder.cost) > 0) {
      setBillTo('internal');
      setAccountId('');
      setHasMiscCost('yes');
      setCost(String(editOrder.cost));
    } else {
      setBillTo('internal');
      setAccountId('');
      setHasMiscCost('no');
      setCost('');
    }
    if (editOrder.work_order_template_id) {
      setSelectedTemplateId(String(editOrder.work_order_template_id));
    }
    const plannedDate = editOrder.planned_date ?? sheetDate;
    if (editOrder.planned_start_at) {
      setWorkWhen(utcInstantToWorkWhen(editOrder.planned_start_at, millTimezone));
      if (editOrder.planned_end_at) {
        setDurationMinutes(
          durationMinutesFromWindow(
            editOrder.planned_start_at,
            editOrder.planned_end_at,
            plannedDate,
            millTimezone,
          ),
        );
      }
    } else {
      setWorkWhen(plannedDate);
      setDurationMinutes('');
    }
    if (editItems.length > 0) {
      setPartsOpen(true);
      setPartsActionType(editItems[0].action_type);
      setLines(
        editItems.map((item) => ({
          key: makeKey(),
          woItemId: item.id,
          itemId: String(item.item_id),
          quantity: String(item.quantity),
          actionType: item.action_type,
          sourceType: item.source_location_type ?? 'storage',
          sourceMachineId:
            item.source_location_type === 'machine' ? item.source_location_id ?? undefined : undefined,
          replacedItemId: item.replaced_item_id ? String(item.replaced_item_id) : '',
        })),
      );
    }
    const approverIds = editApproversData?.approvers.map((a) => a.user_id) ?? [];
    setApproverUserIds(approverIds);
    if (
      editOrder.priority !== 'MEDIUM' ||
      editOrder.account_id ||
      (editOrder.cost != null && Number(editOrder.cost) > 0) ||
      approverIds.length > 0
    ) {
      setMoreOpen(true);
    }
    setPrefilled(true);
  }, [isEdit, editOrder, editItems, editApproversData, prefilled, millTimezone, sheetDate]);

  useEffect(() => {
    if (!isEdit) setPrefilled(false);
  }, [isEdit, workOrderId]);

  useEffect(() => {
    if (!worksTypeId && workOrderTypes.length > 0) {
      setWorksTypeId(String(workOrderTypes[0].id));
    }
  }, [workOrderTypes, worksTypeId]);

  const isFooterLayout = layout === 'footer';

  useEffect(() => {
    if (!tourCreateConfig || !tourCreateMode) return;
    if (tourCreateSeedAppliedRef.current) return;
    tourCreateSeedAppliedRef.current = true;
    setMachineId(String(tourCreateConfig.machineId));
    setWorksTypeId(String(tourCreateConfig.workOrderTypeId));
    setWorkWhen(tourCreateConfig.workWhen);
    setRemarks(tourCreateConfig.remarks);
    tourMachineAdvanceEmittedRef.current = false;
    tourTypeAdvanceEmittedRef.current = false;
  }, [tourCreateConfig, tourCreateMode]);

  useEffect(() => {
    if (!tourCreateMode) tourCreateSeedAppliedRef.current = false;
  }, [tourCreateMode]);

  useEffect(() => {
    const hide = tourCreateMode && machinePickerOpen;
    document.body.classList.toggle('help-guide-hide-driver-popover', hide);
    return () => document.body.classList.remove('help-guide-hide-driver-popover');
  }, [tourCreateMode, machinePickerOpen]);

  useEffect(() => {
    if (!tourCreateMode || !workTourActive || !tourCreateConfig) return;
    const onAutofill = () => {
      tourMachineAdvanceEmittedRef.current = true;
      tourTypeAdvanceEmittedRef.current = true;
      setMachineId(String(tourCreateConfig.machineId));
      setWorksTypeId(String(tourCreateConfig.workOrderTypeId));
      setWorkWhen(tourCreateConfig.workWhen);
      setRemarks(tourCreateConfig.remarks);
    };
    window.addEventListener(HELP_GUIDE_TOUR_WORK_FOOTER_AUTOFILL_EVENT, onAutofill);
    return () => window.removeEventListener(HELP_GUIDE_TOUR_WORK_FOOTER_AUTOFILL_EVENT, onAutofill);
  }, [tourCreateMode, workTourActive, tourCreateConfig]);

  useEffect(() => {
    if (!tourCreateMode || !workTourActive || !tourCreateConfig) return;
    if (tourMachineAdvanceEmittedRef.current) return;
    if (machineId !== String(tourCreateConfig.machineId)) return;
    tourMachineAdvanceEmittedRef.current = true;
    window.dispatchEvent(new CustomEvent(HELP_GUIDE_TOUR_WORK_MACHINE_READY_EVENT));
  }, [machineId, tourCreateMode, workTourActive, tourCreateConfig]);

  useEffect(() => {
    if (!tourCreateMode || !workTourActive || !tourCreateConfig) return;
    if (tourTypeAdvanceEmittedRef.current) return;
    if (worksTypeId !== String(tourCreateConfig.workOrderTypeId)) return;
    tourTypeAdvanceEmittedRef.current = true;
    window.dispatchEvent(new CustomEvent(HELP_GUIDE_TOUR_WORK_TYPE_READY_EVENT));
  }, [worksTypeId, tourCreateMode, workTourActive, tourCreateConfig]);

  const applyTourRecurringCadence = useCallback(() => {
    if (!tourCreateConfig) return;
    const startIso = workWhenDate(tourCreateConfig.workWhen);
    setRecurringEnabled(true);
    setRecurrenceCadence(DEFAULT_RECURRENCE_CADENCE);
    setRecurrenceEndDate(workTourRecurrenceEndIso(startIso));
  }, [tourCreateConfig]);

  useEffect(() => {
    if (!tourCreateMode || !workTourActive || !tourCreateConfig) return;
    const onCreateAutofill = (event: Event) => {
      const phase = (event as CustomEvent<{ phase: WorkTourCreateAutofillPhase }>).detail?.phase;
      if (phase === 'machine') {
        setMachineId(String(tourCreateConfig.machineId));
        tourMachineAdvanceEmittedRef.current = true;
        window.dispatchEvent(new CustomEvent(HELP_GUIDE_TOUR_WORK_MACHINE_READY_EVENT));
      }
      if (phase === 'type') {
        setWorksTypeId(String(tourCreateConfig.workOrderTypeId));
        tourTypeAdvanceEmittedRef.current = true;
        window.dispatchEvent(new CustomEvent(HELP_GUIDE_TOUR_WORK_TYPE_READY_EVENT));
      }
      if (phase === 'workers') {
        setWorkers(tourCreateConfig.workers);
        window.dispatchEvent(new CustomEvent(HELP_GUIDE_TOUR_WORK_WORKERS_READY_EVENT));
      }
      if (phase === 'date') {
        setWorkWhen(tourCreateConfig.workWhen);
        window.dispatchEvent(new CustomEvent(HELP_GUIDE_TOUR_WORK_DATE_READY_EVENT));
      }
      if (phase === 'recurring') {
        applyTourRecurringCadence();
        window.dispatchEvent(new CustomEvent(HELP_GUIDE_TOUR_WORK_RECURRING_READY_EVENT));
      }
    };
    window.addEventListener(HELP_GUIDE_TOUR_WORK_CREATE_AUTOFILL_EVENT, onCreateAutofill);
    return () => window.removeEventListener(HELP_GUIDE_TOUR_WORK_CREATE_AUTOFILL_EVENT, onCreateAutofill);
  }, [tourCreateMode, workTourActive, tourCreateConfig, applyTourRecurringCadence]);

  const entryStartDate = workWhenDate(workWhen);
  const workClock = workWhenClock(workWhen);
  const timingPickerInWorkDateRow = showWorkDate && !isEdit;

  const resolvedWindow = useMemo(() => {
    try {
      const window = resolveWorkOrderWindow({
        plannedDate: entryStartDate,
        plannedStartTime: workClock,
        durationMinutes: durationMinutes ? Number(durationMinutes) : null,
        timeZone: millTimezone,
      });
      return {
        start: window.start?.toISOString() ?? null,
        end: window.end?.toISOString() ?? null,
        error: null as string | null,
      };
    } catch (error) {
      return {
        start: null,
        end: null,
        error: error instanceof Error ? error.message : 'Invalid window',
      };
    }
  }, [entryStartDate, workClock, durationMinutes, millTimezone]);

  const slotConflict = useMemo(() => {
    if (!slotCheckOrders?.length || !machineId || !worksTypeId || resolvedWindow.error) return null;
    return findOpenWorkOrderSlotConflict({
      orders: slotCheckOrders,
      machineId: Number(machineId),
      workOrderTypeId: Number(worksTypeId),
      plannedDate: entryStartDate,
      candidateStart: resolvedWindow.start,
      candidateEnd: resolvedWindow.end,
      timeZone: millTimezone,
      excludeWorkOrderId: isEdit ? workOrderId : undefined,
    });
  }, [slotCheckOrders, machineId, worksTypeId, entryStartDate, isEdit, workOrderId, resolvedWindow, millTimezone]);

  const [slotConflictDialogOpen, setSlotConflictDialogOpen] = useState(false);
  const bypassSlotConflictRef = useRef(false);
  const [stockShortfallDialogOpen, setStockShortfallDialogOpen] = useState(false);
  const bypassStockShortfallRef = useRef(false);

  const selectedTemplate = useMemo(
    () => templates.find((t) => String(t.id) === selectedTemplateId) ?? null,
    [templates, selectedTemplateId],
  );

  const showRecurrenceRange = Boolean(recurringEnabled && !isEdit);
  const activeRecurrenceType = recurrenceCadence.cadence;
  const activeRecurrenceIntervalDays =
    recurrenceCadence.cadence === 'custom' ? recurrenceCadence.intervalDays : undefined;

  useEffect(() => {
    if (!showRecurrenceRange || !entryStartDate) return;
    setRecurrenceEndDate((prev) => {
      if (prev) return prev;
      return defaultRecurrenceEndDate(entryStartDate, activeRecurrenceType);
    });
  }, [showRecurrenceRange, entryStartDate, activeRecurrenceType]);

  const machineLockedFromTemplate = Boolean(
    templateLocked && selectedTemplate?.default_machine_id,
  );

  const plannedRecurrenceDates = useMemo(() => {
    if (!showRecurrenceRange) return [];
    if (!entryStartDate || !recurrenceEndDate) return [];
    return listPlannedRecurrenceDates(
      entryStartDate,
      recurrenceEndDate,
      activeRecurrenceType,
      activeRecurrenceIntervalDays,
    );
  }, [
    showRecurrenceRange,
    entryStartDate,
    recurrenceEndDate,
    activeRecurrenceType,
    activeRecurrenceIntervalDays,
  ]);

  const recurrenceCalendarHighlights = useMemo(() => {
    const dates = new Set(plannedRecurrenceDates);
    if (showRecurrenceRange && entryStartDate) dates.add(entryStartDate);
    return [...dates];
  }, [plannedRecurrenceDates, showRecurrenceRange, entryStartDate]);

  const stockOccurrenceCount = useMemo(() => {
    if (showRecurrenceRange && entryStartDate && recurrenceEndDate) {
      const dates = listPlannedRecurrenceDates(
        entryStartDate,
        recurrenceEndDate,
        activeRecurrenceType,
        activeRecurrenceIntervalDays,
      );
      return dates.length > 0 ? dates.length : 1;
    }
    return 1;
  }, [
    showRecurrenceRange,
    entryStartDate,
    recurrenceEndDate,
    activeRecurrenceType,
    activeRecurrenceIntervalDays,
  ]);

  const stockShortfalls = useMemo(() => {
    if (!resolvedMachineId || inventoryPartLinesForStock.length === 0) return [];

    const machineRows = [
      ...stockMachineItems0.map((row) => ({ ...row, machine_id: stockMachineId0! })),
      ...stockMachineItems1.map((row) => ({ ...row, machine_id: stockMachineId1! })),
      ...stockMachineItems2.map((row) => ({ ...row, machine_id: stockMachineId2! })),
      ...stockMachineItems3.map((row) => ({ ...row, machine_id: stockMachineId3! })),
    ];

    const itemNameById = new Map<number, string>();
    for (const item of partItems) itemNameById.set(item.id, item.name);
    for (const [id, label] of Object.entries(itemLabels)) {
      const numericId = Number(id);
      if (numericId) itemNameById.set(numericId, label.split(' · ')[0] ?? label);
    }

    const machineLabelById = new Map<number, string>();
    for (const machine of machines) {
      machineLabelById.set(machine.id, machine.name);
    }

    return computeWorkOrderStockShortfalls({
      lines: inventoryPartLinesForStock,
      occurrenceCount: stockOccurrenceCount,
      workOrderMachineId: resolvedMachineId,
      factoryId,
      snapshot: {
        storageByItemId: buildStorageQtyMap(storageInventory),
        machineByKey: buildMachineQtyMap(machineRows),
        storageSourceLabel: factoryId ? `Storage · Factory #${factoryId}` : 'Storage',
        machineLabelById,
        itemNameById,
      },
    });
  }, [
    resolvedMachineId,
    inventoryPartLinesForStock,
    stockOccurrenceCount,
    factoryId,
    storageInventory,
    stockMachineItems0,
    stockMachineItems1,
    stockMachineItems2,
    stockMachineItems3,
    stockMachineId0,
    stockMachineId1,
    stockMachineId2,
    stockMachineId3,
    partItems,
    itemLabels,
    machines,
  ]);

  const isRecurringStockContext = showRecurrenceRange && stockOccurrenceCount > 1;

  const isFutureWorkDate = useMemo(() => {
    if (!showWorkDate || isEdit) return false;
    try {
      return startOfDay(parseISO(workWhenDate(workWhen))) > startOfDay(new Date());
    } catch {
      return false;
    }
  }, [showWorkDate, isEdit, workWhen]);

  const isPastWorkDate = useMemo(() => {
    if (!showWorkDate || isEdit) return false;
    try {
      return startOfDay(parseISO(workWhenDate(workWhen))) < startOfDay(new Date());
    } catch {
      return false;
    }
  }, [showWorkDate, isEdit, workWhen]);

  useEffect(() => {
    if (!isPastWorkDate) return;
    setRecurringEnabled(false);
  }, [isPastWorkDate]);

  const addLine = () => setLines((prev) => [...prev, emptyPartLine()]);
  const removeLine = (key: string) => {
    if (isFooterLayout) {
      setLines((prev) => prev.filter((l) => l.key !== key));
      return;
    }
    setLines((prev) => (prev.length <= 1 ? prev : prev.filter((l) => l.key !== key)));
  };

  const resetParts = () => {
    setPartsOpen(false);
    if (isFooterLayout) {
      setLines([]);
      setPartsActionType('CONSUME');
      setFooterPartsIntent('none');
      setPartDraft(emptyFooterPartDraft());
      setItemLabels({});
    } else {
      setLines([emptyPartLine()]);
    }
  };

  const itemName = (id: string) =>
    itemLabels[id] ??
    (() => {
      const item = partItems.find((i) => String(i.id) === id);
      return item ? (item.unit ? `${item.name} (${item.unit})` : item.name) : `Item #${id}`;
    })();

  const openItemPicker = (target: 'item' | 'replaced') => {
    setItemPickerTarget(target);
    setItemPickerOpen(true);
  };

  const handleItemSelect = (selection: ItemSelection) => {
    const label = formatItemDisplayLabel(selection);
    const id = String(selection.itemId);
    setItemLabels((prev) => ({ ...prev, [id]: label }));
    if (itemPickerTarget === 'replaced') {
      setPartDraft((d) => ({ ...d, replacedItemId: id }));
    } else {
      const sourceType: WorkOrderItemSourceType =
        selection.selectionSource === 'machine' ? 'machine' : 'storage';
      setPartDraft((d) => ({
        ...d,
        itemId: id,
        sourceType,
        sourceMachineId: selection.machineId,
      }));
    }
  };

  const footerPartDraftValid =
    Boolean(partDraft.itemId) &&
    Number(partDraft.quantity) > 0 &&
    (partsActionType !== 'REPLACE' || Boolean(partDraft.replacedItemId));

  const hasUnaddedPartDraft = useMemo(
    () => hasUncommittedPartDraft(partDraft),
    [partDraft],
  );

  useEffect(() => {
    if (footerPartDraftValid) setAddHintOpen(false);
  }, [footerPartDraftValid]);

  useEffect(() => {
    if (!hasUnaddedPartDraft) {
      setUnaddedHintOpen(false);
      dismissAddButtonHighlight();
    }
  }, [hasUnaddedPartDraft, dismissAddButtonHighlight]);

  const commitFooterPart = () => {
    setLines((prev) => [
      ...prev,
      {
        key: makeKey(),
        itemId: partDraft.itemId,
        quantity: partDraft.quantity,
        actionType: partsActionType,
        sourceType: partDraft.sourceType,
        sourceMachineId: partDraft.sourceMachineId,
        replacedItemId: partDraft.replacedItemId,
      },
    ]);
    setPartDraft(emptyFooterPartDraft());
    setAddHintOpen(false);
    setUnaddedHintOpen(false);
    dismissAddButtonHighlight();
  };

  const handleCommitFooterPartClick = () => {
    if (!footerPartDraftValid) {
      setAddHintOpen(true);
      return;
    }
    commitFooterPart();
  };

  const mapPartLineToApi = (line: PartLineDraft, mid: number) => {
    const actionType = line.actionType;
    const sourceType = line.sourceType;
    return {
      item_id: Number(line.itemId),
      quantity: Number(line.quantity),
      action_type: actionType,
      source_location_type: sourceType,
      source_location_id:
        sourceType === 'machine' ? (line.sourceMachineId ?? mid) : factoryId ?? undefined,
      replaced_item_id: actionType === 'REPLACE' ? Number(line.replacedItemId) : undefined,
    };
  };

  const syncEditItems = async (woId: number, mid: number) => {
    const hasPartsToSync = partsOpen || (isFooterLayout && lines.some((l) => l.itemId));
    if (!hasPartsToSync) return;

    const validLines = lines.filter(
      (l) =>
        l.itemId &&
        Number(l.quantity) > 0 &&
        (l.actionType !== 'REPLACE' || l.replacedItemId),
    );
    const keptWoItemIds = new Set(
      validLines.map((l) => l.woItemId).filter((id): id is number => id != null),
    );
    for (const existing of editItems) {
      if (!keptWoItemIds.has(existing.id)) {
        await removeItem({ woId, itemId: existing.id }).unwrap();
      }
    }
    for (const line of validLines) {
      const api = mapPartLineToApi(line, mid);
      const payload = { ...api, uses_inventory: true };
      if (line.woItemId) {
        await updateItem({
          woId,
          itemId: line.woItemId,
          data: {
            quantity: Number(line.quantity),
            source_location_type: api.source_location_type,
            source_location_id: api.source_location_id,
          },
        }).unwrap();
      } else {
        await addItem({ woId, data: payload }).unwrap();
      }
    }
  };

  const buildApprovers = () => {
    if (approverUserIds.length === 0) return undefined;
    return approverUserIds.map((user_id) => ({ user_id }));
  };

  const handleAddApprover = (userId: number) => {
    setApproverUserIds((prev) => (prev.includes(userId) ? prev : [...prev, userId]));
  };

  const handleRemoveApprover = (userId: number) => {
    setApproverUserIds((prev) => prev.filter((id) => id !== userId));
  };

  const syncEditApprovers = async (woId: number) => {
    const existingIds = new Set(editApproversData?.approvers.map((a) => a.user_id) ?? []);
    const desiredIds = new Set(approverUserIds);
    for (const userId of approverUserIds) {
      if (!existingIds.has(userId)) {
        await addApprover({ woId, user_id: userId }).unwrap();
      }
    }
    for (const userId of existingIds) {
      if (!desiredIds.has(userId)) {
        await removeApprover({ woId, userId }).unwrap();
      }
    }
  };

  const validPartLines = useMemo(
    () =>
      lines.filter(
        (l) =>
          l.itemId &&
          Number(l.quantity) > 0 &&
          (l.actionType !== 'REPLACE' || l.replacedItemId),
      ),
    [lines],
  );

  const shouldSyncParts = partsOpen || (isFooterLayout && validPartLines.length > 0);

  const partsChipSummary = useMemo(() => {
    if (isFooterLayout && footerPartsIntent === 'none' && validPartLines.length === 0) {
      return '';
    }
    if (validPartLines.length === 0) {
      return workOrderItemActionLabel(partsActionType);
    }

    const resolveName = (id: string) => {
      const labeled = itemLabels[id];
      if (labeled) return labeled.split(' · ')[0] ?? labeled;
      const item = partItems.find((i) => String(i.id) === id);
      if (!item) return 'Item';
      return item.unit ? `${item.name} (${item.unit})` : item.name;
    };

    return validPartLines
      .map((line) => {
        const bits = [
          resolveName(line.itemId),
          workOrderItemActionLabel(line.actionType),
          line.quantity,
        ];
        if (line.actionType === 'REPLACE' && line.replacedItemId) {
          bits.push(`replaces ${resolveName(line.replacedItemId)}`);
        }
        return bits.join(' · ');
      })
      .join(' · ');
  }, [
    isFooterLayout,
    footerPartsIntent,
    partsActionType,
    validPartLines,
    itemLabels,
    partItems,
  ]);

  const partsIsEmpty =
    isFooterLayout && footerPartsIntent === 'none' && validPartLines.length === 0;

  const moreSummaryBits = useMemo(() => {
    const bits: string[] = [];
    if (priority !== 'MEDIUM') bits.push(priorityLabel(priority));
    if (billTo === 'external') {
      const acct = accounts.find((a) => String(a.id) === accountId);
      bits.push(acct ? acct.name : 'External vendor');
    } else if (hasMiscCost === 'yes' && Number(cost) > 0) {
      bits.push(`Misc ${cost}`);
    }
    if (approverUserIds.length > 0) {
      bits.push(`${approverUserIds.length} approver${approverUserIds.length === 1 ? '' : 's'}`);
    }
    return bits;
  }, [priority, billTo, accountId, accounts, hasMiscCost, cost, approverUserIds]);

  const isBillingDefault = moreSummaryBits.length === 0;
  const moreSummary = moreSummaryBits.join(' · ');

  const manualFieldsTouched = useMemo(() => {
    if (selectedTemplateId || isEdit) return false;
    const hasParts = isFooterLayout
      ? footerPartsIntent !== 'none' || validPartLines.length > 0
      : partsOpen && validPartLines.length > 0;
    const hasBilling =
      priority !== 'MEDIUM' ||
      billTo !== 'internal' ||
      hasMiscCost === 'yes' ||
      Boolean(accountId) ||
      Boolean(cost.trim()) ||
      approverUserIds.length > 0;
    return Boolean(workers.trim() || hasParts || hasBilling);
  }, [
    selectedTemplateId,
    isEdit,
    isFooterLayout,
    footerPartsIntent,
    validPartLines.length,
    partsOpen,
    workers,
    priority,
    billTo,
    hasMiscCost,
    accountId,
    cost,
    approverUserIds.length,
  ]);
  const templatePickerDisabled = manualFieldsTouched && !selectedTemplateId;

  useEffect(() => {
    if (!templateLocked) return;
    setPartsOverlayOpen(false);
    setMoreOverlayOpen(false);
  }, [templateLocked]);

  useEffect(() => {
    if (!machineLockedFromTemplate) return;
    setMachinePickerOpen(false);
  }, [machineLockedFromTemplate]);

  const closeFooterOverlays = () => {
    setPartsOverlayOpen(false);
    setMoreOverlayOpen(false);
  };

  const togglePartsOverlay = () => {
    if (partsOverlayOpen) {
      setPartsOverlayOpen(false);
      return;
    }
    setMoreOverlayOpen(false);
    setPartsOverlayOpen(true);
  };

  const toggleMoreOverlay = () => {
    if (moreOverlayOpen) {
      setMoreOverlayOpen(false);
      return;
    }
    setPartsOverlayOpen(false);
    setMoreOverlayOpen(true);
  };

  useEffect(() => {
    if (!isFooterLayout || (!partsOverlayOpen && !moreOverlayOpen)) return;

    const handlePointerDown = (event: MouseEvent) => {
      const target = event.target as Node;
      if (footerActionBarRef.current?.contains(target)) return;
      if (itemPickerOpen || manageApprovalsOpen || machinePickerOpen) return;
      closeFooterOverlays();
    };

    document.addEventListener('mousedown', handlePointerDown);
    return () => document.removeEventListener('mousedown', handlePointerDown);
  }, [
    isFooterLayout,
    partsOverlayOpen,
    moreOverlayOpen,
    itemPickerOpen,
    manageApprovalsOpen,
    machinePickerOpen,
  ]);

  const handleSubmit = async () => {
    const mid = Number(machineId);
    const typeId = Number(worksTypeId);
    if ((!mid || !typeId) && !(tourCreateConfig && tourCreateMode && workTourActive)) {
      appToast.error('Pick machine and works type');
      return;
    }
    if (tourCreateConfig && tourCreateMode && workTourActive) {
      const message = recurringEnabled
        ? 'Sample recurring program created — preview only'
        : 'Sample saved — preview only';
      appToast.success(message);
      onSuccess?.();
      window.dispatchEvent(
        new CustomEvent(HELP_GUIDE_WORK_CREATE_DONE_EVENT, {
          detail: { assignedTo: workers.trim() || undefined },
        }),
      );
      return;
    }
    if (billTo === 'external' && !accountId) {
      appToast.error('Pick a vendor account for external billing');
      return;
    }
    if (billTo === 'internal' && hasMiscCost === 'yes' && !(Number(cost) > 0)) {
      appToast.error('Enter a misc cost amount');
      return;
    }
    if (isFooterLayout && footerPartsIntent !== 'none' && hasUnaddedPartDraft) {
      if (!partsOverlayOpen) {
        setMoreOverlayOpen(false);
        setPartsOverlayOpen(true);
      }
      if (
        handleUnaddedItemDraftOnSubmit({
          hasUnaddedItemDraft: true,
          unaddedHintOpen,
          setUnaddedHintOpen,
          pulseAddButtonHighlight,
          clearDraft: () => setPartDraft(emptyFooterPartDraft()),
        }) === 'blocked'
      ) {
        return;
      }
    }
    if (showRecurrenceRange) {
      const spanError = validateRecurrenceSpan(entryStartDate, recurrenceEndDate);
      if (spanError) {
        appToast.error(spanError);
        return;
      }
    }

    const validLines = isFooterLayout
      ? validPartLines
      : partsOpen
        ? validPartLines
        : [];
    if (!isFooterLayout && partsOpen && validLines.length === 0) {
      appToast.error('Add at least one valid part line or collapse parts section');
      return;
    }

    if (durationMinutes.trim() && !workClock) {
      appToast.error('Duration requires a start time');
      return;
    }
    if (resolvedWindow.error) {
      appToast.error(resolvedWindow.error);
      return;
    }

    const timingPayload = {
      shift_id: null,
      planned_start_time: workClock,
      expected_duration_minutes: workClock && durationMinutes ? Number(durationMinutes) : null,
    };
    if (slotConflict && !bypassSlotConflictRef.current) {
      setSlotConflictDialogOpen(true);
      return;
    }
    bypassSlotConflictRef.current = false;

    if (validLines.length > 0 && stockShortfalls.length > 0 && !bypassStockShortfallRef.current) {
      setStockShortfallDialogOpen(true);
      return;
    }
    bypassStockShortfallRef.current = false;

    try {
      if (isEdit && workOrderId) {
        await updateOrder({
          id: workOrderId,
          data: {
            work_order_type_id: typeId,
            description: remarks.trim() || undefined,
            assigned_to: workers.trim() || undefined,
            priority,
            account_id: billTo === 'external' ? Number(accountId) : null,
            cost: billTo === 'internal' && hasMiscCost === 'yes' ? Number(cost) : undefined,
            machine_id: mid,
            planned_date: entryStartDate,
            ...timingPayload,
          },
        }).unwrap();
        if (shouldSyncParts) {
          await syncEditItems(workOrderId, mid);
        }
        await syncEditApprovers(workOrderId);
        appToast.success('Entry updated');
      } else if (showRecurrenceRange) {
        await createProgram({
          machine_id: mid,
          work_order_type_id: typeId,
          planned_date: entryStartDate,
          ...timingPayload,
          end_date: recurrenceEndDate,
          cadence: recurrenceCadence.cadence,
          ...(recurrenceCadence.cadence === 'custom'
            ? { interval_days: recurrenceCadence.intervalDays }
            : {}),
          assigned_to: workers.trim() || undefined,
          description: remarks.trim() || undefined,
          priority,
          account_id: billTo === 'external' ? Number(accountId) : undefined,
          cost: billTo === 'internal' && hasMiscCost === 'yes' ? Number(cost) : undefined,
          template_id: selectedTemplateId ? Number(selectedTemplateId) : undefined,
          approvers: buildApprovers(),
          items:
            validLines.length > 0
              ? validLines.map((l) => mapPartLineToApi(l, mid))
              : undefined,
        }).unwrap();
        appToast.success('Recurring program created');
      } else {
        await submitEntry({
          machine_id: mid,
          work_order_type_id: typeId,
          planned_date: entryStartDate,
          ...timingPayload,
          assigned_to: workers.trim() || undefined,
          description: remarks.trim() || undefined,
          priority,
          account_id: billTo === 'external' ? Number(accountId) : undefined,
          cost: billTo === 'internal' && hasMiscCost === 'yes' ? Number(cost) : undefined,
          template_id: selectedTemplateId ? Number(selectedTemplateId) : undefined,
          approvers: buildApprovers(),
          items:
            validLines.length > 0
              ? validLines.map((l) => mapPartLineToApi(l, mid))
              : undefined,
        }).unwrap();
        appToast.success(
          isFutureWorkDate
            ? 'Draft saved'
            : isPastWorkDate
              ? 'Draft saved — awaiting manager'
              : 'Entry saved',
        );
        setWorkers('');
        setRemarks('');
        resetParts();
        closeFooterOverlays();
      }
      onSuccess?.();
    } catch (err: unknown) {
      appToast.error(
        workOrderEntryErrorMessage(err, isEdit ? 'Failed to update entry' : 'Failed to save entry'),
      );
    }
  };
  const handleSubmitRef = useRef(handleSubmit);
  handleSubmitRef.current = handleSubmit;

  useEffect(() => {
    if (!tourCreateMode || !workTourActive) return;
    const onTourSubmit = () => {
      void handleSubmitRef.current();
    };
    window.addEventListener(HELP_GUIDE_WORK_ORDER_SUBMIT_EVENT, onTourSubmit);
    return () => window.removeEventListener(HELP_GUIDE_WORK_ORDER_SUBMIT_EVENT, onTourSubmit);
  }, [tourCreateMode, workTourActive]);

  const applyTemplateData = async (template: WorkOrderTemplate) => {
    setSelectedTemplateId(String(template.id));
    if (template.is_recurring) {
      setRecurringEnabled(true);
      {
        const cadence =
          (template.recurrence_type as WorkOrderRecurrenceCadenceValue['cadence']) ?? 'weekly';
        setRecurrenceCadence({
          cadence,
          intervalDays:
            cadence === 'custom' && template.recurrence_day
              ? template.recurrence_day
              : DEFAULT_RECURRENCE_CADENCE.intervalDays,
        });
      }
    }
    setRecurrenceEndDate('');
    setWorksTypeId(String(template.work_order_type_id));
    if (template.assigned_to) setWorkers(template.assigned_to);
    if (template.default_machine_id) setMachineId(String(template.default_machine_id));

    setPriority(template.priority);
    if (template.account_id) {
      setBillTo('external');
      setAccountId(String(template.account_id));
      setHasMiscCost('no');
      setCost('');
      setMoreOpen(true);
    } else if (template.cost != null && Number(template.cost) > 0) {
      setBillTo('internal');
      setAccountId('');
      setHasMiscCost('yes');
      setCost(String(template.cost));
      setMoreOpen(true);
    } else {
      setBillTo('internal');
      setAccountId('');
      setHasMiscCost('no');
      setCost('');
    }

    if (template.priority !== 'MEDIUM' || template.requires_approval) {
      setMoreOpen(true);
    }

    const [templateItems, templateApprovers]: [WorkOrderTemplateItem[], WorkOrderTemplateApprover[]] =
      await Promise.all([
      dispatch(workOrderTemplatesApi.endpoints.getWorkOrderTemplateItems.initiate(template.id)).unwrap(),
      template.requires_approval
        ? dispatch(workOrderTemplatesApi.endpoints.getWorkOrderTemplateApprovers.initiate(template.id)).unwrap()
        : Promise.resolve([] as WorkOrderTemplateApprover[]),
    ]);

    if (templateItems.length > 0 || template.uses_inventory) {
      setPartsOpen(true);
      if (templateItems.length > 0) {
        const firstAction = templateItems[0].action_type;
        setPartsActionType(firstAction);
        setLines(
          templateItems.map((item) => ({
            key: makeKey(),
            itemId: String(item.item_id),
            quantity: String(item.quantity),
            actionType: item.action_type,
            sourceType: 'storage',
            replacedItemId: item.replaced_item_id ? String(item.replaced_item_id) : '',
          })),
        );
        if (isFooterLayout) {
          setFooterPartsIntent(firstAction);
        }
      } else if (isFooterLayout) {
        setLines([]);
        setFooterPartsIntent('none');
      } else {
        setLines([emptyPartLine()]);
      }
    } else {
      resetParts();
      if (isFooterLayout) {
        setFooterPartsIntent('none');
      }
    }

    if (templateApprovers.length > 0) {
      setMoreOpen(true);
      setApproverUserIds(templateApprovers.map((a) => a.user_id));
    } else {
      setApproverUserIds([]);
    }
  };

  const handleTemplateSelect = async (value: string) => {
    if (value === '__none__') {
      setSelectedTemplateId('');
      setRecurrenceEndDate('');
      return;
    }
    setSelectedTemplateId(value);
    const template = templates.find((t) => String(t.id) === value);
    if (!template) return;
    setLoadingTemplateId(template.id);
    try {
      await applyTemplateData(template);
      appToast.success('Template applied — date, remarks, and workers still editable');
    } catch (err: unknown) {
      const e = err as { data?: { detail?: string } };
      appToast.error(e?.data?.detail || 'Failed to load template');
    } finally {
      setLoadingTemplateId(null);
    }
  };

  const handleSaveTemplate = async (name: string) => {
    const typeId = Number(worksTypeId);
    if (!typeId) {
      appToast.error('Pick works type first');
      throw new Error('missing type');
    }

    const validLines = isFooterLayout
      ? validPartLines
      : partsOpen
        ? lines.filter(
            (l) =>
              l.itemId &&
              Number(l.quantity) > 0 &&
              (l.actionType !== 'REPLACE' || l.replacedItemId),
          )
        : [];
    const approvers = buildApprovers();
    const approverIds = approvers?.map((a) => a.user_id) ?? [];

    await createTemplate({
      template_name: name.trim(),
      work_order_type_id: typeId,
      priority,
      assigned_to: workers.trim() || undefined,
      uses_inventory: validLines.length > 0,
      account_id: billTo === 'external' ? Number(accountId) : undefined,
      cost: billTo === 'internal' && hasMiscCost === 'yes' ? Number(cost) : undefined,
      requires_approval: approverUserIds.length > 0,
      approver_user_ids: approverIds.length > 0 ? approverIds : undefined,
      description: remarks.trim() || undefined,
      default_factory_section_id: sectionId ?? undefined,
      default_machine_id: machineId ? Number(machineId) : undefined,
      items:
        validLines.length > 0
          ? validLines.map((l) => ({
              item_id: Number(l.itemId),
              quantity: Number(l.quantity),
              action_type: l.actionType,
              replaced_item_id: l.actionType === 'REPLACE' ? Number(l.replacedItemId) : undefined,
            }))
          : undefined,
    }).unwrap();
    appToast.success('Template saved');
  };

  const isFooter = layout === 'footer';
  const dateLabel = format(parseISO(sheetDate), 'dd.MM.yyyy (EEE)');

  const footerPartsEditorContent = (
    <div className="space-y-3">
      <div className="space-y-1.5">
        <Label className="text-xs text-muted-foreground">
          What happens with the next part? (each line can differ)
        </Label>
        <div className="flex flex-wrap gap-1.5">
          <Button
            type="button"
            variant={footerPartsIntent === 'none' ? 'default' : 'outline'}
            size="sm"
            className="h-8"
            disabled={validPartLines.length > 0}
            onClick={() => {
              setFooterPartsIntent('none');
              setLines([]);
              setPartDraft(emptyFooterPartDraft());
            }}
          >
            No parts
          </Button>
          {WORK_ORDER_ITEM_ACTION_OPTIONS.map((opt) => (
            <HoverCard key={opt.value} openDelay={120} closeDelay={80}>
              <HoverCardTrigger asChild>
                <Button
                  type="button"
                  variant={footerPartsIntent === opt.value ? 'default' : 'outline'}
                  size="sm"
                  className="h-8"
                  onClick={() => {
                    setFooterPartsIntent(opt.value);
                    setPartsActionType(opt.value);
                  }}
                >
                  {opt.label}
                </Button>
              </HoverCardTrigger>
              <HoverCardPortal>
                <HoverCardContent
                  side="top"
                  align="center"
                  sideOffset={6}
                  collisionPadding={12}
                  className="z-[200] w-auto max-w-[min(18rem,calc(100vw-2rem))] p-3 text-xs leading-snug text-muted-foreground"
                >
                  {WORK_ORDER_ITEM_ACTION_EXPLAINER[opt.value]}
                </HoverCardContent>
              </HoverCardPortal>
            </HoverCard>
          ))}
        </div>
      </div>

      {lines.length > 0 ? (
        <>
          <p className="text-xs text-muted-foreground tabular-nums">{lines.length} part(s) added</p>
        <div className="space-y-1 rounded-md border border-border/60">
          {lines.map((line) => (
            <div
              key={line.key}
              className="flex items-center justify-between gap-2 border-b border-border/60 px-3 py-2 last:border-b-0"
            >
              <div className="min-w-0 text-sm">
                <span className="font-medium text-foreground">{itemName(line.itemId)}</span>
                <span className="text-muted-foreground">
                  {' '}
                  · {line.quantity} · {workOrderItemActionLabel(line.actionType)} ·{' '}
                  {partSourceLabel(line.sourceType)}
                  {line.actionType === 'REPLACE' && line.replacedItemId && (
                    <span> · replaces {itemName(line.replacedItemId)}</span>
                  )}
                </span>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="h-7 w-7 shrink-0"
                onClick={() => removeLine(line.key)}
              >
                <Trash2 className="h-3.5 w-3.5 text-muted-foreground" />
              </Button>
            </div>
          ))}
        </div>
        </>
      ) : footerPartsIntent === 'none' ? (
        <p className="text-xs text-muted-foreground">
          No parts used on this visit — close or save the entry when ready.
        </p>
      ) : (
        <p className="text-xs text-muted-foreground">Add at least one part below, or choose No parts.</p>
      )}

      {footerPartsIntent !== 'none' ? (
      <div className="space-y-3 rounded-md border border-dashed border-border/60 bg-muted/20 p-3">
        <p className="text-xs text-muted-foreground">
          Pick item and quantity, then press ✓ to add to the list above.
        </p>
        <div className="flex flex-wrap items-end gap-2">
          <div className="grid min-w-[8rem] flex-1 gap-1">
            <Label className="text-xs text-muted-foreground">
              {partsActionType === 'REPLACE' ? 'New item' : 'Item'}
            </Label>
            <ItemSelectSummaryButton
              ariaLabel={partsActionType === 'REPLACE' ? 'Select new item' : 'Select item'}
              selectedLabel={partDraft.itemId ? itemName(partDraft.itemId) : null}
              staleNumericId={partDraft.itemId || null}
              compactLabel
              className="h-9 min-h-9 py-0 text-sm"
              onClick={() => openItemPicker('item')}
            />
          </div>
          <div className="grid w-20 gap-1">
            <Label className="text-xs text-muted-foreground">Quantity</Label>
            <StepNumberInput
              min={0.01}
              step={1}
              value={partDraft.quantity}
              onChange={(e) => setPartDraft((d) => ({ ...d, quantity: e.target.value }))}
              className="h-9"
            />
          </div>
          <LineItemCommitCheckButton
            canCommit={footerPartDraftValid}
            highlighted={addButtonHighlighted}
            hintOpen={(addHintOpen || unaddedHintOpen) && !footerPartDraftValid}
            hintText={partDraftHintText(partsActionType === 'REPLACE')}
            onCommit={handleCommitFooterPartClick}
            onDismissHint={() => {
              setAddHintOpen(false);
              setUnaddedHintOpen(false);
            }}
            onDismissHighlight={dismissAddButtonHighlight}
            size="sm"
          />
        </div>

        {partsActionType === 'REPLACE' && (
          <div className="grid gap-1">
            <Label className="text-xs text-muted-foreground">Part being replaced on machine</Label>
            <ItemSelectSummaryButton
              ariaLabel="Select part being replaced"
              selectedLabel={partDraft.replacedItemId ? itemName(partDraft.replacedItemId) : null}
              staleNumericId={partDraft.replacedItemId || null}
              compactLabel
              className="h-9 min-h-9 py-0 text-sm"
              onClick={() => openItemPicker('replaced')}
            />
          </div>
        )}
      </div>
      ) : null}
    </div>
  );

  const partsEditorContent = (
    <div className="space-y-2">
      {lines.map((line) => (
        <div key={line.key} className="flex flex-wrap items-end gap-2">
          <Select
            value={line.actionType}
            onValueChange={(v) =>
              setLines((prev) =>
                prev.map((l) => (l.key === line.key ? { ...l, actionType: v as WorkOrderItemActionType } : l)),
              )
            }
          >
            <SelectTrigger className="h-9 w-[110px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {WORK_ORDER_ITEM_ACTION_OPTIONS.map((o) => (
                <SelectItem key={o.value} value={o.value}>
                  {o.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select
            value={line.sourceType}
            onValueChange={(v) =>
              setLines((prev) =>
                prev.map((l) =>
                  l.key === line.key ? { ...l, sourceType: v as WorkOrderItemSourceType } : l,
                ),
              )
            }
          >
            <SelectTrigger className="h-9 w-[100px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="storage">Storage</SelectItem>
              <SelectItem value="machine">Machine</SelectItem>
            </SelectContent>
          </Select>
          <Select
            value={line.itemId}
            onValueChange={(v) =>
              setLines((prev) => prev.map((l) => (l.key === line.key ? { ...l, itemId: v } : l)))
            }
          >
            <SelectTrigger className="h-9 min-w-[140px] flex-1">
              <SelectValue placeholder="Item..." />
            </SelectTrigger>
            <SelectContent>
              {partItems.map((i) => (
                <SelectItem key={i.id} value={String(i.id)}>
                  {i.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {line.actionType === 'REPLACE' && (
            <Select
              value={line.replacedItemId || '__none__'}
              onValueChange={(v) =>
                setLines((prev) =>
                  prev.map((l) =>
                    l.key === line.key ? { ...l, replacedItemId: v === '__none__' ? '' : v } : l,
                  ),
                )
              }
            >
              <SelectTrigger className="h-9 min-w-[120px]">
                <SelectValue placeholder="Old part" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="__none__">Old part...</SelectItem>
                {partItems.map((i) => (
                  <SelectItem key={i.id} value={String(i.id)}>
                    {i.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
          <StepNumberInput
            min={0.01}
            step={1}
            value={line.quantity}
            onChange={(e) =>
              setLines((prev) =>
                prev.map((l) => (l.key === line.key ? { ...l, quantity: e.target.value } : l)),
              )
            }
            className="h-9 w-20"
          />
          <Button type="button" variant="ghost" size="icon" className="h-9 w-9" onClick={() => removeLine(line.key)}>
            <Trash2 className="h-4 w-4 text-muted-foreground" />
          </Button>
        </div>
      ))}
      <Button type="button" variant="outline" size="sm" onClick={addLine}>
        <Plus className="h-3.5 w-3.5 mr-1" />
        Add part line
      </Button>
    </div>
  );

  const moreEditorContent = (
    <div className="space-y-3">
      <div className="grid gap-2 sm:grid-cols-2">
        <div className="grid gap-1">
          <Label className="text-xs text-muted-foreground">Priority</Label>
          <Select value={priority} onValueChange={(v) => setPriority(v as WorkOrderPriority)}>
            <SelectTrigger className="h-9">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {WORK_ORDER_PRIORITIES.map((p) => (
                <SelectItem key={p} value={p}>
                  {priorityLabel(p)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="grid gap-1">
          <Label className="text-xs text-muted-foreground">Billing</Label>
          <Select value={billTo} onValueChange={(v) => setBillTo(v as 'internal' | 'external')}>
            <SelectTrigger className="h-9">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="internal">Internal / free</SelectItem>
              <SelectItem value="external">External vendor</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {billTo === 'external' && (
        <div className="grid gap-1">
          <Label className="text-xs text-muted-foreground">Vendor account</Label>
          <Select value={accountId} onValueChange={setAccountId}>
            <SelectTrigger className="h-9">
              <SelectValue placeholder="Select account..." />
            </SelectTrigger>
            <SelectContent>
              {accounts.map((a) => (
                <SelectItem key={a.id} value={String(a.id)}>
                  {a.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}

      {billTo === 'internal' && (
        <div className="flex flex-wrap items-end gap-2">
          <Select value={hasMiscCost} onValueChange={(v) => setHasMiscCost(v as 'no' | 'yes')}>
            <SelectTrigger className="h-9 w-[140px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="no">No misc cost</SelectItem>
              <SelectItem value="yes">Misc cost</SelectItem>
            </SelectContent>
          </Select>
          {hasMiscCost === 'yes' && (
            <StepNumberInput
              min={0.01}
              step={1}
              value={cost}
              onChange={(e) => setCost(e.target.value)}
              className="h-9 w-32"
              placeholder="Amount"
            />
          )}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          <Label className="text-xs text-muted-foreground shrink-0">Approvals</Label>
          <Badge variant="outline" className="text-[10px] font-normal shrink-0">
            {approverUserIds.length === 0
              ? 'Optional'
              : `${approverUserIds.length} assigned`}
          </Badge>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="h-8 shrink-0"
          onClick={() => setManageApprovalsOpen(true)}
        >
          <Wrench className="mr-1 h-3.5 w-3.5" />
          Manage
        </Button>
      </div>
    </div>
  );

  const handleConfirmSeparateOrder = () => {
    bypassSlotConflictRef.current = true;
    setSlotConflictDialogOpen(false);
    void handleSubmit();
  };

  const handleConfirmStockShortfall = () => {
    bypassStockShortfallRef.current = true;
    setStockShortfallDialogOpen(false);
    void handleSubmit();
  };

  const submitButton = (
    <Button
      type="button"
      className="bg-brand-primary hover:bg-brand-primary-hover"
      disabled={isLoading || disabled}
      onClick={handleSubmit}
      data-help-tour={tourCreateMode ? 'work-orders.tour-create.submit' : undefined}
    >
      {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
      {submitLabel ?? (isEdit ? 'Save changes' : 'Save entry')}
    </Button>
  );

  const submitBar = !isFooter ? (
    <div className="flex justify-end gap-2">
      {onCancel && (
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
      )}
      {submitButton}
    </div>
  ) : null;

  const recurrenceEndDateField = (
    <TooltipProvider delayDuration={250}>
      <Tooltip>
        <TooltipTrigger asChild>
          <div className="grid w-[9.25rem] shrink-0 gap-1">
            <Label className="cursor-help text-xs text-muted-foreground">End date</Label>
            <DatePickerField
              value={recurrenceEndDate}
              onChange={setRecurrenceEndDate}
              highlightedDates={recurrenceCalendarHighlights}
              recurrenceStartDate={entryStartDate}
              placeholder="Pick end date"
              triggerClassName="h-9 w-full max-w-[9.25rem] px-3 text-sm"
              aria-label="Recurrence end date (max 6 months)"
            />
          </div>
        </TooltipTrigger>
        <TooltipContent side="top" className="max-w-[16rem] text-xs leading-snug">
          {RECURRENCE_END_RANGE_HINT}
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );

  const workWhenPicker = (label: string, ariaLabel: string, widthClass = 'w-[min(16rem,56vw)]') => (
    <div
      className={cn('grid shrink-0 gap-1', widthClass)}
      data-help-tour={tourCreateMode ? 'work-orders.tour-create.date' : undefined}
    >
      <Label
        className="block truncate text-xs text-muted-foreground"
        title={showRecurrenceRange ? 'Work date — first date in the recurring series' : undefined}
      >
        {label}
      </Label>
      <WorkWhenPicker
        value={workWhen}
        onChange={setWorkWhen}
        durationMinutes={durationMinutes}
        onDurationMinutesChange={setDurationMinutes}
        timeZone={millTimezone}
        highlightedDates={recurrenceCalendarHighlights}
        triggerClassName="h-9 w-full px-3 text-sm"
        aria-label={ariaLabel}
        placeholder="Pick date"
      />
    </div>
  );

  const workDateField =
    showWorkDate && !isEdit ? (
      <div className="pb-2">
        <div className="flex flex-wrap items-end gap-3">
          {workWhenPicker(
            showRecurrenceRange ? 'Recurrence start' : 'Work date',
            showRecurrenceRange ? 'Work date (recurrence start)' : 'Work date',
            'w-[min(16rem,56vw)]',
          )}
          {isPastWorkDate ? (
            <p className="max-w-md pb-1 text-xs leading-snug text-muted-foreground">
              Logging past work — saves a normal draft for manager review. It won&apos;t show as overdue.
            </p>
          ) : null}
          <div className="grid w-fit shrink-0 gap-1">
            <Label htmlFor="sheet-recurring" className="text-xs text-muted-foreground">
              Recurring
            </Label>
            {isPastWorkDate ? (
              <TooltipProvider delayDuration={200}>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <span className="inline-flex w-fit">
                      <Button
                        type="button"
                        id="sheet-recurring"
                        variant="outline"
                        disabled
                        aria-pressed={false}
                        aria-label="Recurring work"
                        className={recurrenceRowControlClassName}
                      >
                        Off
                      </Button>
                    </span>
                  </TooltipTrigger>
                  <TooltipContent side="top" className="max-w-xs text-xs">
                    Recurring is for upcoming work. Use a today-or-future start date, or log a one-off
                    past job without a program.
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            ) : (
              <Button
                type="button"
                id="sheet-recurring"
                variant="outline"
                aria-pressed={recurringEnabled}
                aria-label="Recurring work"
                data-help-tour={tourCreateMode ? 'work-orders.tour-create.recurring' : undefined}
                className={cn(
                  recurrenceRowControlClassName,
                  recurringEnabled &&
                    'border-brand-primary/40 bg-brand-primary/10 text-brand-primary hover:bg-brand-primary/15 hover:text-brand-primary',
                )}
                onClick={() => {
                  if (tourCreateMode && workTourActive) {
                    applyTourRecurringCadence();
                    window.dispatchEvent(new CustomEvent(HELP_GUIDE_TOUR_WORK_RECURRING_CLICK_EVENT));
                    return;
                  }
                  setRecurringEnabled((v) => !v);
                }}
              >
                {recurringEnabled ? 'On' : 'Off'}
              </Button>
            )}
          </div>
          {showRecurrenceRange ? (
            <>
              <RecurrenceCadenceField
                value={recurrenceCadence}
                onChange={setRecurrenceCadence}
              />
              {recurrenceEndDateField}
              <div className="grid min-w-[min(100%,12rem)] flex-1 gap-1 sm:min-w-[16rem]">
                <Label className="text-xs text-muted-foreground">Schedule</Label>
                <WorkProgramSummaryStrip
                  template={selectedTemplate}
                  recurrenceType={activeRecurrenceType}
                  recurrenceIntervalDays={activeRecurrenceIntervalDays}
                  machines={machinesInScope}
                  compact
                  recurrenceStartIso={entryStartDate}
                  recurrenceEndIso={recurrenceEndDate || null}
                  className="w-full"
                />
              </div>
            </>
          ) : null}
        </div>
      </div>
    ) : null;

  const recurrenceEndField =
    showRecurrenceRange && !(showWorkDate && !isEdit) ? (
      <div className="pb-2">
        <div className="flex flex-wrap items-end gap-3">
          <div className="grid w-[9.25rem] shrink-0 gap-1">
            <Label className="text-xs text-muted-foreground">Start date</Label>
            <DatePickerField
              value={entryStartDate}
              disabled
              highlightedDates={recurrenceCalendarHighlights}
              triggerClassName="h-9 w-full max-w-[9.25rem] px-3 text-sm"
              aria-label="Recurrence start date"
            />
          </div>
          {recurrenceEndDateField}
          <RecurrenceCadenceField value={recurrenceCadence} onChange={setRecurrenceCadence} />
          <div className="grid min-w-[min(100%,12rem)] flex-1 gap-1 sm:min-w-[16rem]">
            <Label className="text-xs text-muted-foreground">Schedule</Label>
            <WorkProgramSummaryStrip
              template={selectedTemplate}
              recurrenceType={activeRecurrenceType}
              recurrenceIntervalDays={activeRecurrenceIntervalDays}
              machines={machinesInScope}
              compact
              recurrenceStartIso={entryStartDate}
              recurrenceEndIso={recurrenceEndDate || null}
              className="w-full"
            />
          </div>
        </div>
      </div>
    ) : null;

  const footerCoreFields = (
    <div className="grid grid-cols-2 gap-2 md:grid-cols-5">
        {!timingPickerInWorkDateRow ? (
          <div className="col-span-2 grid gap-2 md:col-span-5">
            {workWhenPicker('Work date', 'Work date and time')}
            {resolvedWindow.error ? (
              <p className="text-xs text-destructive">{resolvedWindow.error}</p>
            ) : null}
          </div>
        ) : null}
        <div data-help-tour={tourCreateMode ? 'work-orders.tour-create.template' : undefined}>
          <WorkOrderTemplateSelector
            compact
            value={selectedTemplateId}
            onValueChange={handleTemplateSelect}
            templates={templates}
            loading={loadingTemplateId != null}
            disabled={templatePickerDisabled}
            labelHint={FOOTER_TEMPLATE_HINT}
            showProgramSummary={false}
            onSaveFromForm={handleSaveTemplate}
            canSaveFromForm={Boolean(worksTypeId)}
            defaultSectionId={sectionId}
            defaultMachineId={resolvedMachineId}
            machines={machinesInScope}
          />
        </div>
        <div className={cn('grid gap-1', machineLockedFromTemplate && 'opacity-60')}>
          <Label className="text-xs text-muted-foreground">Machine</Label>
          <div data-help-tour={tourCreateMode ? 'work-orders.tour-create.machine' : undefined}>
            <MachineSelectSummaryButton
              onClick={() => setMachinePickerOpen(true)}
              ariaLabel={
                selectedMachine
                  ? `Change machine. Current: ${selectedMachine.name}`
                  : 'Select machine'
              }
              selectedLine={
                tourCreateMode && tourCreateConfig
                  ? tourCreateConfig.machineDisplayName
                  : selectedMachine?.name ?? null
              }
              staleNumericId={selectedMachine ? null : machineId || null}
              compactLabel
              disabled={machineLockedFromTemplate}
              className="mt-0 h-9 min-h-9 py-0 text-sm"
            />
          </div>
          <MachineSelectorDialog
            open={machinePickerOpen}
            onOpenChange={setMachinePickerOpen}
            initialFactoryId={factoryId ?? undefined}
            initialSectionId={sectionId ?? undefined}
            title="Select machine"
            description={
              tourCreateMode && workTourActive && tourCreateConfig
                ? `Confirm ${tourCreateConfig.machineDisplayName} for this sample work order.`
                : 'Pick factory and section, highlight a machine, then confirm.'
            }
            machinesOverride={tourCreateMode && workTourActive ? machines : undefined}
            allowedMachineIds={
              tourCreateMode && workTourActive ? [WORK_TOUR_FAKE_MACHINE_ID] : undefined
            }
            hideFactorySectionPickers={tourCreateMode && workTourActive ? true : undefined}
            selectionContextFactoryAbbreviation={
              tourCreateMode && workTourActive ? WORK_TOUR_PRESET.factoryLabel : undefined
            }
            shellDataHelpTour={
              tourCreateMode && workTourActive ? 'work-orders.tour-create.machine-picker' : undefined
            }
            onSelect={(m) => setMachineId(String(m.id))}
          />
        </div>
        <div className={cn('grid gap-1', templateLocked && 'opacity-60')}>
          <Label className="text-xs text-muted-foreground">Works</Label>
          <Select value={worksTypeId} onValueChange={setWorksTypeId} disabled={templateLocked}>
            <SelectTrigger
              className={cn('h-9', tourCreateMode && 'help-guide-tour-field')}
              data-help-tour={tourCreateMode ? 'work-orders.tour-create.type' : undefined}
            >
              <SelectValue placeholder="Type..." />
            </SelectTrigger>
            <SelectContent>
              {workOrderTypes.map((t) => (
                <SelectItem key={t.id} value={String(t.id)}>
                  {tourCreateMode &&
                  tourCreateConfig &&
                  String(t.id) === String(tourCreateConfig.workOrderTypeId)
                    ? tourCreateConfig.workTypeDisplayName
                    : t.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div
          className="grid gap-1"
          data-help-tour={tourCreateMode ? 'work-orders.tour-create.workers' : undefined}
        >
          <Label className="text-xs text-muted-foreground">Name of Workers</Label>
          <WorkerNamesInput
            hideLabel
            value={workers}
            onChange={(text) => setWorkers(text)}
            members={members}
            placeholder="Name of workers"
            suggestionsPlacement="top"
            chipDisplay="avatars"
            inputClassName={cn('h-9 text-sm', tourCreateMode && 'help-guide-tour-field')}
          />
        </div>
        <div
          className="grid gap-1 md:col-span-1 col-span-2"
          data-help-tour={tourCreateMode ? 'work-orders.tour-create.remarks' : undefined}
        >
          <Label className="text-xs text-muted-foreground">Remarks</Label>
          <Input
            value={remarks}
            onChange={(e) => setRemarks(e.target.value)}
            placeholder="Optional notes"
            className={cn('h-9', tourCreateMode && 'help-guide-tour-field')}
          />
        </div>
    </div>
  );

  const formBody = (
    <>
      {workDateField}
      {recurrenceEndField}
      {footerCoreFields}

      <div className="grid min-w-0 items-start gap-2 sm:grid-cols-2">
      <div className="min-w-0 rounded-md border border-border/60">
        <button
          type="button"
          className="flex w-full items-center gap-2 px-3 py-2 text-left text-xs font-medium text-muted-foreground hover:bg-muted/40"
          onClick={() => setPartsOpen((open) => !open)}
        >
          {partsOpen ? <ChevronDown className="h-3.5 w-3.5 shrink-0" /> : <ChevronRight className="h-3.5 w-3.5 shrink-0" />}
          <span className="min-w-0 flex-1 truncate">Parts / consumables (optional)</span>
        </button>
        {partsOpen && (
          <div className="space-y-2 border-t border-border/60 px-3 pb-3 pt-2">
            {partsEditorContent}
          </div>
        )}
      </div>

      <div className="min-w-0 rounded-md border border-border/60">
        <button
          type="button"
          className="flex w-full items-center gap-2 px-3 py-2 text-left text-xs font-medium text-muted-foreground hover:bg-muted/40"
          onClick={() => setMoreOpen((open) => !open)}
        >
          {moreOpen ? <ChevronDown className="h-3.5 w-3.5 shrink-0" /> : <ChevronRight className="h-3.5 w-3.5 shrink-0" />}
          <span className="min-w-0 flex-1 truncate">More options (billing, approval, priority)</span>
        </button>
        {moreOpen && (
          <div className="space-y-3 border-t border-border/60 px-3 pb-3 pt-2">
            {moreEditorContent}
          </div>
        )}
      </div>
      </div>
    </>
  );

  const footerChipOverlay = (variant: 'parts' | 'billing') => (
    <div className="absolute bottom-full left-0 right-0 z-30 flex max-h-[min(55vh,34rem)] flex-col overflow-hidden rounded-t-md border border-border/80 bg-card shadow-lg">
      <div className="flex shrink-0 items-center justify-between gap-2 border-b border-border/60 px-3 py-2">
        <div className="min-w-0 flex-1">
          <p className="text-sm leading-snug text-foreground">
            <span className="font-medium">
              {variant === 'parts' ? 'Parts / consumables' : 'Billing & approvals'}
            </span>
            <span className="text-muted-foreground">
              {' '}
              ·{' '}
              {variant === 'parts'
                ? partsIsEmpty
                  ? 'None added'
                  : partsChipSummary
                : isBillingDefault
                  ? 'Defaults'
                  : moreSummary}
            </span>
          </p>
        </div>
        <Button type="button" variant="outline" size="sm" className="h-8 shrink-0" onClick={closeFooterOverlays}>
          Done
        </Button>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto p-3">
        {variant === 'parts' ? footerPartsEditorContent : moreEditorContent}
      </div>
    </div>
  );

  const footerActionBar = (
    <div className="shrink-0 border-t border-border/60 px-4 py-2">
      <div ref={footerActionBarRef} className="flex items-stretch gap-2">
        <div className="relative min-w-0 flex-1">
          {partsOverlayOpen && footerChipOverlay('parts')}
          <OptionalPanelSummaryButton
            title="Parts / consumables (optional)"
            summary={partsChipSummary}
            emptyLabel="Optional — click to add"
            isEmpty={partsIsEmpty}
            open={partsOverlayOpen}
            onClick={togglePartsOverlay}
            disabled={templateLocked}
            icon={Package}
            ariaLabel={
              partsIsEmpty
                ? 'Add or edit parts and consumables. Currently optional, none added.'
                : `Add or edit parts and consumables. Currently: ${partsChipSummary}.`
            }
          />
        </div>
        <div className="relative min-w-0 flex-1">
          {moreOverlayOpen && footerChipOverlay('billing')}
          <OptionalPanelSummaryButton
            title="Billing & approvals"
            summary={moreSummary}
            emptyLabel="Click to set billing & approvals"
            isEmpty={isBillingDefault}
            open={moreOverlayOpen}
            onClick={toggleMoreOverlay}
            disabled={templateLocked}
            icon={Receipt}
            ariaLabel={
              isBillingDefault
                ? 'Set billing and approvals. Currently using defaults.'
                : `Edit billing and approvals. Currently: ${moreSummary}.`
            }
          />
        </div>
        <div className="shrink-0 self-center">{submitButton}</div>
      </div>
    </div>
  );

  return (
    <div
      className={
        isFooter
          ? 'flex h-full min-h-0 flex-col'
          : embedded
            ? 'space-y-3'
            : 'space-y-3 p-4'
      }
    >
      {isFooter && showFooterHeader && (
        <div className="shrink-0 px-4 pt-3 pb-1">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Add work · <span className="font-normal normal-case">{dateLabel}</span>
          </p>
        </div>
      )}

      {!embedded && !isFooter && (
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            {isEdit ? 'Edit entry' : 'Add work'}
          </p>
        </div>
      )}

      {isFooter ? (
        <>
          <div
            className={cn(
              'px-4 pt-3 pb-2',
              disabled && 'pointer-events-none opacity-60',
            )}
          >
            {workDateField}
            {recurrenceEndField}
            {footerCoreFields}
          </div>
          {footerActionBar}
        </>
      ) : (
        <fieldset disabled={disabled} className="contents">
          {formBody}
        </fieldset>
      )}

      {submitBar}

      <ItemSelectorDialog
        open={itemPickerOpen}
        onOpenChange={setItemPickerOpen}
        onSelect={handleItemSelect}
        selectedItemId={
          itemPickerTarget === 'replaced'
            ? partDraft.replacedItemId
              ? Number(partDraft.replacedItemId)
              : undefined
            : partDraft.itemId
              ? Number(partDraft.itemId)
              : undefined
        }
        factoryId={isFooterLayout ? undefined : (factoryId ?? undefined)}
        defaultFactoryId={isFooterLayout ? (factoryId ?? undefined) : undefined}
        defaultSectionId={isFooterLayout ? (sectionId ?? undefined) : undefined}
        inventoryOnly={isFooterLayout}
        includeMachineStock={isFooterLayout}
        defaultMachineId={isFooterLayout ? (resolvedMachineId ?? undefined) : undefined}
        initialTab={itemPickerTarget === 'replaced' ? 'machine' : 'storage'}
        title={itemPickerTarget === 'replaced' ? 'Select part being replaced' : 'Select part'}
        description="Pick from factory storage or machine stock on hand."
      />

      <ManageWoApprovalsDialog
        draftMode
        open={manageApprovalsOpen}
        onOpenChange={setManageApprovalsOpen}
        approvers={draftApprovers}
        assignableMembers={assignableApproverMembers}
        onAddApprover={handleAddApprover}
        onRemoveApprover={handleRemoveApprover}
      />

      <WorkOrderSlotConflictDialog
        open={slotConflictDialogOpen}
        onOpenChange={setSlotConflictDialogOpen}
        conflict={slotConflict}
        plannedDate={entryStartDate}
        onConfirm={handleConfirmSeparateOrder}
        isConfirming={isLoading}
      />

      <WorkOrderStockShortfallDialog
        open={stockShortfallDialogOpen}
        onOpenChange={setStockShortfallDialogOpen}
        shortfalls={stockShortfalls}
        isRecurring={isRecurringStockContext}
        occurrenceCount={stockOccurrenceCount}
        recurrenceStartIso={showRecurrenceRange ? entryStartDate : null}
        recurrenceEndIso={showRecurrenceRange ? recurrenceEndDate : null}
        onConfirm={handleConfirmStockShortfall}
        isConfirming={isLoading}
      />
    </div>
  );
};

export default SheetMaintenanceEntryForm;
