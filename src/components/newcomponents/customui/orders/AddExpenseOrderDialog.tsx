import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { todayLocalDateKey } from '@/lib/heatmapDateKey';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import DatePickerField from '@/components/newcomponents/customui/DatePickerField';
import { StepNumberInput } from '@/components/ui/step-number-input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  useCreateExpenseOrderMutation,
  useCreateExpenseOrderFromTemplateMutation,
} from '@/features/expenseOrders/expenseOrdersApi';
import {
  useGetOrderTemplatesQuery,
  useGetOrderTemplateItemsQuery,
} from '@/features/orderTemplates/orderTemplatesApi';
import { useGetAccountsQuery } from '@/features/accounts/accountsApi';
import { useGetFactoriesQuery } from '@/features/factories/factoriesApi';
import { useGetDepartmentsQuery } from '@/features/departments/departmentsApi';
import type { CreateExpenseOrder, CreateExpenseOrderItem } from '@/types/expenseOrder';
import { Loader2, Plus, Trash2 } from 'lucide-react';
import { appToast } from '@/lib/appToast';
import { API_LIMITS } from '@/constants/apiLimits';
import AccountSelectorDialog from '@/components/newcomponents/customui/AccountSelectorDialog';
import { AccountSelectSummaryButton } from '@/components/newcomponents/customui/AccountSelectSummaryButton';
import { ALLOCATION_TYPES, expenseCategoryLabel, type AllocationTypeValue } from '@/components/newcomponents/customui/orders/expenseOrderConstants';
import type { ExpenseOrder } from '@/types/expenseOrder';
import type { OrderTemplate, OrderTemplateItem } from '@/types/orderTemplate';
import { cn } from '@/lib/utils';
import { ProductionBatchPicker } from '@/components/newcomponents/customui/production/ProductionBatchPicker';
import { HELP_GUIDE_TOUR_ID } from '@/features/helpGuides/helpGuideTourIds';
import {
  HELP_GUIDE_EXPENSE_CREATE_DONE_EVENT,
  HELP_GUIDE_EXPENSE_ORDER_SUBMIT_EVENT,
  HELP_GUIDE_OPEN_SAMPLE_EVENT,
  HELP_GUIDE_TOUR_EXPENSE_CREATE_MODE_TEMPLATE_EVENT,
  HELP_GUIDE_TOUR_EXPENSE_CREATE_SELECT_TEMPLATE_EVENT,
  HELP_GUIDE_TOUR_EXPENSE_CREATE_TEMPLATE_READY_EVENT,
  useHelpGuideTourActive,
} from '@/features/helpGuides/helpGuideSession';
import { EXPENSE_TOUR_ORDER_DESCRIPTION } from '@/features/helpGuides/expenseTourCreateSeed';

const formatMoney = (n: number) =>
  n.toLocaleString('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 2, maximumFractionDigits: 2 });

export interface ExpenseTourCreateConfig {
  tourEoId: number;
  tourTemplateId: number;
  tourTemplateName: string;
  tourTemplateItems: OrderTemplateItem[];
  accountId: number | null;
  factoryId: number;
  orderDescription: string;
  factoryDisplayName: string;
}

interface AddExpenseOrderDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: (order: ExpenseOrder) => void;
  tourCreateConfig?: ExpenseTourCreateConfig | null;
}

