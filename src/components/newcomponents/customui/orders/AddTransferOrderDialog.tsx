import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { StepNumberInput } from '@/components/ui/step-number-input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useCreateTransferOrderMutation } from '@/features/transferOrders/transferOrdersApi';
import { useGetInventoryListQuery } from '@/features/inventory/inventoryApi';
import { useGetMachineItemsQuery } from '@/features/machineItems/machineItemsApi';
import { useGetFactoriesQuery } from '@/features/factories/factoriesApi';
import { useGetProjectsQuery } from '@/features/projects/projectsApi';
import type { CreateTransferOrder, CreateTransferOrderItem } from '@/types/transferOrder';
import type { InventoryType } from '@/types/inventory';
import { ArrowDown, Check, Loader2, Pencil, Trash2 } from 'lucide-react';
import { appToast } from '@/lib/appToast';
import { API_LIMITS } from '@/constants/apiLimits';
import MachineSelectorDialog from '@/components/newcomponents/customui/MachineSelectorDialog';
import { MachineSelectSummaryButton } from '@/components/newcomponents/customui/MachineSelectSummaryButton';
import ItemSelectorDialog, { type ItemSelection } from '@/components/newcomponents/customui/ItemSelectorDialog';
import { ItemSelectSummaryButton } from '@/components/newcomponents/customui/ItemSelectSummaryButton';
import { isSameTransferLocation } from '@/components/newcomponents/customui/orders/transferOrderRouteHelpers';
import { useAutoSelectGlobalFactory, useGlobalFactory } from '@/hooks/useGlobalFactoryContext';
import type { TransferOrder } from '@/types/transferOrder';
import { cn } from '@/lib/utils';
import {
  handleUnaddedItemDraftOnSubmit,
  useLineItemAddButtonHighlight,
} from '@/components/newcomponents/customui/orders/useLineItemAddButtonHighlight';
import { HELP_GUIDE_TOUR_ID } from '@/features/helpGuides/helpGuideTourIds';
import {
  HELP_GUIDE_OPEN_SAMPLE_EVENT,
  HELP_GUIDE_TRANSFER_CREATE_DONE_EVENT,
  HELP_GUIDE_TRANSFER_ORDER_SUBMIT_EVENT,
  HELP_GUIDE_TOUR_TRANSFER_DEST_READY_EVENT,
  HELP_GUIDE_TOUR_TRANSFER_DEST_TYPE_READY_EVENT,
  HELP_GUIDE_TOUR_TRANSFER_ITEM_READY_EVENT,
  HELP_GUIDE_TOUR_TRANSFER_LINE_ADDED_EVENT,
  HELP_GUIDE_TOUR_TRANSFER_LINE_AUTOFILL_EVENT,
  HELP_GUIDE_TOUR_TRANSFER_QTY_AUTOFILL_EVENT,
  HELP_GUIDE_TOUR_TRANSFER_QTY_READY_EVENT,
  HELP_GUIDE_OPEN_TOUR_TRANSFER_ITEM_PICKER_EVENT,
  HELP_GUIDE_TOUR_TRANSFER_ROUTE_AUTOFILL_EVENT,
  HELP_GUIDE_TOUR_TRANSFER_SOURCE_READY_EVENT,
  HELP_GUIDE_TOUR_TRANSFER_SOURCE_TYPE_READY_EVENT,
  type TransferTourRouteAutofillPhase,
  useHelpGuideTourActive,
} from '@/features/helpGuides/helpGuideSession';
import {
  TRANSFER_TOUR_CREATE_ITEM_ID,
  TRANSFER_TOUR_DEST_FACTORY_INDEX,
  TRANSFER_TOUR_FAKE_ITEM_ID_BELT,
  TRANSFER_TOUR_LINE,
  TRANSFER_TOUR_SOURCE_FACTORY_INDEX,
  buildTransferTourSnapshotStorageRows,
  buildTransferTourSourceAvailableItems,
  formatTransferSourceItemSummaryLabel,
  type TransferTourCreateConfig,
} from '@/features/helpGuides/transferTourCreateSeed';
import { transferTourRouteLabels } from '@/features/helpGuides/tourStoryCatalog';

const SOURCE_TYPES = [
  { value: 'storage', labelKey: 'dlgStorageFactory' },
  { value: 'machine', labelKey: 'dlgMachine' },
  { value: 'damaged', labelKey: 'dlgDamagedFactory' },
] as const;

const TOUR_SUGGESTED_SELECT_OPTION_CLASS = 'tour-suggested-select-option';

const DEST_TYPES = [
  { value: 'storage', labelKey: 'dlgStorageFactory' },
  { value: 'machine', labelKey: 'dlgMachine' },
  { value: 'project', labelKey: 'dlgProject' },
  { value: 'damaged', labelKey: 'dlgDamagedFactory' },
] as const;

interface SourceAvailableItem {
  item_id: number;
  item_name: string | null;
  item_unit: string | null;
  available_qty: number;
}

export type { TransferTourCreateConfig };

interface AddTransferOrderDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: (order: TransferOrder) => void;
  tourCreateConfig?: TransferTourCreateConfig | null;
}

