import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import DatePickerField from '@/components/newcomponents/customui/DatePickerField';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { StepNumberInput } from '@/components/ui/step-number-input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  useCreateOrderTemplateMutation,
  useUpdateOrderTemplateMutation,
  useGetOrderTemplateItemsQuery,
  useAddOrderTemplateItemMutation,
  useUpdateOrderTemplateItemMutation,
  useRemoveOrderTemplateItemMutation,
} from '@/features/orderTemplates/orderTemplatesApi';
import { useGetAccountsQuery } from '@/features/accounts/accountsApi';
import { useGetFactoriesQuery } from '@/features/factories/factoriesApi';
import { useGetDepartmentsQuery } from '@/features/departments/departmentsApi';
import { useGetWorkspaceMembersQuery } from '@/features/workspaces/workspaceApi';
import { useAppSelector } from '@/app/hooks';
import type { OrderTemplate, CreateOrderTemplate } from '@/types/orderTemplate';
import { ALLOCATION_TYPES, type AllocationTypeValue } from '@/components/newcomponents/customui/orders/expenseOrderConstants';
import { API_LIMITS } from '@/constants/apiLimits';
import LineItemCommitCheckButton from '@/components/newcomponents/customui/orders/LineItemCommitCheckButton';
import { Info, Loader2, Trash2, UserPlus, X } from 'lucide-react';
import { avatarColor, initialsOf } from '@/components/newcomponents/customui/orders/transferOrderApprovals';
import { appToast } from '@/lib/appToast';
import AccountSelectorDialog from '@/components/newcomponents/customui/AccountSelectorDialog';
import { AccountSelectSummaryButton } from '@/components/newcomponents/customui/AccountSelectSummaryButton';
import { cn } from '@/lib/utils';
import { HELP_GUIDE_TOUR_ID } from '@/features/helpGuides/helpGuideTourIds';
import {
  HELP_GUIDE_EXPENSE_TEMPLATE_CREATE_DONE_EVENT,
  HELP_GUIDE_EXPENSE_TEMPLATE_SUBMIT_EVENT,
  HELP_GUIDE_TOUR_EXPENSE_TEMPLATE_DESC_READY_EVENT,
  HELP_GUIDE_TOUR_EXPENSE_TEMPLATE_LINE_ADDED_EVENT,
  HELP_GUIDE_TOUR_EXPENSE_TEMPLATE_LINE_AUTOFILL_EVENT,
  HELP_GUIDE_TOUR_EXPENSE_TEMPLATE_LINE_QTY_STEP_FOCUS_EVENT,
  HELP_GUIDE_TOUR_EXPENSE_TEMPLATE_PRICE_READY_EVENT,
  HELP_GUIDE_TOUR_EXPENSE_TEMPLATE_QTY_READY_EVENT,
  useHelpGuideTourActive,
} from '@/features/helpGuides/helpGuideSession';
import { EXPENSE_TOUR_WATER_LINE } from '@/features/helpGuides/expenseTourCreateSeed';

const RECURRENCE_TYPES = [
  { value: 'daily', label: 'Daily' },
  { value: 'weekly', label: 'Weekly' },
  { value: 'biweekly', label: 'Biweekly' },
  { value: 'monthly', label: 'Monthly' },
  { value: 'quarterly', label: 'Quarterly' },
  { value: 'annually', label: 'Annually' },
  { value: 'custom', label: 'Custom' },
] as const;

interface ExistingLineDraft {
  id: number;
  description: string;
  quantity: string;
  unit: string;
  unit_price: string;
  removed: boolean;
}

interface PendingNewLine {
  key: string;
  description: string;
  quantity: number;
  unit: string;
  unit_price: number;
}