const AddExpenseOrderDialog: React.FC<AddExpenseOrderDialogProps> = ({
  open,
  onOpenChange,
  onSuccess,
  tourCreateConfig = null,
}) => {
  const { t } = useTranslation('orders');
  const { t: tc } = useTranslation('common');
  const [accountId, setAccountId] = useState<string>('none');
  const [allocationType, setAllocationType] = useState<AllocationTypeValue>('factory');
  const [costCenterId, setCostCenterId] = useState<string>('none');
  const [expenseDate, setExpenseDate] = useState(() => todayLocalDateKey());
  const [dueDate, setDueDate] = useState('');
  const [description, setDescription] = useState('');
  const [productionBatchId, setProductionBatchId] = useState('');
  const [items, setItems] = useState<
    Array<{
      description: string;
      quantity: number;
      unit?: string;
      unit_price: number;
      notes?: string;
    }>
  >([]);
  const [lineDescription, setLineDescription] = useState('');
  const [lineQty, setLineQty] = useState('1');
  const [lineUnit, setLineUnit] = useState<string>('');
  const [linePrice, setLinePrice] = useState('');
  const [lineNotes, setLineNotes] = useState('');
  const [accountPickerOpen, setAccountPickerOpen] = useState(false);

  const [mode, setMode] = useState<'blank' | 'template'>('blank');
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>('none');

  const [createOrder, { isLoading }] = useCreateExpenseOrderMutation();
  const [createFromTemplate, { isLoading: isCreatingFromTemplate }] = useCreateExpenseOrderFromTemplateMutation();
  const tourCreateMode = Boolean(tourCreateConfig && open);
  const expenseTourActive = useHelpGuideTourActive([HELP_GUIDE_TOUR_ID.expenseOrders]);
  const tourCreateSeedAppliedRef = useRef(false);
  const { data: accounts = [] } = useGetAccountsQuery({ skip: 0, limit: API_LIMITS.STRICT_100 }, { skip: !open });
  const { data: templates = [] } = useGetOrderTemplatesQuery(
    { is_active: true, limit: API_LIMITS.FLEXIBLE_1000 },
    { skip: !open || mode !== 'template' || tourCreateMode }
  );
  const templateId = selectedTemplateId !== 'none' ? Number(selectedTemplateId) : null;
  const { data: templateItems = [] } = useGetOrderTemplateItemsQuery(templateId ?? 0, {
    skip: templateId == null || tourCreateMode,
  });
  const tourTemplateStub = useMemo((): OrderTemplate | null => {
    if (!tourCreateConfig) return null;
    return {
      id: tourCreateConfig.tourTemplateId,
      workspace_id: 0,
      template_name: tourCreateConfig.tourTemplateName,
      description: tourCreateConfig.orderDescription,
      account_id: tourCreateConfig.accountId,
      expense_category: 'factory',
      cost_center_id: tourCreateConfig.factoryId,
      is_recurring: false,
      recurrence_type: null,
      recurrence_interval: null,
      recurrence_day: null,
      start_date: null,
      end_date: null,
      next_generation_date: null,
      last_generated_date: null,
      is_active: true,
      generate_days_before: 0,
      auto_approve: false,
      requires_approval: true,
      default_approver_id: null,
      notes: null,
      created_by: null,
      created_at: '',
      updated_by: null,
      updated_at: null,
    };
  }, [tourCreateConfig]);
  const tourTemplateSelected =
    tourCreateMode &&
    tourCreateConfig != null &&
    selectedTemplateId === String(tourCreateConfig.tourTemplateId);
  const selectedTemplate =
    tourTemplateSelected && tourTemplateStub
      ? tourTemplateStub
      : templates.find((t) => t.id === templateId) ?? null;
  const resolvedTemplateItems: OrderTemplateItem[] =
    tourTemplateSelected && tourCreateConfig ? tourCreateConfig.tourTemplateItems : templateItems;
  const { data: factories = [] } = useGetFactoriesQuery(
    { skip: 0, limit: API_LIMITS.FLEXIBLE_1000 },
    { skip: !open }
  );
  const { data: departments = [] } = useGetDepartmentsQuery(
    { skip: 0, limit: API_LIMITS.FLEXIBLE_1000 },
    { skip: !open }
  );

  const costCenterOptions = React.useMemo(() => {
    if (allocationType === 'factory') return factories.map((f) => ({ id: f.id, label: f.name }));
    if (allocationType === 'department') return departments.map((d) => ({ id: d.id, label: d.name }));
    return [];
  }, [allocationType, factories, departments]);

  const templateCostCenterName = React.useMemo(() => {
    if (!selectedTemplate?.cost_center_id) return null;
    if (selectedTemplate.expense_category === 'factory') {
      return factories.find((f) => f.id === selectedTemplate.cost_center_id)?.name ?? null;
    }
    if (selectedTemplate.expense_category === 'department') {
      return departments.find((d) => d.id === selectedTemplate.cost_center_id)?.name ?? null;
    }
    return null;
  }, [selectedTemplate, factories, departments]);

  useEffect(() => {
    if (!open || !tourCreateConfig) return;
    if (tourCreateSeedAppliedRef.current) return;
    tourCreateSeedAppliedRef.current = true;
    setMode('blank');
    setSelectedTemplateId('none');
    setAccountId('none');
    setAllocationType('factory');
    setCostCenterId('none');
    setDescription('');
    setExpenseDate(todayLocalDateKey());
    setDueDate('');
    setItems([]);
    setLineDescription('');
    setLineQty('1');
    setLineUnit('');
    setLinePrice('');
    setLineNotes('');
  }, [open, tourCreateConfig]);

  useEffect(() => {
    if (!open) tourCreateSeedAppliedRef.current = false;
  }, [open]);

  useEffect(() => {
    if (!open || !tourCreateConfig || !expenseTourActive) return;

    const applyModeTemplate = () => setMode('template');

    const applyTemplateSelection = () => {
      setMode('template');
      setSelectedTemplateId(String(tourCreateConfig.tourTemplateId));
      setAccountId(tourCreateConfig.accountId != null ? String(tourCreateConfig.accountId) : 'none');
      setAllocationType('factory');
      setCostCenterId(String(tourCreateConfig.factoryId));
      setDescription(tourCreateConfig.orderDescription || EXPENSE_TOUR_ORDER_DESCRIPTION);
      window.dispatchEvent(new CustomEvent(HELP_GUIDE_TOUR_EXPENSE_CREATE_TEMPLATE_READY_EVENT));
    };

    window.addEventListener(HELP_GUIDE_TOUR_EXPENSE_CREATE_MODE_TEMPLATE_EVENT, applyModeTemplate);
    window.addEventListener(HELP_GUIDE_TOUR_EXPENSE_CREATE_SELECT_TEMPLATE_EVENT, applyTemplateSelection);
    return () => {
      window.removeEventListener(HELP_GUIDE_TOUR_EXPENSE_CREATE_MODE_TEMPLATE_EVENT, applyModeTemplate);
      window.removeEventListener(HELP_GUIDE_TOUR_EXPENSE_CREATE_SELECT_TEMPLATE_EVENT, applyTemplateSelection);
    };
  }, [open, tourCreateConfig, expenseTourActive]);

  useEffect(() => {
    const hide = tourCreateMode && accountPickerOpen;
    document.body.classList.toggle('help-guide-hide-driver-popover', hide);
    return () => document.body.classList.remove('help-guide-hide-driver-popover');
  }, [tourCreateMode, accountPickerOpen]);

  const reset = () => {
    setAccountId('none');
    setAllocationType('factory');
    setCostCenterId('none');
    setExpenseDate(todayLocalDateKey());
    setDueDate('');
    setDescription('');
    setProductionBatchId('');
    setItems([]);
    setLineDescription('');
    setLineQty('1');
    setLineUnit('');
    setLinePrice('');
    setLineNotes('');
    setMode('blank');
    setSelectedTemplateId('none');
  };

  const handleAddItem = () => {
    const q = parseFloat(lineQty);
    const p = parseFloat(linePrice);
    if (!lineDescription.trim()) {
      appToast.error('Enter a description for this expense');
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
    setItems((prev) => [
      ...prev,
      {
        description: lineDescription.trim(),
        quantity: q,
        unit: lineUnit.trim() || undefined,
        unit_price: p,
        notes: lineNotes.trim() || undefined,
      },
    ]);
    setLineDescription('');
    setLineQty('1');
    setLineUnit('');
    setLinePrice('');
    setLineNotes('');
  };

  const handleRemoveItem = (idx: number) => {
    setItems((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (tourCreateConfig && expenseTourActive) {
      reset();
      onOpenChange(false);
      onSuccess({ id: tourCreateConfig.tourEoId } as ExpenseOrder);
      window.dispatchEvent(new CustomEvent(HELP_GUIDE_OPEN_SAMPLE_EVENT));
      window.dispatchEvent(new CustomEvent(HELP_GUIDE_EXPENSE_CREATE_DONE_EVENT));
      return;
    }

    if (mode === 'template') {
      if (templateId == null) {
        appToast.error('Select a template');
        return;
      }
      try {
        const result = await createFromTemplate({
          templateId,
          data: {
            expense_date: expenseDate || undefined,
            due_date: dueDate || undefined,
            description: description || undefined,
          },
        }).unwrap();
        appToast.success('Expense order created from template');
        reset();
        onSuccess(result);
        onOpenChange(false);
      } catch (err: unknown) {
        const errObj = err as { data?: { detail?: string } };
        appToast.error(errObj?.data?.detail || 'Failed to create expense order from template');
      }
      return;
    }

    const aid = accountId && accountId !== 'none' ? parseInt(accountId, 10) : null;
    if (accountId && accountId !== 'none' && (isNaN(aid!) || !accountId)) {
      appToast.error('Select a valid account');
      return;
    }
    if (allocationType !== 'other' && costCenterId === 'none') {
      appToast.error(`Select a ${allocationType} for this expense order`);
      return;
    }
    if (!description.trim()) {
      appToast.error('Enter a description for this expense order');
      return;
    }
    if (items.length === 0) {
      appToast.error('Add at least one expense');
      return;
    }

    const orderData: CreateExpenseOrder = {
      account_id: aid,
      expense_category: allocationType,
      cost_center_id: allocationType === 'other' ? null : Number(costCenterId),
      expense_date: expenseDate || undefined,
      due_date: dueDate || undefined,
      description: description.trim(),
      production_batch_id: productionBatchId ? Number(productionBatchId) : undefined,
      items: items.map(
        (i): CreateExpenseOrderItem => ({
          description: i.description,
          quantity: i.quantity,
          unit: i.unit && i.unit !== 'none' ? i.unit : null,
          unit_price: i.unit_price,
          notes: i.notes,
        })
      ),
    };

    try {
      const result = await createOrder(orderData).unwrap();
      appToast.success('Expense order created');
      reset();
      onSuccess(result);
      onOpenChange(false);
    } catch (err: unknown) {
      const e = err as { data?: { detail?: string } };
      appToast.error(e?.data?.detail || 'Failed to create expense order');
    }
  };

  useEffect(() => {
    if (!tourCreateMode || !expenseTourActive || !open) return;
    const onTourSubmit = () => {
      const fakeEvent = { preventDefault: () => undefined } as React.FormEvent;
      void handleSubmit(fakeEvent);
    };
    window.addEventListener(HELP_GUIDE_EXPENSE_ORDER_SUBMIT_EVENT, onTourSubmit);
    return () => window.removeEventListener(HELP_GUIDE_EXPENSE_ORDER_SUBMIT_EVENT, onTourSubmit);
  });

  const totalAmount = items.reduce((sum, i) => sum + i.quantity * i.unit_price, 0);

  const expensesBlock = (
    <div className="flex min-h-0 min-w-0 flex-1 flex-col gap-3">
      <div className="flex shrink-0 items-center gap-2 min-w-0">
        <Label className="text-base">{t('dlgExpensesRequired')}</Label>
        <span className="text-xs text-muted-foreground tabular-nums">{items.length} added</span>
      </div>

      <div className="shrink-0 space-y-2 rounded-lg border border-border bg-muted/20 p-3">
        <div className="grid gap-1">
          <Label className="text-xs text-muted-foreground">{t('dlgDescription')}</Label>
          <Input
            value={lineDescription}
            onChange={(e) => setLineDescription(e.target.value)}
            placeholder={t('dlgWhatBilled')}
            className="bg-background"
            data-help-tour={tourCreateMode ? 'expense.tour-create.line-desc' : undefined}
          />
        </div>
        <div className="flex flex-wrap items-end gap-2">
          <div className="grid min-w-[4.5rem] flex-1 gap-1">
            <Label className="text-xs text-muted-foreground">{t('dlgQty')}</Label>
            <StepNumberInput
              min={1}
              step={1}
              value={lineQty}
              onChange={(e) => setLineQty(e.target.value)}
              className="bg-background"
              data-help-tour={tourCreateMode ? 'expense.tour-create.line-qty' : undefined}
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
              data-help-tour={tourCreateMode ? 'expense.tour-create.line-price' : undefined}
            />
          </div>
          <Button
            type="button"
            variant="outline"
            size="icon"
            className="shrink-0"
            onClick={handleAddItem}
            data-help-tour={tourCreateMode ? 'expense.tour-create.line-add' : undefined}
          >
            <Plus className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <div className="min-h-0 flex-1 divide-y overflow-y-auto rounded-lg border border-border bg-background">
        {items.length === 0 ? (
          <p className="px-3 py-8 text-center text-sm text-muted-foreground">{t('dlgNoExpenses')}</p>
        ) : (
          items.map((it, idx) => {
            const unitSuffix = it.unit && it.unit !== 'none' ? ` ${it.unit}` : '';
            const lineTotal = it.quantity * it.unit_price;
            const priceStr = formatMoney(it.unit_price);
            const totalStr = formatMoney(lineTotal);
            return (
              <div key={idx} className="flex items-center justify-between gap-3 px-3 py-2.5">
                <div className="min-w-0 flex-1 space-y-0.5">
                  <p className="truncate text-sm font-medium leading-tight text-foreground">{it.description}</p>
                  <p className="text-xs text-muted-foreground tabular-nums">
                    Quantity {it.quantity}
                    {unitSuffix}
                    <span className="mx-1.5 text-muted-foreground/40" aria-hidden>
                      ·
                    </span>
                    {priceStr} per unit
                    <span className="mx-1.5 text-muted-foreground/40" aria-hidden>
                      ·
                    </span>
                    {totalStr}
                  </p>
                </div>
                <Button type="button" variant="ghost" size="icon" className="shrink-0" onClick={() => handleRemoveItem(idx)}>
                  <Trash2 className="h-4 w-4 text-destructive" />
                </Button>
              </div>
            );
          })
        )}
      </div>

      {items.length > 0 && (
        <div className="shrink-0 rounded-lg border border-border bg-muted/30 px-3 py-2 text-sm font-medium tabular-nums">
          Total: {formatMoney(totalAmount)}
        </div>
      )}
    </div>
  );

  const orderFieldsBlock = (
    <div className={cn('grid min-w-0 gap-4', tourCreateMode && 'pointer-events-none opacity-80')}>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <Label>{t('dlgAccount')}</Label>
          <AccountSelectSummaryButton
            onClick={() => setAccountPickerOpen(true)}
            ariaLabel={
              accountId !== 'none'
                ? `Change account. Current account ID ${accountId}`
                : 'Select optional account'
            }
            selectedLine={
              accountId !== 'none'
                ? accounts.find((a) => a.id === parseInt(accountId, 10))?.name || null
                : null
            }
            staleNumericId={accountId !== 'none' ? accountId : null}
            compactLabel
          />
          <AccountSelectorDialog
            open={accountPickerOpen}
            onOpenChange={setAccountPickerOpen}
            title="Select account (optional)"
            description="Pick an account for this expense order, or clear to leave it unassigned."
            selectedAccountId={accountId !== 'none' ? parseInt(accountId, 10) : undefined}
            allowClear
            onSelect={(account) => {
              setAccountId(account ? String(account.id) : 'none');
            }}
          />
        </div>
        <div>
          <Label>{t('dlgAttributeTo')}</Label>
          <Select
            value={allocationType}
            onValueChange={(v) => {
              setAllocationType(v as AllocationTypeValue);
              setCostCenterId('none');
            }}
            required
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
          <Select value={costCenterId} onValueChange={setCostCenterId} required>
            <SelectTrigger className="mt-1">
              <SelectValue placeholder={t('dlgSelectEllipsis')} />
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

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <Label>{t('dlgExpenseDateRequired')}</Label>
          <DatePickerField
            value={expenseDate}
            onChange={setExpenseDate}
            triggerClassName="mt-1 h-10 w-full px-3 text-sm"
            aria-label="Expense date"
          />
        </div>
        <div>
          <Label>{t('dlgDueDate')}</Label>
          <DatePickerField
            value={dueDate}
            onChange={setDueDate}
            placeholder={t('dlgOptional')}
            recurrenceStartDate={expenseDate}
            triggerClassName="mt-1 h-10 w-full px-3 text-sm"
            aria-label="Due date"
          />
        </div>
      </div>

      <div>
        <Label>{t('dlgDescriptionRequired')}</Label>
        <Input
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder={t('dlgEgPcFix')}
          className="mt-1"
        />
      </div>
      <ProductionBatchPicker value={productionBatchId} onChange={setProductionBatchId} />
    </div>
  );

  const templateFieldsBlock = (
    <div className="grid min-w-0 gap-4">
      <div>
        <Label>{t('dlgTemplateRequired')}</Label>
        <Select
          value={selectedTemplateId}
          onValueChange={(value) => {
            setSelectedTemplateId(value);
            if (
              tourCreateMode &&
              tourCreateConfig &&
              value === String(tourCreateConfig.tourTemplateId)
            ) {
              setAccountId(tourCreateConfig.accountId != null ? String(tourCreateConfig.accountId) : 'none');
              setAllocationType('factory');
              setCostCenterId(String(tourCreateConfig.factoryId));
              setDescription(tourCreateConfig.orderDescription || EXPENSE_TOUR_ORDER_DESCRIPTION);
              window.dispatchEvent(new CustomEvent(HELP_GUIDE_TOUR_EXPENSE_CREATE_TEMPLATE_READY_EVENT));
            }
          }}
          required
        >
          <SelectTrigger
            className="mt-1"
            data-help-tour={tourCreateMode ? 'expense.tour-create.template-select' : undefined}
          >
            <SelectValue placeholder={t('dlgSelectTemplate')} />
          </SelectTrigger>
          <SelectContent>
            {tourCreateMode && tourCreateConfig ? (
              <SelectItem value={String(tourCreateConfig.tourTemplateId)}>
                {tourCreateConfig.tourTemplateName}
              </SelectItem>
            ) : templates.length === 0 ? (
              <div className="px-2 py-1.5 text-sm text-muted-foreground">{t('dlgNoActiveTemplates')}</div>
            ) : (
              templates.map((t) => (
                <SelectItem key={t.id} value={String(t.id)}>
                  {t.template_name}
                </SelectItem>
              ))
            )}
          </SelectContent>
        </Select>
      </div>

      {selectedTemplate && (
        <div className="grid grid-cols-1 gap-2 rounded-lg border border-border bg-muted/20 p-3 text-sm sm:grid-cols-2">
          <div>
            <span className="text-xs text-muted-foreground">{t('dlgAccount')}</span>
            <p className="font-medium text-foreground">
              {selectedTemplate.account_id
                ? accounts.find((a) => a.id === selectedTemplate.account_id)?.name ?? `#${selectedTemplate.account_id}`
                : 'Unassigned'}
            </p>
          </div>
          <div>
            <span className="text-xs text-muted-foreground">{t('dlgAttributedTo')}</span>
            <p className="font-medium text-foreground">
              {selectedTemplate.expense_category ? expenseCategoryLabel(selectedTemplate.expense_category) : 'Other'}
              {templateCostCenterName ? ` · ${templateCostCenterName}` : ''}
            </p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <Label>{t('dlgExpenseDate')}</Label>
          <DatePickerField
            value={expenseDate}
            onChange={setExpenseDate}
            triggerClassName="mt-1 h-10 w-full px-3 text-sm"
            aria-label="Expense date"
          />
        </div>
        <div>
          <Label>{t('dlgDueDate')}</Label>
          <DatePickerField
            value={dueDate}
            onChange={setDueDate}
            placeholder={t('dlgOptional')}
            recurrenceStartDate={expenseDate}
            triggerClassName="mt-1 h-10 w-full px-3 text-sm"
            aria-label="Due date"
          />
        </div>
      </div>

      <div>
        <Label>{t('dlgDescription')}</Label>
        <Input
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder={selectedTemplate?.description || 'Optional — overrides the template description'}
          className="mt-1"
        />
      </div>
    </div>
  );

  const templateItemsBlock = (
    <div
      className={cn(
        'flex min-h-0 min-w-0 flex-1 flex-col gap-3',
        tourCreateMode && 'pointer-events-none',
      )}
      data-help-tour={tourCreateMode ? 'expense.tour-create.template-lines' : undefined}
    >
      <div className="flex shrink-0 items-center gap-2 min-w-0">
        <Label className="text-base">{t('dlgExpenses')}</Label>
        <span className="text-xs text-muted-foreground tabular-nums">
          {resolvedTemplateItems.length} from template
        </span>
      </div>
      <p className="shrink-0 text-xs text-muted-foreground">
        Copied from the template as-is. Adjust line items after the order is created.
      </p>
      <div className="min-h-0 flex-1 divide-y overflow-y-auto rounded-lg border border-border bg-background">
        {selectedTemplate == null ? (
          <p className="px-3 py-8 text-center text-sm text-muted-foreground">{t('dlgSelectTemplatePreview')}</p>
        ) : resolvedTemplateItems.length === 0 ? (
          <p className="px-3 py-8 text-center text-sm text-muted-foreground">{t('dlgTemplateNoLines')}</p>
        ) : (
          resolvedTemplateItems.map((it) => {
            const price = it.unit_price ?? 0;
            const lineTotal = it.quantity * price;
            return (
              <div key={it.id} className="flex items-center justify-between gap-3 px-3 py-2.5">
                <div className="min-w-0 flex-1 space-y-0.5">
                  <p className="truncate text-sm font-medium leading-tight text-foreground">{it.description}</p>
                  <p className="text-xs text-muted-foreground tabular-nums">
                    Quantity {it.quantity}
                    {it.unit ? ` ${it.unit}` : ''}
                    <span className="mx-1.5 text-muted-foreground/40" aria-hidden>
                      ·
                    </span>
                    {formatMoney(price)} per unit
                    <span className="mx-1.5 text-muted-foreground/40" aria-hidden>
                      ·
                    </span>
                    {formatMoney(lineTotal)}
                  </p>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );

  const submitting = mode === 'template' ? isCreatingFromTemplate : isLoading;

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next && tourCreateMode && expenseTourActive) return;
        onOpenChange(next);
      }}
    >
      <DialogContent
        className="flex h-[66vh] max-h-[66vh] w-[min(56rem,94vw)] max-w-none flex-col gap-4 overflow-hidden p-6 sm:max-w-none"
        data-help-tour={tourCreateMode ? 'expense.tour-create.shell' : undefined}
      >
        <DialogHeader className="shrink-0 space-y-3 text-left">
          <DialogTitle>{t('dlgAddExpense')}</DialogTitle>
          <div className="inline-flex w-fit rounded-lg border border-border bg-muted/30 p-0.5">
            <button
              type="button"
              disabled={tourCreateMode}
              onClick={() => setMode('blank')}
              className={cn(
                'rounded-md px-3 py-1 text-sm font-medium transition-colors',
                mode === 'blank' ? 'bg-background shadow-sm text-foreground' : 'text-muted-foreground hover:text-foreground',
                tourCreateMode && 'cursor-default opacity-60',
              )}
            >
              Against an account
            </button>
            <button
              type="button"
              onClick={() => setMode('template')}
              data-help-tour={tourCreateMode ? 'expense.tour-create.mode-template' : undefined}
              className={cn(
                'rounded-md px-3 py-1 text-sm font-medium transition-colors',
                mode === 'template' ? 'bg-background shadow-sm text-foreground' : 'text-muted-foreground hover:text-foreground',
              )}
            >
              From template
            </button>
          </div>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col gap-4 overflow-hidden">
          <div className="grid min-h-0 flex-1 grid-cols-1 gap-6 overflow-hidden md:grid-cols-2 md:gap-8 md:items-stretch">
            <div className="min-h-0 min-w-0 overflow-y-auto pl-2 pr-4 md:flex md:flex-col md:justify-center">
              {mode === 'template' ? templateFieldsBlock : orderFieldsBlock}
            </div>
            <div className="flex min-h-0 min-w-0 flex-col border-t border-border pt-6 md:border-t-0 md:border-l md:border-border md:pt-0 md:pl-8">
              {mode === 'template' ? templateItemsBlock : expensesBlock}
            </div>
          </div>

          <div className="flex shrink-0 justify-end gap-2 border-t border-border pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={tourCreateMode && expenseTourActive}
            >
              {tc('cancel')}
            </Button>
            <Button
              type="submit"
              disabled={submitting}
              className="bg-brand-primary hover:bg-brand-primary-hover"
              data-help-tour={tourCreateMode ? 'expense.tour-create.submit' : undefined}
            >
              {submitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {t('dlgCreate')}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default AddExpenseOrderDialog;