const AddTransferOrderDialog: React.FC<AddTransferOrderDialogProps> = ({
  open,
  onOpenChange,
  onSuccess,
  tourCreateConfig = null,
}) => {
  const { t } = useTranslation('orders');
  const { t: tc } = useTranslation('common');
  const [sourceType, setSourceType] = useState<'storage' | 'machine' | 'damaged'>('storage');
  const [sourceId, setSourceId] = useState<string>('');
  const [destType, setDestType] = useState<'storage' | 'machine' | 'project' | 'damaged'>('storage');
  const [destId, setDestId] = useState<string>('');
  const [description, setDescription] = useState('');
  const [items, setItems] = useState<Array<{ item_id: number; quantity: number; notes?: string }>>([]);
  const [itemId, setItemId] = useState('');
  const [qty, setQty] = useState('');
  const [sourceMachineDisplayLine, setSourceMachineDisplayLine] = useState('');
  const [destMachineDisplayLine, setDestMachineDisplayLine] = useState('');
  const [sourceMachinePickerOpen, setSourceMachinePickerOpen] = useState(false);
  const [destMachinePickerOpen, setDestMachinePickerOpen] = useState(false);
  const [itemPickerOpen, setItemPickerOpen] = useState(false);
  const [itemPickerDisplayLabel, setItemPickerDisplayLabel] = useState<string | null>(null);
  const [tourSelectOpen, setTourSelectOpen] = useState(false);
  const [addHintOpen, setAddHintOpen] = useState(false);
  const [unaddedHintOpen, setUnaddedHintOpen] = useState(false);
  const [editingItemId, setEditingItemId] = useState<number | null>(null);

  const hasUnaddedItemDraft = Boolean(itemId.trim() || qty.trim());
  const {
    addButtonHighlighted,
    pulseAddButtonHighlight,
    dismissAddButtonHighlight,
  } = useLineItemAddButtonHighlight();

  const [createOrder, { isLoading }] = useCreateTransferOrderMutation();
  const tourCreateMode = Boolean(tourCreateConfig && open);
  const transferTourActive = useHelpGuideTourActive([HELP_GUIDE_TOUR_ID.transferOrders]);
  const tourSelectDropdownClass = tourCreateMode ? 'z-[1000000002]' : undefined;
  const tourSelectContentClassName = cn(
    tourCreateMode && 'help-guide-tour-select-content',
    tourSelectDropdownClass,
  );
  const tourSelectTriggerClass = tourCreateMode ? 'help-guide-tour-select' : undefined;
  const onTourSelectOpenChange = useCallback((open: boolean) => {
    if (!tourCreateMode) return;
    setTourSelectOpen(open);
  }, [tourCreateMode]);
  const tourCreateResetRef = useRef(false);
  const tourItemAdvanceEmittedRef = useRef(false);
  const globalFactory = useGlobalFactory();
  const { markFactoryEdited: markSourceFactoryEdited } = useAutoSelectGlobalFactory(
    open,
    setSourceId,
    undefined,
    open && (sourceType === 'storage' || sourceType === 'damaged') && !tourCreateMode
  );
  const { markFactoryEdited: markDestFactoryEdited } = useAutoSelectGlobalFactory(
    open,
    setDestId,
    undefined,
    open && (destType === 'storage' || destType === 'damaged')
  );
  const { data: factories = [] } = useGetFactoriesQuery({ skip: 0, limit: API_LIMITS.STRICT_100 }, { skip: !open });
  const { data: projects = [] } = useGetProjectsQuery({ skip: 0, limit: API_LIMITS.STRICT_100 }, { skip: !open });

  const tourSourceFactories = useMemo(() => {
    if (!tourCreateMode || !tourCreateConfig) return factories;
    const ordered = [...factories].sort((a, b) => a.id - b.id);
    const lastIdx = Math.max(TRANSFER_TOUR_SOURCE_FACTORY_INDEX, TRANSFER_TOUR_DEST_FACTORY_INDEX);
    return ordered.slice(0, lastIdx + 1);
  }, [factories, tourCreateMode, tourCreateConfig]);

  const tourDestPickerFactoryIds = useMemo(() => {
    if (!tourCreateMode || !tourCreateConfig) return undefined;
    return tourSourceFactories.map((f) => f.id);
  }, [tourCreateMode, tourCreateConfig, tourSourceFactories]);

  const sourceIdNum = parseInt(sourceId, 10);
  const hasValidSource = Boolean(sourceId) && !isNaN(sourceIdNum);
  const sourceInventoryType: InventoryType = sourceType === 'damaged' ? 'DAMAGED' : 'STORAGE';

  const { data: inventoryRows = [], isLoading: loadingInventory } = useGetInventoryListQuery(
    {
      skip: 0,
      limit: API_LIMITS.FLEXIBLE_1000,
      inventory_type: sourceInventoryType,
      factory_id: sourceIdNum,
    },
    { skip: !open || !hasValidSource || sourceType === 'machine' || tourCreateMode }
  );

  const { data: machineItemRows = [], isLoading: loadingMachineItems } = useGetMachineItemsQuery(
    {
      skip: 0,
      limit: API_LIMITS.FLEXIBLE_1000,
      machine_id: sourceIdNum,
    },
    { skip: !open || !hasValidSource || sourceType !== 'machine' || tourCreateMode }
  );

  const sourceAvailableItems = useMemo((): SourceAvailableItem[] => {
    if (!hasValidSource) return [];

    if (tourCreateMode && tourCreateConfig) {
      return buildTransferTourSourceAvailableItems(tourCreateConfig.sourceFactoryId);
    }

    if (sourceType === 'machine') {
      return machineItemRows
        .filter((row) => (row.qty ?? 0) > 0)
        .map((row) => ({
          item_id: row.item_id,
          item_name: row.item_name ?? null,
          item_unit: row.item_unit ?? null,
          available_qty: row.qty,
        }));
    }

    return inventoryRows
      .filter((row) => (row.qty ?? 0) > 0 && row.is_active && !row.is_deleted)
      .map((row) => ({
        item_id: row.item_id,
        item_name: row.item_name ?? null,
        item_unit: row.item_unit ?? null,
        available_qty: row.qty,
      }));
  }, [hasValidSource, sourceType, inventoryRows, machineItemRows, tourCreateMode, tourCreateConfig]);

  const loadingSourceItems =
    tourCreateMode
      ? false
      : hasValidSource && (sourceType === 'machine' ? loadingMachineItems : loadingInventory);

  const tourSnapshotStorageRows = useMemo(() => {
    if (!tourCreateMode || !tourCreateConfig) return undefined;
    return buildTransferTourSnapshotStorageRows(tourCreateConfig.sourceFactoryId);
  }, [tourCreateMode, tourCreateConfig]);

  const getRemainingQty = (itemIdNum: number, excludeIdx?: number) => {
    const sourceItem = sourceAvailableItems.find((row) => row.item_id === itemIdNum);
    if (!sourceItem) return 0;
    const used = items
      .filter((line, idx) => line.item_id === itemIdNum && idx !== excludeIdx)
      .reduce((sum, line) => sum + line.quantity, 0);
    return Math.max(0, sourceItem.available_qty - used);
  };

  const addedItemIds = useMemo(() => new Set(items.map((line) => line.item_id)), [items]);

  const selectableSourceItems = useMemo(
    () => sourceAvailableItems.filter((row) => !addedItemIds.has(row.item_id)),
    [sourceAvailableItems, addedItemIds]
  );

  const destinationFactories = useMemo(() => {
    if (!hasValidSource || destType !== sourceType) return factories;
    return factories.filter((f) => f.id.toString() !== sourceId);
  }, [factories, destType, sourceType, sourceId, hasValidSource]);

  const selectedItemRemainingQty = itemId ? getRemainingQty(parseInt(itemId, 10)) : undefined;

  const selectedTransferItemLabel = useMemo(() => {
    if (itemPickerDisplayLabel) return itemPickerDisplayLabel;
    if (!itemId.trim()) return null;
    const parsed = parseInt(itemId, 10);
    if (Number.isNaN(parsed)) return null;
    const row = sourceAvailableItems.find((r) => r.item_id === parsed);
    if (!row) return null;
    return formatTransferSourceItemSummaryLabel(row, t('dlgAvail'));
  }, [itemId, itemPickerDisplayLabel, sourceAvailableItems, t]);

  const itemPickerSelectableIds = useMemo(
    () =>
      selectableSourceItems
        .filter((row) => !addedItemIds.has(row.item_id))
        .map((row) => row.item_id),
    [selectableSourceItems, addedItemIds],
  );

  const handleTransferItemSelect = useCallback(
    (selection: ItemSelection) => {
      if (addedItemIds.has(selection.itemId)) {
        appToast.error('Item already added');
        return;
      }
      const row = sourceAvailableItems.find((r) => r.item_id === selection.itemId);
      setItemId(String(selection.itemId));
      if (row) {
        setItemPickerDisplayLabel(formatTransferSourceItemSummaryLabel(row, t('dlgAvail')));
      } else if (selection.itemName) {
        const unit = selection.itemUnit?.trim();
        const availPart =
          selection.availableQty != null
            ? unit
              ? `${selection.availableQty} ${t('dlgAvail')} ${unit}`
              : `${selection.availableQty} ${t('dlgAvail')}`
            : null;
        setItemPickerDisplayLabel(
          availPart ? `${selection.itemName} · ${availPart}` : selection.itemName,
        );
      }
      setItemPickerOpen(false);
    },
    [addedItemIds, sourceAvailableItems, t],
  );

  useEffect(() => {
    if (!open) return;
    setItemId('');
    setQty('');
    setItemPickerDisplayLabel(null);
    // Tour route changes source — keep pre-seeded belt line.
    if (tourCreateMode) return;
    setItems([]);
  }, [sourceType, sourceId, open, tourCreateMode]);

  useEffect(() => {
    if (isSameTransferLocation(sourceType, sourceId, destType, destId)) {
      setDestId('');
      setDestMachineDisplayLine('');
    }
  }, [sourceType, sourceId, destType, destId]);

  useEffect(() => {
    if (itemId && !selectableSourceItems.some((row) => String(row.item_id) === itemId)) {
      setItemId('');
      setQty('');
      setItemPickerDisplayLabel(null);
    }
  }, [itemId, selectableSourceItems]);

  const reset = () => {
    setSourceType('storage');
    setSourceId('');
    setDestType('storage');
    setDestId('');
    setDescription('');
    setItems([]);
    setItemId('');
    setQty('');
    setSourceMachineDisplayLine('');
    setDestMachineDisplayLine('');
    setSourceMachinePickerOpen(false);
    setDestMachinePickerOpen(false);
    setItemPickerOpen(false);
    setItemPickerDisplayLabel(null);
    setAddHintOpen(false);
    setUnaddedHintOpen(false);
    dismissAddButtonHighlight();
    setEditingItemId(null);
  };

  const canAddLineItem = (() => {
    if (!hasValidSource || !itemId.trim() || !qty.trim()) return false;
    const iid = parseInt(itemId, 10);
    const q = parseFloat(qty);
    if (isNaN(iid) || isNaN(q) || q <= 0) return false;
    const remaining = getRemainingQty(iid);
    return q <= remaining;
  })();

  useEffect(() => {
    if (canAddLineItem) setAddHintOpen(false);
  }, [canAddLineItem]);

  const tourLineItemId = useMemo(() => {
    if (!tourCreateMode) return null;
    return TRANSFER_TOUR_CREATE_ITEM_ID;
  }, [tourCreateMode]);

  const seedTourBeltLine = useCallback(() => {
    setItems((prev) => {
      if (prev.some((line) => line.item_id === TRANSFER_TOUR_FAKE_ITEM_ID_BELT)) return prev;
      return [{ item_id: TRANSFER_TOUR_FAKE_ITEM_ID_BELT, quantity: 4 }, ...prev];
    });
  }, []);

  const applyTourRoutePhase = useCallback(
    (phase: TransferTourRouteAutofillPhase) => {
      if (!tourCreateConfig) return;
      switch (phase) {
        case 'source-type':
          setSourceType('storage');
          window.dispatchEvent(new CustomEvent(HELP_GUIDE_TOUR_TRANSFER_SOURCE_TYPE_READY_EVENT));
          break;
        case 'source':
          setSourceId(String(tourCreateConfig.sourceFactoryId));
          window.dispatchEvent(new CustomEvent(HELP_GUIDE_TOUR_TRANSFER_SOURCE_READY_EVENT));
          break;
        case 'dest-type':
          setDestType('machine');
          window.dispatchEvent(new CustomEvent(HELP_GUIDE_TOUR_TRANSFER_DEST_TYPE_READY_EVENT));
          break;
        case 'destination':
          setDestId(String(tourCreateConfig.destMachineId));
          setDestMachineDisplayLine(tourCreateConfig.destDisplayName);
          seedTourBeltLine();
          window.dispatchEvent(new CustomEvent(HELP_GUIDE_TOUR_TRANSFER_DEST_READY_EVENT));
          break;
        default:
          break;
      }
    },
    [tourCreateConfig, seedTourBeltLine],
  );

  useEffect(() => {
    if (!open || !tourCreateConfig) return;
    if (tourCreateResetRef.current) return;
    tourCreateResetRef.current = true;
    setSourceType('machine');
    setSourceId('');
    setDestType('storage');
    setDestId('');
    setSourceMachineDisplayLine('');
    setDestMachineDisplayLine('');
    setDescription(tourCreateConfig?.orderDescription ?? '');
    setItems([]);
    setItemId('');
    setQty('');
    tourItemAdvanceEmittedRef.current = false;
  }, [open, tourCreateConfig]);

  useEffect(() => {
    if (!open) {
      tourCreateResetRef.current = false;
    }
  }, [open]);

  useEffect(() => {
    const hide =
      tourCreateMode &&
      (sourceMachinePickerOpen || destMachinePickerOpen || itemPickerOpen || tourSelectOpen);
    document.body.classList.toggle('help-guide-hide-driver-popover', hide);
    return () => {
      document.body.classList.remove('help-guide-hide-driver-popover');
    };
  }, [tourCreateMode, sourceMachinePickerOpen, destMachinePickerOpen, itemPickerOpen, tourSelectOpen]);

  useEffect(() => {
    if (!tourCreateMode || !transferTourActive) return;
    const onOpenPicker = () => setItemPickerOpen(true);
    window.addEventListener(HELP_GUIDE_OPEN_TOUR_TRANSFER_ITEM_PICKER_EVENT, onOpenPicker);
    return () => window.removeEventListener(HELP_GUIDE_OPEN_TOUR_TRANSFER_ITEM_PICKER_EVENT, onOpenPicker);
  }, [tourCreateMode, transferTourActive]);

  useEffect(() => {
    if (!tourCreateMode || !transferTourActive) return;
    const onRouteAutofill = (event: Event) => {
      const phase = (event as CustomEvent<{ phase: TransferTourRouteAutofillPhase }>).detail?.phase;
      if (!phase) return;
      applyTourRoutePhase(phase);
    };
    window.addEventListener(HELP_GUIDE_TOUR_TRANSFER_ROUTE_AUTOFILL_EVENT, onRouteAutofill);
    return () => window.removeEventListener(HELP_GUIDE_TOUR_TRANSFER_ROUTE_AUTOFILL_EVENT, onRouteAutofill);
  }, [tourCreateMode, transferTourActive, applyTourRoutePhase]);

  useEffect(() => {
    if (!tourCreateMode || !transferTourActive) return;
    const onQtyAutofill = () => {
      setQty(String(TRANSFER_TOUR_LINE.quantity));
      window.dispatchEvent(new CustomEvent(HELP_GUIDE_TOUR_TRANSFER_QTY_READY_EVENT));
    };
    window.addEventListener(HELP_GUIDE_TOUR_TRANSFER_QTY_AUTOFILL_EVENT, onQtyAutofill);
    return () => window.removeEventListener(HELP_GUIDE_TOUR_TRANSFER_QTY_AUTOFILL_EVENT, onQtyAutofill);
  }, [tourCreateMode, transferTourActive]);

  useEffect(() => {
    if (!tourCreateMode || !transferTourActive || tourLineItemId == null) return;
    if (tourItemAdvanceEmittedRef.current) return;
    if (itemId !== String(tourLineItemId)) return;
    tourItemAdvanceEmittedRef.current = true;
    window.dispatchEvent(new CustomEvent(HELP_GUIDE_TOUR_TRANSFER_ITEM_READY_EVENT));
  }, [itemId, tourCreateMode, transferTourActive, tourLineItemId]);

  useEffect(() => {
    if (!hasUnaddedItemDraft) {
      setUnaddedHintOpen(false);
      dismissAddButtonHighlight();
    }
  }, [hasUnaddedItemDraft, dismissAddButtonHighlight]);

  useEffect(() => {
    if (!unaddedHintOpen) return;
    const dismiss = (e: PointerEvent) => {
      if (!(e.target as Element).closest('[data-unadded-hint-root]')) {
        setUnaddedHintOpen(false);
      }
    };
    document.addEventListener('pointerdown', dismiss);
    return () => document.removeEventListener('pointerdown', dismiss);
  }, [unaddedHintOpen]);

  useEffect(() => {
    if (!addHintOpen) return;
    const dismiss = (e: PointerEvent) => {
      if (!(e.target as Element).closest('[data-add-item-hint-root]')) {
        setAddHintOpen(false);
      }
    };
    document.addEventListener('pointerdown', dismiss);
    return () => document.removeEventListener('pointerdown', dismiss);
  }, [addHintOpen]);

  const handleAddItemClick = () => {
    if (!hasValidSource) {
      appToast.error('Select a source location first');
      return;
    }
    if (!canAddLineItem) {
      setAddHintOpen(true);
      return;
    }
    const iid = parseInt(itemId, 10);
    const q = parseFloat(qty);
    const remaining = getRemainingQty(iid);
    if (q > remaining) {
      appToast.error(`Only ${remaining} available at source`);
      return;
    }
    if (items.some((line) => line.item_id === iid)) {
      appToast.error('Item already on this order — edit quantity below');
      return;
    }
    setItems((prev) => [...prev, { item_id: iid, quantity: q }]);
    setItemId('');
    setQty('');
    setAddHintOpen(false);
    dismissAddButtonHighlight();
    if (tourCreateMode && transferTourActive) {
      const tourQtyOk = q === TRANSFER_TOUR_LINE.quantity;
      if (tourQtyOk && tourLineItemId != null && iid === tourLineItemId) {
        window.dispatchEvent(new CustomEvent(HELP_GUIDE_TOUR_TRANSFER_LINE_ADDED_EVENT));
      }
    }
  };

  const addTourOilLineForGuide = useCallback(() => {
    if (!tourCreateMode || !transferTourActive || tourLineItemId == null) return;
    if (items.some((line) => line.item_id === tourLineItemId)) {
      window.dispatchEvent(new CustomEvent(HELP_GUIDE_TOUR_TRANSFER_LINE_ADDED_EVENT));
      return;
    }
    setItemId(String(tourLineItemId));
    setQty(String(TRANSFER_TOUR_LINE.quantity));
    const row = sourceAvailableItems.find((r) => r.item_id === tourLineItemId);
    if (row) {
      setItemPickerDisplayLabel(formatTransferSourceItemSummaryLabel(row, t('dlgAvail')));
    }
    setItems((prev) => [...prev, { item_id: tourLineItemId, quantity: TRANSFER_TOUR_LINE.quantity }]);
    setItemId('');
    setQty('');
    window.dispatchEvent(new CustomEvent(HELP_GUIDE_TOUR_TRANSFER_LINE_ADDED_EVENT));
  }, [tourCreateMode, transferTourActive, tourLineItemId, items, sourceAvailableItems, t]);

  useEffect(() => {
    if (!tourCreateMode || !transferTourActive) return;
    const onLineAutofillAdd = () => {
      addTourOilLineForGuide();
    };
    window.addEventListener(HELP_GUIDE_TOUR_TRANSFER_LINE_AUTOFILL_EVENT, onLineAutofillAdd);
    return () =>
      window.removeEventListener(HELP_GUIDE_TOUR_TRANSFER_LINE_AUTOFILL_EVENT, onLineAutofillAdd);
  }, [tourCreateMode, transferTourActive, addTourOilLineForGuide]);

  const handleRemoveItem = (idx: number) => {
    const removed = items[idx];
    if (removed && removed.item_id === editingItemId) setEditingItemId(null);
    setItems((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleUpdateLineQty = (idx: number, raw: string) => {
    const n = parseFloat(raw);
    if (raw.trim() === '' || Number.isNaN(n) || n <= 0) return;
    const itemIdNum = items[idx]?.item_id;
    if (itemIdNum == null) return;
    const maxQty = getRemainingQty(itemIdNum, idx);
    if (n > maxQty) {
      appToast.error(`Only ${maxQty} available at source`);
      return;
    }
    setItems((prev) =>
      prev.map((line, i) => (i === idx ? { ...line, quantity: n } : line))
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (sourceMachinePickerOpen || destMachinePickerOpen || itemPickerOpen) return;

    const sid = parseInt(sourceId, 10);
    const did = parseInt(destId, 10);
    if (isNaN(sid) || !sourceId) {
      appToast.error('Select source location');
      return;
    }
    if (isNaN(did) || !destId) {
      appToast.error('Select destination location');
      return;
    }
    if (isSameTransferLocation(sourceType, sourceId, destType, destId)) {
      appToast.error('Destination must be different from source');
      return;
    }
    if (
      handleUnaddedItemDraftOnSubmit({
        hasUnaddedItemDraft,
        unaddedHintOpen,
        setUnaddedHintOpen,
        pulseAddButtonHighlight,
        clearDraft: () => {
          setItemId('');
          setQty('');
        },
      }) === 'blocked'
    ) {
      return;
    }
    if (items.length === 0) {
      appToast.error('Add at least one transfer item');
      return;
    }

    if (tourCreateConfig && transferTourActive) {
      appToast.success(t('dlgTransferCreated'));
      reset();
      onOpenChange(false);
      window.dispatchEvent(new CustomEvent(HELP_GUIDE_OPEN_SAMPLE_EVENT));
      window.dispatchEvent(new CustomEvent(HELP_GUIDE_TRANSFER_CREATE_DONE_EVENT));
      return;
    }

    const orderData: CreateTransferOrder = {
      source_location_type: sourceType,
      source_location_id: sid,
      destination_location_type: destType,
      destination_location_id: did,
      description: description || undefined,
      current_status_id: 1,
      items: items.map((i) => ({ item_id: i.item_id, quantity: i.quantity, notes: i.notes })) as CreateTransferOrderItem[],
    };

    try {
      const result = await createOrder(orderData).unwrap();
      appToast.success(t('dlgTransferCreated'));
      reset();
      onSuccess(result);
      onOpenChange(false);
    } catch (err: unknown) {
      const e = err as { data?: { detail?: string } };
      appToast.error(e?.data?.detail || 'Failed to create transfer order');
    }
  };
  const handleSubmitRef = useRef(handleSubmit);
  handleSubmitRef.current = handleSubmit;

  useEffect(() => {
    if (!tourCreateMode || !transferTourActive || !open) return;
    const onTourSubmit = () => {
      const fakeEvent = { preventDefault: () => undefined } as React.FormEvent;
      void handleSubmitRef.current(fakeEvent);
    };
    window.addEventListener(HELP_GUIDE_TRANSFER_ORDER_SUBMIT_EVENT, onTourSubmit);
    return () => window.removeEventListener(HELP_GUIDE_TRANSFER_ORDER_SUBMIT_EVENT, onTourSubmit);
  }, [tourCreateMode, transferTourActive, open]);

  const lineItemsBlock = (
    <div className="flex min-h-0 min-w-0 flex-1 flex-col gap-3">
      <div className="flex shrink-0 items-center gap-2 min-w-0">
        <Label className="text-base">{t('dlgItemsRequired')}</Label>
        <span className="text-xs tabular-nums text-muted-foreground">{items.length} added</span>
      </div>

      <div className="shrink-0 space-y-2 rounded-lg border border-border bg-muted/20 p-3">
        <div data-help-tour={tourCreateMode ? 'transfer.tour-create.select-item' : undefined}>
          <ItemSelectSummaryButton
            className={cn('bg-background', tourCreateMode && 'help-guide-tour-field')}
            ariaLabel={t('dlgSelectItem')}
            emptyLabel={
              !hasValidSource
                ? t('dlgSelectSourceFirst')
                : loadingSourceItems
                  ? t('dlgLoadingAvailable')
                  : selectableSourceItems.length === 0
                    ? t('dlgNoItemsAtSource')
                    : t('dlgSelectItem')
            }
            selectedLabel={selectedTransferItemLabel}
            staleNumericId={itemId || null}
            onClick={() => {
              if (!hasValidSource || loadingSourceItems || selectableSourceItems.length === 0) return;
              setItemPickerOpen(true);
            }}
          />
        </div>
        <div className="flex flex-wrap items-end gap-2">
          <div className="grid min-w-[5rem] flex-1 gap-1">
            <Label className="text-xs text-muted-foreground">
              {t('dlgQty')}
              {selectedItemRemainingQty != null ? (
                <span className="ml-1 font-normal text-muted-foreground/80">
                  ({t('dlgMax', { qty: selectedItemRemainingQty })})
                </span>
              ) : null}
            </Label>
            <StepNumberInput
              min={1}
              max={selectedItemRemainingQty}
              step={1}
              value={qty}
              onChange={(e) => setQty(e.target.value)}
              placeholder="0"
              className="bg-background"
              disabled={!itemId || !hasValidSource}
              dataHelpTour={tourCreateMode ? 'transfer.tour-create.line-qty' : undefined}
            />
          </div>
          <div className="relative shrink-0" data-add-item-hint-root>
            {addHintOpen && !canAddLineItem ? (
              <div
                role="tooltip"
                className="absolute bottom-[calc(100%+0.5rem)] right-0 z-50 w-max max-w-[14rem] animate-in fade-in-0 zoom-in-95 rounded-md border border-border bg-popover px-3 py-2 text-xs leading-snug text-popover-foreground shadow-md"
              >
                {t('dlgSelectItemQty')}
              </div>
            ) : null}
            <Button
              type="button"
              size="icon"
              data-help-tour={tourCreateMode ? 'transfer.tour-create.line-add' : undefined}
              className={cn(
                canAddLineItem
                  ? 'h-10 w-10 bg-brand-primary text-primary-foreground hover:bg-brand-primary-hover'
                  : 'h-10 w-10 cursor-not-allowed bg-neutral-400 text-neutral-100 hover:bg-neutral-400 dark:bg-neutral-600 dark:text-neutral-300 dark:hover:bg-neutral-600',
                addButtonHighlighted && 'po-scroll-target-highlight'
              )}
              onClick={handleAddItemClick}
              onMouseEnter={() => {
                if (addButtonHighlighted) dismissAddButtonHighlight();
              }}
              aria-label="Add line item"
              aria-expanded={addHintOpen && !canAddLineItem}
              aria-disabled={!canAddLineItem}
              disabled={!hasValidSource || loadingSourceItems}
            >
              <Check className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      <div className="min-h-0 flex-1 divide-y overflow-y-auto rounded-lg border border-border bg-background">
        {items.length === 0 ? (
          <p className="px-3 py-8 text-center text-sm text-muted-foreground">{t('dlgNoOrderItems')}</p>
        ) : (
          items.map((it, idx) => {
            const item = sourceAvailableItems.find((row) => row.item_id === it.item_id);
            const unitSuffix = item?.item_unit ? ` ${item.item_unit}` : '';
            const maxQty = getRemainingQty(it.item_id, idx);
            const isEditing = editingItemId === it.item_id;
            return (
              <div key={it.item_id} className="flex items-start justify-between gap-3 px-3 py-2.5">
                <div className="min-w-0 flex-1 space-y-2">
                  <p className="truncate text-sm font-medium leading-tight text-foreground">
                    {item?.item_name ?? `Item #${it.item_id}`}
                  </p>
                  {isEditing ? (
                    <div className="grid max-w-[8rem] gap-1">
                      <Label className="text-[10px] text-muted-foreground">
                        Qty{unitSuffix}
                        {maxQty > 0 ? (
                          <span className="ml-1 font-normal text-muted-foreground/80">
                            (max {maxQty})
                          </span>
                        ) : null}
                      </Label>
                      <StepNumberInput
                        min={1}
                        max={maxQty}
                        step={1}
                        value={String(it.quantity)}
                        onChange={(e) => handleUpdateLineQty(idx, e.target.value)}
                        className="h-9 bg-background"
                      />
                    </div>
                  ) : (
                    <p className="text-xs tabular-nums text-muted-foreground">
                      Quantity {it.quantity}
                      {unitSuffix}
                    </p>
                  )}
                </div>
                <div className="flex shrink-0 items-center gap-0.5">
                  {isEditing ? (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="h-8 px-2 text-xs"
                      onClick={() => setEditingItemId(null)}
                    >
                      Done
                    </Button>
                  ) : (
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8"
                      onClick={() => setEditingItemId(it.item_id)}
                      aria-label={`Edit ${item?.item_name ?? 'item'}`}
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                  )}
                  <Button type="button" variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleRemoveItem(idx)}>
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );

  const orderFieldsBlock = (
    <div className="grid min-w-0 gap-4">
      <div className="grid gap-1">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <Label>{t('dlgSourceType')}</Label>
          <Select
            value={sourceType}
            onOpenChange={onTourSelectOpenChange}
            onValueChange={(v) => {
              setSourceType(v as typeof sourceType);
              setSourceId('');
              setSourceMachineDisplayLine('');
            }}
          >
            <SelectTrigger
              className={cn('mt-1', tourSelectTriggerClass)}
              data-help-tour={tourCreateMode ? 'transfer.tour-create.source-type' : undefined}
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent className={tourSelectContentClassName}>
              {SOURCE_TYPES.map((opt) => {
                const isTourSuggested = tourCreateMode && opt.value === 'storage';
                return (
                  <SelectItem
                    key={opt.value}
                    value={opt.value}
                    className={cn(isTourSuggested && TOUR_SUGGESTED_SELECT_OPTION_CLASS)}
                    data-tour-suggested-option={isTourSuggested ? 'true' : undefined}
                  >
                    {t(opt.labelKey)}
                  </SelectItem>
                );
              })}
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label>{t('dlgSource')}</Label>
          {sourceType === 'storage' || sourceType === 'damaged' ? (
            <Select
              value={sourceId || '__none__'}
              onOpenChange={onTourSelectOpenChange}
              onValueChange={(v) => {
                markSourceFactoryEdited();
                setSourceId(v === '__none__' ? '' : v);
              }}
              required
            >
              <SelectTrigger
                className={cn('mt-1', tourSelectTriggerClass)}
                data-help-tour={tourCreateMode ? 'transfer.tour-create.source' : undefined}
              >
                <SelectValue placeholder={t('dlgSelectFactory')} />
              </SelectTrigger>
              <SelectContent className={tourSelectContentClassName}>
                {!tourCreateMode ? (
                  <SelectItem value="__none__">{t('dlgSelectFactoryEllipsis')}</SelectItem>
                ) : null}
                {(tourCreateMode ? tourSourceFactories : factories).map((f) => {
                  const isTourSuggestedSource =
                    tourCreateMode &&
                    tourCreateConfig != null &&
                    f.id === tourCreateConfig.sourceFactoryId;
                  return (
                    <SelectItem
                      key={f.id}
                      value={f.id.toString()}
                      className={cn(isTourSuggestedSource && TOUR_SUGGESTED_SELECT_OPTION_CLASS)}
                      data-tour-suggested-option={isTourSuggestedSource ? 'true' : undefined}
                    >
                      {isTourSuggestedSource && tourCreateConfig
                        ? tourCreateConfig.sourceDisplayName
                        : f.name}
                    </SelectItem>
                  );
                })}
              </SelectContent>
            </Select>
          ) : (
            <MachineSelectSummaryButton
              onClick={() => setSourceMachinePickerOpen(true)}
              ariaLabel={
                sourceMachineDisplayLine
                  ? `Change source machine. Current: ${sourceMachineDisplayLine}`
                  : 'Select source machine'
              }
              selectedLine={sourceMachineDisplayLine || null}
              staleNumericId={sourceMachineDisplayLine ? null : sourceId || null}
              compactLabel
            />
          )}
        </div>
      </div>

      <div className="flex items-center justify-center gap-2" aria-hidden>
        <div className="h-px flex-1 bg-border" />
        <ArrowDown className="h-4 w-4 shrink-0 text-brand-primary" />
        <div className="h-px flex-1 bg-border" />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <Label>{t('dlgDestType')}</Label>
          <Select
            value={destType}
            onOpenChange={onTourSelectOpenChange}
            onValueChange={(v) => {
              setDestType(v as typeof destType);
              setDestId('');
              setDestMachineDisplayLine('');
            }}
          >
            <SelectTrigger
              className={cn('mt-1', tourSelectTriggerClass)}
              data-help-tour={tourCreateMode ? 'transfer.tour-create.dest-type' : undefined}
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent className={tourSelectContentClassName}>
              {DEST_TYPES.map((opt) => {
                const isTourSuggested = tourCreateMode && opt.value === 'machine';
                return (
                  <SelectItem
                    key={opt.value}
                    value={opt.value}
                    className={cn(isTourSuggested && TOUR_SUGGESTED_SELECT_OPTION_CLASS)}
                    data-tour-suggested-option={isTourSuggested ? 'true' : undefined}
                  >
                    {t(opt.labelKey)}
                  </SelectItem>
                );
              })}
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label>{t('dlgDestination')}</Label>
          {destType === 'storage' || destType === 'damaged' ? (
            <Select
              value={destId || '__none__'}
              onOpenChange={onTourSelectOpenChange}
              onValueChange={(v) => {
                markDestFactoryEdited();
                setDestId(v === '__none__' ? '' : v);
              }}
              required
            >
              <SelectTrigger className="mt-1">
                <SelectValue placeholder={t('dlgSelectFactory')} />
              </SelectTrigger>
              <SelectContent className={cn(tourSelectDropdownClass)}>
                <SelectItem value="__none__">{t('dlgSelectFactoryEllipsis')}</SelectItem>
                {destinationFactories.map((f) => (
                  <SelectItem key={f.id} value={f.id.toString()}>
                    {f.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          ) : destType === 'machine' ? (
            <div>
              <MachineSelectSummaryButton
                className={cn(tourCreateMode && 'help-guide-tour-field')}
                helpTourTarget={tourCreateMode ? 'transfer.tour-create.destination' : undefined}
                onClick={() => setDestMachinePickerOpen(true)}
                ariaLabel={
                  destMachineDisplayLine
                    ? `Change destination machine. Current: ${destMachineDisplayLine}`
                    : 'Select destination machine'
                }
                selectedLine={destMachineDisplayLine || null}
                staleNumericId={destMachineDisplayLine ? null : destId || null}
                compactLabel
              />
            </div>
          ) : (
            <Select
              value={destId}
              onOpenChange={onTourSelectOpenChange}
              onValueChange={setDestId}
              required
            >
              <SelectTrigger className="mt-1">
                <SelectValue placeholder={t('dlgSelectProject')} />
              </SelectTrigger>
              <SelectContent className={cn(tourSelectDropdownClass)}>
                {projects.map((p) => (
                  <SelectItem key={p.id} value={p.id.toString()}>
                    {p.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        </div>
      </div>
      </div>

      {tourCreateMode && tourCreateConfig && sourceId && destId ? (
        <p className="text-xs text-muted-foreground tabular-nums">
          {(() => {
            const route = transferTourRouteLabels();
            return `Storage · ${route.fromLabel} → Machine · ${route.toLabel}`;
          })()}
        </p>
      ) : null}

      <div>
        <Label>{t('dlgDescription')}</Label>
        <Input
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder={t('dlgOptional')}
          className="mt-1"
          readOnly={tourCreateMode}
          tabIndex={tourCreateMode ? -1 : undefined}
        />
      </div>
    </div>
  );

  return (
    <>
      <Dialog
        open={open}
        onOpenChange={(next) => {
          if (!next && tourCreateMode && transferTourActive) return;
          onOpenChange(next);
        }}
      >
        <DialogContent
          className="flex h-[66vh] max-h-[66vh] w-[min(56rem,94vw)] max-w-none flex-col gap-4 overflow-hidden p-6 sm:max-w-none"
          data-help-tour={tourCreateMode ? 'transfer.tour-create.shell' : undefined}
        >
          <DialogHeader className="shrink-0 space-y-0 text-left">
            <DialogTitle>{t('dlgAddTransfer')}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col gap-4 overflow-hidden">
            <div className="grid min-h-0 flex-1 grid-cols-1 gap-6 overflow-hidden md:grid-cols-2 md:gap-8 md:items-stretch">
              <div className="min-h-0 min-w-0 overflow-y-auto pl-2 pr-4 md:flex md:flex-col md:justify-center">
                {orderFieldsBlock}
              </div>
              <div className="flex min-h-0 min-w-0 flex-col border-t border-border pt-6 md:border-t-0 md:border-l md:border-border md:pt-0 md:pl-8">
                {lineItemsBlock}
              </div>
            </div>

            <div className="flex shrink-0 justify-end gap-2 border-t border-border pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                disabled={tourCreateMode && transferTourActive}
              >
                {tc('cancel')}
              </Button>
              <div className="relative" data-unadded-hint-root>
                {unaddedHintOpen ? (
                  <div
                    role="tooltip"
                    className="absolute bottom-[calc(100%+0.5rem)] right-0 z-50 w-max max-w-[16rem] animate-in fade-in-0 zoom-in-95 rounded-md border border-border bg-popover px-3 py-2 text-xs leading-snug text-popover-foreground shadow-md"
                  >
                    {t('dlgUnaddedHint')}
                  </div>
                ) : null}
                <Button
                  type="submit"
                  disabled={isLoading}
                  className="bg-brand-primary hover:bg-brand-primary-hover"
                  data-help-tour={tourCreateMode ? 'transfer.tour-create.submit' : undefined}
                >
                  {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  {t('dlgCreate')}
                </Button>
              </div>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <ItemSelectorDialog
        open={itemPickerOpen}
        onOpenChange={setItemPickerOpen}
        onSelect={handleTransferItemSelect}
        inventoryOnly
        inStockOnly
        includeMachineStock={sourceType === 'machine'}
        initialTab={sourceType === 'machine' ? 'machine' : 'storage'}
        lockedStorageFactoryId={
          sourceType === 'storage' || sourceType === 'damaged' ? sourceIdNum : undefined
        }
        lockedInventoryType={sourceType === 'damaged' ? 'DAMAGED' : sourceType === 'storage' ? 'STORAGE' : undefined}
        lockedMachineId={sourceType === 'machine' ? sourceIdNum : undefined}
        defaultFactoryId={sourceType !== 'machine' ? sourceIdNum : undefined}
        defaultMachineId={sourceType === 'machine' ? sourceIdNum : undefined}
        selectableItemIds={itemPickerSelectableIds.length > 0 ? itemPickerSelectableIds : undefined}
        selectedItemId={itemId ? parseInt(itemId, 10) : undefined}
        autoHighlightItemId={tourCreateMode && tourLineItemId != null ? tourLineItemId : undefined}
        tourStorageHighlightItemId={tourCreateMode ? tourLineItemId ?? undefined : undefined}
        tourStorageHighlightDataTour={
          tourCreateMode && tourLineItemId != null ? 'transfer.tour-create.storage-item-row' : undefined
        }
        instantSelectStorageItemId={tourCreateMode ? tourLineItemId ?? undefined : undefined}
        initialStorageSearch={tourCreateMode ? TRANSFER_TOUR_LINE.name : undefined}
        shellDataHelpTour={tourCreateMode ? 'transfer.tour-create.item-picker' : undefined}
        snapshotStorageRows={tourSnapshotStorageRows}
        title={t('dlgSelectItem')}
        description={
          tourCreateMode
            ? t('helpGuideTransfer.itemPickerDesc')
            : 'Search and pick from stock at the selected source.'
        }
      />
      <MachineSelectorDialog
        open={sourceMachinePickerOpen}
        onOpenChange={setSourceMachinePickerOpen}
        initialFactoryId={globalFactory?.id}
        title="Select source machine"
        description="Pick factory and section, highlight a machine, then confirm."
        onSelect={(m, ctx) => {
          if (isSameTransferLocation('machine', m.id, destType, destId)) {
            appToast.error('Source cannot be the same as destination');
            return;
          }
          setSourceId(String(m.id));
          setSourceMachineDisplayLine(`${ctx.factoryAbbreviation} · ${ctx.sectionAbbreviation} · ${ctx.machineName}`);
        }}
      />
      <MachineSelectorDialog
        open={destMachinePickerOpen}
        onOpenChange={setDestMachinePickerOpen}
        initialFactoryId={
          tourCreateMode && tourCreateConfig
            ? tourCreateConfig.destMachineFactoryId
            : globalFactory?.id
        }
        initialSectionId={
          tourCreateMode && tourCreateConfig?.destMachineSectionId != null
            ? tourCreateConfig.destMachineSectionId
            : undefined
        }
        allowedMachineIds={
          tourCreateMode && tourCreateConfig ? [tourCreateConfig.destMachineId] : undefined
        }
        allowedFactoryIds={tourDestPickerFactoryIds}
        suggestedFactoryId={
          tourCreateMode && tourCreateConfig ? tourCreateConfig.destFactoryId : undefined
        }
        allowedSectionIds={
          tourCreateMode && tourCreateConfig?.destMachineSectionId != null
            ? [tourCreateConfig.destMachineSectionId]
            : undefined
        }
        hideFactorySectionPickers={tourCreateMode ? false : undefined}
        shellDataHelpTour={
          tourCreateMode ? 'transfer.tour-create.dest-machine-picker' : undefined
        }
        title="Select destination machine"
        description={
          tourCreateMode && tourCreateConfig
            ? t('helpGuideTransfer.destMachinePickerDesc', {
                machineName: tourCreateConfig.destMachineLabel,
              })
            : 'Pick factory and section, highlight a machine, then confirm.'
        }
        onSelect={(m, ctx) => {
          if (isSameTransferLocation('machine', sourceId, 'machine', m.id)) {
            appToast.error('Destination cannot be the same as source');
            return;
          }
          setDestId(String(m.id));
          setDestMachineDisplayLine(
            tourCreateMode && tourCreateConfig
              ? tourCreateConfig.destDisplayName
              : `${ctx.factoryAbbreviation} · ${ctx.sectionAbbreviation} · ${ctx.machineName}`,
          );
        }}
      />
    </>
  );
};

export default AddTransferOrderDialog;