function newLineKey() {
  return `n-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

const formatMoney = (n: number) =>
  n.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export interface ExpenseTourTemplateCreateConfig {
  templateName: string;
  description: string;
  accountId: number | null;
  factoryId: number;
  factoryDisplayName: string;
  lines: Array<{ description: string; quantity: number; unit: string; unit_price: number }>;
}

export interface CreateEditExpenseTemplateDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  template?: OrderTemplate | null;
  tourCreateConfig?: ExpenseTourTemplateCreateConfig | null;
}

const CreateEditExpenseTemplateDialog: React.FC<CreateEditExpenseTemplateDialogProps> = ({
  open,
  onOpenChange,
  template,
  tourCreateConfig = null,
}) => {
  const { t } = useTranslation('orders');
  const isEdit = template != null;
  const tourCreateMode = Boolean(tourCreateConfig && open && !isEdit);
  const expenseTourActive = useHelpGuideTourActive([HELP_GUIDE_TOUR_ID.expenseOrders]);
  const tourCreateSeedAppliedRef = useRef(false);
  const tourDescAdvanceEmittedRef = useRef(false);
  const tourQtyAdvanceEmittedRef = useRef(false);
  const tourPriceAdvanceEmittedRef = useRef(false);
  const { workspace } = useAppSelector((s) => s.auth);

  const [templateName, setTemplateName] = useState('');
  const [description, setDescription] = useState('');
  const [accountId, setAccountId] = useState<string>('none');
  const [allocationType, setAllocationType] = useState<AllocationTypeValue>('other');
  const [costCenterId, setCostCenterId] = useState<string>('none');
  const [accountPickerOpen, setAccountPickerOpen] = useState(false);

  const [requiresApproval, setRequiresApproval] = useState(true);
  const [defaultApproverId, setDefaultApproverId] = useState<string>('none');

  const [isRecurring, setIsRecurring] = useState(false);
  const [recurrenceType, setRecurrenceType] = useState<string>('monthly');
  const [recurrenceInterval, setRecurrenceInterval] = useState('1');
  const [recurrenceDay, setRecurrenceDay] = useState('1');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [generateDaysBefore, setGenerateDaysBefore] = useState('0');

  const [existingLines, setExistingLines] = useState<ExistingLineDraft[]>([]);
  const [pendingNewLines, setPendingNewLines] = useState<PendingNewLine[]>([]);
  const [lineDescription, setLineDescription] = useState('');
  const [lineQty, setLineQty] = useState('1');
  const [lineUnit, setLineUnit] = useState('');
  const [linePrice, setLinePrice] = useState('');
  const [addHintOpen, setAddHintOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const { data: accounts = [] } = useGetAccountsQuery({ skip: 0, limit: API_LIMITS.STRICT_100 }, { skip: !open });
  const { data: factories = [] } = useGetFactoriesQuery({ skip: 0, limit: API_LIMITS.FLEXIBLE_1000 }, { skip: !open });
  const { data: departments = [] } = useGetDepartmentsQuery({ skip: 0, limit: API_LIMITS.FLEXIBLE_1000 }, { skip: !open });
  const { data: members = [] } = useGetWorkspaceMembersQuery(workspace?.id ?? 0, { skip: !open || !workspace?.id });
  const { data: templateItems = [] } = useGetOrderTemplateItemsQuery(template?.id ?? 0, {
    skip: !open || !isEdit,
  });

  const [createTemplate, { isLoading: isCreating }] = useCreateOrderTemplateMutation();
  const [updateTemplate, { isLoading: isUpdating }] = useUpdateOrderTemplateMutation();
  const [addItem] = useAddOrderTemplateItemMutation();
  const [updateItem] = useUpdateOrderTemplateItemMutation();
  const [removeItem] = useRemoveOrderTemplateItemMutation();

  const costCenterOptions = useMemo(() => {
    if (allocationType === 'factory') return factories.map((f) => ({ id: f.id, label: f.name }));
    if (allocationType === 'department') return departments.map((d) => ({ id: d.id, label: d.name }));
    return [];
  }, [allocationType, factories, departments]);

  const assignableMembers = members.filter((m) => m.status === 'active');

  const selectedApproverMember = useMemo(() => {
    if (defaultApproverId === 'none') return undefined;
    const id = Number(defaultApproverId);
    if (Number.isNaN(id)) return undefined;
    return assignableMembers.find((m) => m.user_id === id);
  }, [defaultApproverId, assignableMembers]);

  useEffect(() => {
    if (!open || !tourCreateConfig || isEdit) return;
    if (tourCreateSeedAppliedRef.current) return;
    tourCreateSeedAppliedRef.current = true;
    setTemplateName(tourCreateConfig.templateName);
    setDescription(tourCreateConfig.description);
    setAccountId(tourCreateConfig.accountId != null ? String(tourCreateConfig.accountId) : 'none');
    setAllocationType('factory');
    setCostCenterId(String(tourCreateConfig.factoryId));
    setRequiresApproval(true);
    setDefaultApproverId('none');
    setIsRecurring(false);
    const seedLines = tourCreateConfig.lines.length > 0 ? [tourCreateConfig.lines[0]] : [];
    setPendingNewLines(
      seedLines.map((line) => ({
        key: newLineKey(),
        description: line.description,
        quantity: line.quantity,
        unit: line.unit,
        unit_price: line.unit_price,
      })),
    );
    setExistingLines([]);
    setLineDescription('');
    setLineQty('1');
    setLineUnit('');
    setLinePrice('');
    tourDescAdvanceEmittedRef.current = false;
    tourQtyAdvanceEmittedRef.current = false;
    tourPriceAdvanceEmittedRef.current = false;
  }, [open, tourCreateConfig, isEdit]);

  useEffect(() => {
    if (!open) tourCreateSeedAppliedRef.current = false;
  }, [open]);

  useEffect(() => {
    if (!tourCreateMode || !expenseTourActive) return;
    const onAutofill = (event: Event) => {
      const phase =
        (event as CustomEvent<{ phase?: 'description' | 'quantity' | 'price' | 'finalize' }>).detail?.phase ??
        'description';
      if (phase === 'description') {
        setLineDescription(EXPENSE_TOUR_WATER_LINE.description);
        setLineUnit(EXPENSE_TOUR_WATER_LINE.unit);
        return;
      }
      if (phase === 'quantity') {
        tourQtyAdvanceEmittedRef.current = true;
        setLineQty(String(EXPENSE_TOUR_WATER_LINE.quantity));
        setLineUnit(EXPENSE_TOUR_WATER_LINE.unit);
        window.dispatchEvent(new CustomEvent(HELP_GUIDE_TOUR_EXPENSE_TEMPLATE_QTY_READY_EVENT));
        return;
      }
      if (phase === 'price') {
        tourPriceAdvanceEmittedRef.current = true;
        setLinePrice(String(EXPENSE_TOUR_WATER_LINE.unit_price));
        window.dispatchEvent(new CustomEvent(HELP_GUIDE_TOUR_EXPENSE_TEMPLATE_PRICE_READY_EVENT));
        return;
      }
      if (phase === 'finalize') {
        const water = EXPENSE_TOUR_WATER_LINE;
        setPendingNewLines((prev) => {
          const hasWater = prev.some(
            (l) =>
              l.description === water.description &&
              Number(l.quantity) === water.quantity &&
              Number(l.unit_price) === water.unit_price,
          );
          if (!hasWater) {
            return [
              ...prev,
              {
                key: newLineKey(),
                description: water.description,
                quantity: water.quantity,
                unit: water.unit,
                unit_price: water.unit_price,
              },
            ];
          }
          return prev;
        });
        setLineDescription('');
        setLineQty('1');
        setLineUnit('');
        setLinePrice('');
        window.dispatchEvent(new CustomEvent(HELP_GUIDE_TOUR_EXPENSE_TEMPLATE_LINE_ADDED_EVENT));
        return;
      }
    };
    window.addEventListener(HELP_GUIDE_TOUR_EXPENSE_TEMPLATE_LINE_AUTOFILL_EVENT, onAutofill);
    return () => window.removeEventListener(HELP_GUIDE_TOUR_EXPENSE_TEMPLATE_LINE_AUTOFILL_EVENT, onAutofill);
  }, [tourCreateMode, expenseTourActive]);

  useEffect(() => {
    if (!tourCreateMode || !expenseTourActive) return;
    if (tourDescAdvanceEmittedRef.current) return;
    if (lineDescription.trim() !== EXPENSE_TOUR_WATER_LINE.description) return;
    tourDescAdvanceEmittedRef.current = true;
    window.dispatchEvent(new CustomEvent(HELP_GUIDE_TOUR_EXPENSE_TEMPLATE_DESC_READY_EVENT));
  }, [lineDescription, tourCreateMode, expenseTourActive]);

  useEffect(() => {
    if (!tourCreateMode || !expenseTourActive) return;
    const onQtyStepFocus = () => {
      tourQtyAdvanceEmittedRef.current = false;
    };
    window.addEventListener(HELP_GUIDE_TOUR_EXPENSE_TEMPLATE_LINE_QTY_STEP_FOCUS_EVENT, onQtyStepFocus);
    return () =>
      window.removeEventListener(HELP_GUIDE_TOUR_EXPENSE_TEMPLATE_LINE_QTY_STEP_FOCUS_EVENT, onQtyStepFocus);
  }, [tourCreateMode, expenseTourActive]);

  useEffect(() => {
    if (!tourCreateMode || !expenseTourActive) return;
    if (tourQtyAdvanceEmittedRef.current) return;
    const q = parseFloat(lineQty);
    if (Number.isNaN(q) || q !== EXPENSE_TOUR_WATER_LINE.quantity) return;
    tourQtyAdvanceEmittedRef.current = true;
    window.dispatchEvent(new CustomEvent(HELP_GUIDE_TOUR_EXPENSE_TEMPLATE_QTY_READY_EVENT));
  }, [lineQty, tourCreateMode, expenseTourActive]);

  useEffect(() => {
    if (!tourCreateMode || !expenseTourActive) return;
    if (tourPriceAdvanceEmittedRef.current) return;
    const p = parseFloat(linePrice);
    if (Number.isNaN(p) || p !== EXPENSE_TOUR_WATER_LINE.unit_price) return;
    tourPriceAdvanceEmittedRef.current = true;
    window.dispatchEvent(new CustomEvent(HELP_GUIDE_TOUR_EXPENSE_TEMPLATE_PRICE_READY_EVENT));
  }, [linePrice, tourCreateMode, expenseTourActive]);

  useEffect(() => {
    if (!open) return;
    if (tourCreateMode) return;
    if (template) {
      setTemplateName(template.template_name);
      setDescription(template.description ?? '');
      setAccountId(template.account_id != null ? String(template.account_id) : 'none');
      setAllocationType((template.expense_category as AllocationTypeValue) || 'other');
      setCostCenterId(template.cost_center_id != null ? String(template.cost_center_id) : 'none');
      setRequiresApproval(template.requires_approval && !template.auto_approve);
      setDefaultApproverId(template.default_approver_id != null ? String(template.default_approver_id) : 'none');
      setIsRecurring(template.is_recurring);
      setRecurrenceType(template.recurrence_type || 'monthly');
      setRecurrenceInterval(template.recurrence_interval != null ? String(template.recurrence_interval) : '1');
      setRecurrenceDay(template.recurrence_day != null ? String(template.recurrence_day) : '1');
      setStartDate(template.start_date ?? '');
      setEndDate(template.end_date ?? '');
      setGenerateDaysBefore(String(template.generate_days_before ?? 0));
    } else {
      setTemplateName('');
      setDescription('');
      setAccountId('none');
      setAllocationType('other');
      setCostCenterId('none');
      setRequiresApproval(true);
      setDefaultApproverId('none');
      setIsRecurring(false);
      setRecurrenceType('monthly');
      setRecurrenceInterval('1');
      setRecurrenceDay('1');
      setStartDate('');
      setEndDate('');
      setGenerateDaysBefore('0');
    }
    setPendingNewLines([]);
    setLineDescription('');
    setLineQty('1');
    setLineUnit('');
    setLinePrice('');
  }, [open, template, tourCreateMode]);

  useEffect(() => {
    if (!open || !isEdit) return;
    setExistingLines(
      templateItems.map((it) => ({
        id: it.id,
        description: it.description ?? '',
        quantity: String(it.quantity),
        unit: it.unit ?? '',
        unit_price: it.unit_price != null ? String(it.unit_price) : '',
        removed: false,
      }))
    );
  }, [open, isEdit, templateItems]);

  const handleAddLine = () => {
    const q = parseFloat(lineQty);
    const p = parseFloat(linePrice);
    if (!lineDescription.trim()) {
      appToast.error('Enter a description for this line');
      return;
    }
    if (isNaN(q) || q <= 0) {
      appToast.error('Enter a valid quantity');
      return;
    }
    if (isNaN(p) || p < 0) {
      appToast.error('Enter a valid unit price');
      return;
    }
    setPendingNewLines((prev) => [
      ...prev,
      { key: newLineKey(), description: lineDescription.trim(), quantity: q, unit: lineUnit.trim(), unit_price: p },
    ]);
    setLineDescription('');
    setLineQty('1');
    setLineUnit('');
    setLinePrice('');
    if (tourCreateMode && expenseTourActive) {
      const descOk = lineDescription.trim() === EXPENSE_TOUR_WATER_LINE.description;
      const qtyOk = q === EXPENSE_TOUR_WATER_LINE.quantity;
      const priceOk = p === EXPENSE_TOUR_WATER_LINE.unit_price;
      if (descOk && qtyOk && priceOk) {
        window.dispatchEvent(new CustomEvent(HELP_GUIDE_TOUR_EXPENSE_TEMPLATE_LINE_ADDED_EVENT));
      }
    }
  };

  const canAddLine = useMemo(() => {
    const q = parseFloat(lineQty);
    const p = parseFloat(linePrice);
    return (
      lineDescription.trim().length > 0 &&
      !Number.isNaN(q) &&
      q > 0 &&
      !Number.isNaN(p) &&
      p >= 0
    );
  }, [lineDescription, lineQty, linePrice]);

  const handleAddLineClick = () => {
    if (!canAddLine) {
      setAddHintOpen(true);
      return;
    }
    setAddHintOpen(false);
    handleAddLine();
  };

  const handleSubmit = async () => {
    if (tourCreateMode && expenseTourActive) {
      onOpenChange(false);
      window.dispatchEvent(new CustomEvent(HELP_GUIDE_EXPENSE_TEMPLATE_CREATE_DONE_EVENT));
      return;
    }

    if (!templateName.trim()) {
      appToast.error('Enter a template name');
      return;
    }
    if (allocationType !== 'other' && costCenterId === 'none') {
      appToast.error(`Select a ${allocationType} for this template`);
      return;
    }

    const aid = accountId !== 'none' ? Number(accountId) : null;
    const basePayload = {
      template_name: templateName.trim(),
      description: description.trim() || null,
      notes: isEdit && template ? template.notes ?? null : null,
      account_id: aid,
      expense_category: allocationType,
      cost_center_id: allocationType === 'other' ? null : Number(costCenterId),
      requires_approval: true,
      auto_approve: !requiresApproval,
      default_approver_id:
        requiresApproval && defaultApproverId !== 'none' ? Number(defaultApproverId) : null,
      is_recurring: isRecurring,
      recurrence_type: isRecurring ? recurrenceType : null,
      recurrence_interval: isRecurring && recurrenceType === 'custom' ? Number(recurrenceInterval) || null : null,
      recurrence_day: isRecurring ? Number(recurrenceDay) || null : null,
      start_date: isRecurring && startDate ? startDate : null,
      end_date: isRecurring && endDate ? endDate : null,
      generate_days_before: isRecurring ? Number(generateDaysBefore) || 0 : 0,
    };

    setIsSaving(true);
    try {
      if (isEdit && template) {
        await updateTemplate({ id: template.id, data: basePayload }).unwrap();

        for (const line of existingLines) {
          const orig = templateItems.find((i) => i.id === line.id);
          if (!orig) continue;
          if (line.removed) {
            await removeItem(line.id).unwrap();
            continue;
          }
          const payload = {
            description: line.description.trim() || null,
            quantity: Number(line.quantity),
            unit: line.unit || null,
            unit_price: line.unit_price ? Number(line.unit_price) : null,
          };
          const changed =
            orig.description !== payload.description ||
            Number(orig.quantity) !== payload.quantity ||
            (orig.unit ?? '') !== (payload.unit ?? '') ||
            Number(orig.unit_price ?? 0) !== Number(payload.unit_price ?? 0);
          if (changed) {
            await updateItem({ itemId: line.id, data: payload }).unwrap();
          }
        }
        for (const line of pendingNewLines) {
          await addItem({
            tplId: template.id,
            data: { description: line.description, quantity: line.quantity, unit: line.unit || null, unit_price: line.unit_price },
          }).unwrap();
        }
        appToast.success('Template updated');
      } else {
        const createPayload: CreateOrderTemplate = {
          ...basePayload,
          items: [
            ...pendingNewLines.map((line) => ({
              description: line.description,
              quantity: line.quantity,
              unit: line.unit || null,
              unit_price: line.unit_price,
            })),
          ],
        };
        await createTemplate(createPayload).unwrap();
        appToast.success('Template created');
      }
      onOpenChange(false);
    } catch (err: unknown) {
      const e = err as { data?: { detail?: string } };
      appToast.error(e?.data?.detail || 'Failed to save template');
    } finally {
      setIsSaving(false);
    }
  };

  useEffect(() => {
    if (!tourCreateMode || !expenseTourActive || !open) return;
    const onTourSubmit = () => {
      void handleSubmit();
    };
    window.addEventListener(HELP_GUIDE_EXPENSE_TEMPLATE_SUBMIT_EVENT, onTourSubmit);
    return () => window.removeEventListener(HELP_GUIDE_EXPENSE_TEMPLATE_SUBMIT_EVENT, onTourSubmit);
  });

  const submitting = isSaving || isCreating || isUpdating;
  const dayLabel = recurrenceType === 'weekly' || recurrenceType === 'biweekly' ? 'Day of week (0-6)' : 'Day of month (1-31)';

  const activeLineCount =
    existingLines.filter((l) => !l.removed).length + pendingNewLines.length;

  const linesTotal = useMemo(() => {
    let sum = 0;
    for (const line of existingLines) {
      if (line.removed) continue;
      const q = parseFloat(line.quantity);
      const p = parseFloat(line.unit_price);
      if (!Number.isNaN(q) && !Number.isNaN(p)) sum += q * p;
    }
    for (const line of pendingNewLines) {
      sum += line.quantity * line.unit_price;
    }
    return sum;
  }, [existingLines, pendingNewLines]);

  const metadataFieldsBlock = (
    <div className={cn('grid min-w-0 gap-4', tourCreateMode && 'pointer-events-none')}>
            <div>
              <Label>Template name *</Label>
              <Input
                value={templateName}
                onChange={(e) => setTemplateName(e.target.value)}
                placeholder="e.g. Monthly office rent"
                className="mt-1"
                readOnly={tourCreateMode}
              />
            </div>
            <div>
              <Label>Description</Label>
              <Input value={description} onChange={(e) => setDescription(e.target.value)} placeholder="e.g. PC fix" className="mt-1" />
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <Label>Account</Label>
                <AccountSelectSummaryButton
                  onClick={() => setAccountPickerOpen(true)}
                  ariaLabel="Select optional account"
                  selectedLine={accountId !== 'none' ? accounts.find((a) => a.id === Number(accountId))?.name || null : null}
                  staleNumericId={accountId !== 'none' ? accountId : null}
                  compactLabel
                  className="mt-1"
                />
                <AccountSelectorDialog
                  open={accountPickerOpen}
                  onOpenChange={setAccountPickerOpen}
                  title="Select account (optional)"
                  description="Default account for expense orders created from this template."
                  selectedAccountId={accountId !== 'none' ? Number(accountId) : undefined}
                  allowClear
                  onSelect={(account) => setAccountId(account ? String(account.id) : 'none')}
                />
              </div>
              <div>
                <Label>Attribute to *</Label>
                <Select
                  value={allocationType}
                  onValueChange={(v) => {
                    setAllocationType(v as AllocationTypeValue);
                    setCostCenterId('none');
                  }}
                >
                  <SelectTrigger className="mt-1">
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
            {allocationType !== 'other' && (
              <div>
                <Label>{allocationType === 'factory' ? 'Factory *' : 'Department *'}</Label>
                <Select value={costCenterId} onValueChange={setCostCenterId}>
                  <SelectTrigger className="mt-1">
                    <SelectValue placeholder="Select…" />
                  </SelectTrigger>
                  <SelectContent>
                    {costCenterOptions.length === 0 ? (
                      <div className="px-2 py-1.5 text-sm text-muted-foreground">
                        No {allocationType === 'factory' ? 'factories' : 'departments'} found
                      </div>
                    ) : (
                      costCenterOptions.map((o) => (
                        <SelectItem key={o.id} value={String(o.id)}>
                          {tourCreateMode &&
                          tourCreateConfig &&
                          allocationType === 'factory' &&
                          o.id === tourCreateConfig.factoryId
                            ? tourCreateConfig.factoryDisplayName
                            : o.label}
                        </SelectItem>
                      ))
                    )}
                  </SelectContent>
                </Select>
              </div>
            )}
      {!tourCreateMode ? (
        <div className="space-y-3 border-t border-border pt-4">
          <p className="text-sm font-medium text-foreground">Approval defaults</p>
          <div className="flex items-center justify-between gap-3 rounded-lg border border-border p-3">
            <div className="min-w-0 pr-2">
              <p className="text-sm font-medium text-foreground">Require approval</p>
              <p className="text-xs text-muted-foreground">
                {requiresApproval
                  ? 'Someone must approve before invoicing.'
                  : 'Auto-approve — event log records approval on create.'}
              </p>
            </div>
            <Switch
              checked={requiresApproval}
              onCheckedChange={(checked) => {
                setRequiresApproval(checked);
                if (!checked) setDefaultApproverId('none');
              }}
              className="shrink-0"
            />
          </div>
          {requiresApproval ? (
            <div className="space-y-2">
              <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                Assigned approvers
              </p>
              <p className="text-xs text-muted-foreground">
                Optional. One person is pre-added on orders created from this template (expense templates
                support a single default approver).
              </p>
              {assignableMembers.length > 0 && !selectedApproverMember ? (
                <div className="flex items-center gap-2">
                  <UserPlus className="h-4 w-4 shrink-0 text-muted-foreground" />
                  <Select value="" onValueChange={(v) => setDefaultApproverId(v)}>
                    <SelectTrigger className="h-9 flex-1">
                      <SelectValue placeholder="Add approver…" />
                    </SelectTrigger>
                    <SelectContent>
                      {assignableMembers.map((m) => (
                        <SelectItem key={m.user_id} value={String(m.user_id)}>
                          {m.user_name ?? m.user_email ?? `User #${m.user_id}`}
                          {m.user_position ? ` · ${m.user_position}` : ''}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              ) : null}
              {selectedApproverMember ? (
                <div className="flex items-center justify-between gap-2 rounded-lg border border-border px-3 py-2">
                  <div className="flex min-w-0 items-center gap-2">
                    <div
                      className={cn(
                        'flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-semibold text-white',
                        avatarColor(selectedApproverMember.user_id),
                      )}
                    >
                      {initialsOf(selectedApproverMember.user_name)}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-foreground">
                        {selectedApproverMember.user_name ??
                          selectedApproverMember.user_email ??
                          `User #${selectedApproverMember.user_id}`}
                      </p>
                      {selectedApproverMember.user_position ? (
                        <p className="truncate text-xs text-muted-foreground">
                          {selectedApproverMember.user_position}
                        </p>
                      ) : null}
                    </div>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="shrink-0"
                    onClick={() => setDefaultApproverId('none')}
                    aria-label="Remove approver"
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              ) : (
                <div className="rounded-lg border border-dashed border-border bg-muted/20 px-4 py-5 text-center">
                  <p className="text-sm text-muted-foreground">No approver assigned yet</p>
                </div>
              )}
            </div>
          ) : null}
        </div>
      ) : null}

      {!tourCreateMode ? (
        <div className="space-y-3 border-t border-border pt-4">
            <div className="flex items-center justify-between rounded-lg border border-border p-3">
              <div>
                <p className="text-sm font-medium text-foreground">Recurring template</p>
                <p className="text-xs text-muted-foreground">Save a repeat schedule for this template.</p>
              </div>
              <Switch checked={isRecurring} onCheckedChange={setIsRecurring} />
            </div>

            {isRecurring && (
              <div className="space-y-4 rounded-lg border border-border bg-muted/20 p-4">
                <div className="flex items-start gap-2 rounded-md border border-amber-300/60 bg-amber-50 px-3 py-2 text-xs text-amber-800 dark:border-amber-700/60 dark:bg-amber-950/30 dark:text-amber-300">
                  <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                  <span>
                    Automatic generation isn&apos;t active yet — you&apos;ll still need to create orders from this
                    template manually. This just saves your intended schedule for later.
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <Label>Frequency</Label>
                    <Select value={recurrenceType} onValueChange={setRecurrenceType}>
                      <SelectTrigger className="mt-1">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {RECURRENCE_TYPES.map((r) => (
                          <SelectItem key={r.value} value={r.value}>
                            {r.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  {recurrenceType === 'custom' && (
                    <div>
                      <Label>Interval (days)</Label>
                      <StepNumberInput min={1} step={1} value={recurrenceInterval} onChange={(e) => setRecurrenceInterval(e.target.value)} />
                    </div>
                  )}
                  <div>
                    <Label>{dayLabel}</Label>
                    <StepNumberInput min={0} step={1} value={recurrenceDay} onChange={(e) => setRecurrenceDay(e.target.value)} />
                  </div>
                  <div>
                    <Label>Generate days before</Label>
                    <StepNumberInput min={0} step={1} value={generateDaysBefore} onChange={(e) => setGenerateDaysBefore(e.target.value)} />
                  </div>
                  <div>
                    <Label>Start date</Label>
                    <DatePickerField
                      value={startDate}
                      onChange={setStartDate}
                      triggerClassName="mt-1 h-10 w-full px-3 text-sm"
                      aria-label="Start date"
                    />
                  </div>
                  <div>
                    <Label>End date</Label>
                    <DatePickerField
                      value={endDate}
                      onChange={setEndDate}
                      placeholder="Optional"
                      recurrenceStartDate={startDate}
                      triggerClassName="mt-1 h-10 w-full px-3 text-sm"
                      aria-label="End date"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>
          ) : null}
    </div>
  );

  const lineItemsBlock = (
    <div className="flex min-h-0 min-w-0 flex-1 flex-col gap-3">
      <div className="flex min-w-0 shrink-0 items-center gap-2">
        <Label className="text-base">{t('dlgExpensesRequired')}</Label>
        <span className="text-xs text-muted-foreground tabular-nums">
          {t('dlgAddedCount', { count: activeLineCount })}
        </span>
      </div>

      <div
        className={cn(
          'shrink-0 space-y-2 rounded-lg border border-border bg-muted/20 p-3',
          tourCreateMode && 'pointer-events-auto',
        )}
      >
        <div className="grid gap-1">
          <Label className="text-xs text-muted-foreground">{t('dlgDescription')}</Label>
          <Input
            value={lineDescription}
            onChange={(e) => setLineDescription(e.target.value)}
            placeholder={t('dlgWhatBilled')}
            className="bg-background"
            data-help-tour={tourCreateMode ? 'expense.tour-template.line-desc' : undefined}
          />
        </div>
        <div className="flex flex-wrap items-end gap-2">
          <div className="grid min-w-[5rem] flex-1 gap-1">
            <Label className="text-xs text-muted-foreground">{t('dlgQty')}</Label>
            <StepNumberInput
              min={1}
              step={1}
              value={lineQty}
              onChange={(e) => setLineQty(e.target.value)}
              placeholder="0"
              className="bg-background"
              incrementDataHelpTour={tourCreateMode ? 'expense.tour-template.line-qty-inc' : undefined}
            />
          </div>
          <div className="grid w-[5.5rem] gap-1">
            <Label className="text-xs text-muted-foreground">{t('dlgUnit')}</Label>
            <Input
              value={lineUnit}
              onChange={(e) => setLineUnit(e.target.value)}
              placeholder={t('dlgUnitEg')}
              className="bg-background"
            />
          </div>
          <div className="grid min-w-[5.5rem] flex-1 gap-1">
            <Label className="text-xs text-muted-foreground">{t('dlgUnitPrice')}</Label>
            <StepNumberInput
              min={0}
              step={1}
              value={linePrice}
              onChange={(e) => setLinePrice(e.target.value)}
              placeholder="0.00"
              className="bg-background"
              data-help-tour={tourCreateMode ? 'expense.tour-template.line-price' : undefined}
            />
          </div>
          <div data-help-tour={tourCreateMode ? 'expense.tour-template.line-add' : undefined}>
            <LineItemCommitCheckButton
              canCommit={canAddLine}
              hintOpen={addHintOpen}
              hintText="Enter description and quantity to add"
              onCommit={handleAddLineClick}
              onDismissHint={() => setAddHintOpen(false)}
              ariaLabel={t('dlgAddLineItem')}
            />
          </div>
        </div>
      </div>

      <div
        className="min-h-0 flex-1 divide-y overflow-y-auto rounded-lg border border-border bg-background"
        data-help-tour={tourCreateMode ? 'expense.tour-template.lines-table' : undefined}
      >
        {activeLineCount === 0 ? (
          <p className="px-3 py-8 text-center text-sm text-muted-foreground">{t('dlgNoExpenses')}</p>
        ) : (
          <>
            {existingLines
              .filter((l) => !l.removed)
              .map((line) => {
                const p = parseFloat(line.unit_price);
                const unitSuffix = line.unit ? ` ${line.unit}` : '';
                const priceStr = !Number.isNaN(p) ? formatMoney(p) : null;
                return (
                  <div key={line.id} className="flex items-start justify-between gap-3 px-3 py-2.5">
                    <div className="min-w-0 flex-1 space-y-0.5">
                      <p className="truncate text-sm font-medium leading-tight text-foreground">{line.description}</p>
                      <p className="text-xs text-muted-foreground tabular-nums">
                        {t('dlgQuantityLine', { qty: line.quantity })}
                        {unitSuffix}
                        <span className="mx-1.5 text-muted-foreground/40" aria-hidden>
                          ·
                        </span>
                        {priceStr != null ? t('dlgPerUnit', { price: priceStr }) : t('dlgPriceNotSet')}
                      </p>
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 shrink-0"
                      onClick={() =>
                        setExistingLines((prev) =>
                          prev.map((l) => (l.id === line.id ? { ...l, removed: true } : l)),
                        )
                      }
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                );
              })}
            {pendingNewLines.map((line) => {
              const unitSuffix = line.unit ? ` ${line.unit}` : '';
              const priceStr = formatMoney(line.unit_price);
              return (
                <div
                  key={line.key}
                  className="flex items-start justify-between gap-3 bg-brand-primary/5 px-3 py-2.5"
                >
                  <div className="min-w-0 flex-1 space-y-0.5">
                    <p className="truncate text-sm font-medium leading-tight text-foreground">{line.description}</p>
                    <p className="text-xs text-muted-foreground tabular-nums">
                      {t('dlgQuantityLine', { qty: line.quantity })}
                      {unitSuffix}
                      <span className="mx-1.5 text-muted-foreground/40" aria-hidden>
                        ·
                      </span>
                      {t('dlgPerUnit', { price: priceStr })}
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 shrink-0"
                    onClick={() => setPendingNewLines((prev) => prev.filter((l) => l.key !== line.key))}
                  >
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </div>
              );
            })}
          </>
        )}
      </div>

      {activeLineCount > 0 ? (
        <div className="shrink-0 rounded-lg border border-border bg-muted/30 px-3 py-2 text-sm font-medium tabular-nums">
          Total: {formatMoney(linesTotal)}
        </div>
      ) : null}
    </div>
  );

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next && tourCreateMode && expenseTourActive) return;
        onOpenChange(next);
      }}
    >
      <DialogContent className="flex h-[66vh] max-h-[66vh] w-[min(56rem,94vw)] max-w-none flex-col gap-4 overflow-hidden p-6 sm:max-w-none">
        <DialogHeader className="shrink-0 space-y-0 text-left">
          <DialogTitle>{isEdit ? `Edit Template · ${template?.template_name}` : 'New Expense Template'}</DialogTitle>
        </DialogHeader>

        <form
          className="flex min-h-0 flex-1 flex-col gap-4 overflow-hidden"
          onSubmit={(e) => {
            e.preventDefault();
            void handleSubmit();
          }}
        >
          <div className="grid min-h-0 flex-1 grid-cols-1 gap-6 overflow-hidden md:grid-cols-2 md:gap-8 md:items-stretch">
            <div className="min-h-0 min-w-0 overflow-y-auto py-1 pl-2 pr-4 md:justify-start">
              {metadataFieldsBlock}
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
              disabled={tourCreateMode && expenseTourActive}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={submitting}
              className="bg-brand-primary hover:bg-brand-primary-hover"
              data-help-tour={tourCreateMode ? 'expense.tour-template.submit' : undefined}
            >
              {submitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {isEdit ? 'Save changes' : 'Create template'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default CreateEditExpenseTemplateDialog;
