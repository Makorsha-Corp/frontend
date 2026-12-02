import React, { useEffect, useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  useGetOrderTemplatesQuery,
  useGetOrderTemplateItemsQuery,
  useDeleteOrderTemplateMutation,
  useUpdateOrderTemplateMutation,
} from '@/features/orderTemplates/orderTemplatesApi';
import { useGetFactoriesQuery } from '@/features/factories/factoriesApi';
import { useGetDepartmentsQuery } from '@/features/departments/departmentsApi';
import type { OrderTemplate } from '@/types/orderTemplate';
import { expenseCategoryLabel } from '@/components/newcomponents/customui/orders/expenseOrderConstants';
import { API_LIMITS } from '@/constants/apiLimits';
import { ChevronRight, LayoutTemplate, Loader2, Pencil, Plus, Repeat, RotateCcw } from 'lucide-react';
import { cn } from '@/lib/utils';
import { appToast } from '@/lib/appToast';
import CreateEditExpenseTemplateDialog, {
  type ExpenseTourTemplateCreateConfig,
} from './CreateEditExpenseTemplateDialog';
import {
  HELP_GUIDE_CLOSE_MANAGE_EXPENSE_TEMPLATES_EVENT,
  HELP_GUIDE_CLOSE_CREATE_EXPENSE_TEMPLATE_EDITOR_EVENT,
  HELP_GUIDE_EXPENSE_TEMPLATE_CREATE_DONE_EVENT,
  HELP_GUIDE_OPEN_CREATE_EXPENSE_TEMPLATE_EVENT,
} from '@/features/helpGuides/helpGuideSession';

export type ManageExpenseTourTemplatePreview = Pick<
  OrderTemplate,
  'id' | 'template_name' | 'description' | 'account_id' | 'expense_category' | 'cost_center_id' | 'is_recurring' | 'is_active'
>;

export interface ManageExpenseTemplatesDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  tourManageMode?: boolean;
  tourTemplatePreview?: ManageExpenseTourTemplatePreview | null;
  tourCreateConfig?: ExpenseTourTemplateCreateConfig | null;
}

const formatMoney = (n: number) =>
  n.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });

type TemplateLinePreview = {
  key: string;
  description: string;
  quantity: number;
  unit: string;
  unit_price: number;
};

interface ExpenseTemplateListRowProps {
  template: OrderTemplate;
  costCenterLabel: string | null;
  expanded: boolean;
  onToggle: () => void;
  busy: boolean;
  tourManageMode: boolean;
  tourLineFallback?: ExpenseTourTemplateCreateConfig['lines'];
  onEdit: () => void;
  onDeactivate: () => void;
  onReactivate: () => void;
  rowTourAttr?: string;
  rowLinesTourAttr?: string;
}

const ExpenseTemplateListRow: React.FC<ExpenseTemplateListRowProps> = ({
  template,
  costCenterLabel,
  expanded,
  onToggle,
  busy,
  tourManageMode,
  tourLineFallback,
  onEdit,
  onDeactivate,
  onReactivate,
  rowTourAttr,
  rowLinesTourAttr,
}) => {
  const { data: items = [], isLoading: itemsLoading } = useGetOrderTemplateItemsQuery(template.id, {
    skip: !expanded,
  });

  const lines: TemplateLinePreview[] =
    tourManageMode && tourLineFallback && tourLineFallback.length > 0
      ? tourLineFallback.map((line, idx) => ({
          key: `tour-${idx}`,
          description: line.description,
          quantity: line.quantity,
          unit: line.unit,
          unit_price: line.unit_price,
        }))
      : items.map((line) => ({
          key: String(line.id),
          description: line.description ?? '—',
          quantity: line.quantity,
          unit: line.unit ?? '',
          unit_price: line.unit_price ?? 0,
        }));

  const linesTotal = lines.reduce((sum, line) => sum + line.quantity * line.unit_price, 0);

  const subtitleParts = [
    template.expense_category ? expenseCategoryLabel(template.expense_category) : 'Other',
    costCenterLabel,
    template.description,
  ].filter(Boolean);

  return (
    <div
      data-help-tour={rowTourAttr}
      className={cn(
        'overflow-hidden rounded-lg border border-border bg-card transition-colors',
        expanded && 'ring-1 ring-border',
      )}
    >
      <button
        type="button"
        className="flex w-full items-start gap-3 px-4 py-3 text-left hover:bg-muted/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        onClick={onToggle}
        aria-expanded={expanded}
      >
        <ChevronRight
          className={cn(
            'mt-0.5 h-4 w-4 shrink-0 text-muted-foreground transition-transform',
            expanded && 'rotate-90',
          )}
          aria-hidden
        />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <p className="truncate text-sm font-medium text-card-foreground">{template.template_name}</p>
            {!template.is_active && (
              <Badge variant="outline" className="shrink-0 text-muted-foreground">
                Inactive
              </Badge>
            )}
            {template.is_recurring && (
              <Badge variant="outline" className="shrink-0 gap-1 text-sky-600 border-sky-600/30">
                <Repeat className="h-3 w-3" />
                Recurring
              </Badge>
            )}
          </div>
          <p className="mt-0.5 text-xs text-muted-foreground">{subtitleParts.join(' · ')}</p>
        </div>
      </button>

      {expanded ? (
        <div className="border-t border-border bg-muted/10 px-4 py-3">
          {itemsLoading && lines.length === 0 ? (
            <div className="flex items-center gap-2 py-4 text-sm text-muted-foreground">
              <Loader2 className="h-4 w-4 animate-spin text-brand-primary" />
              Loading expenses…
            </div>
          ) : lines.length === 0 ? (
            <p className="py-4 text-center text-sm text-muted-foreground">No expense lines on this template yet.</p>
          ) : (
            <div
              className="divide-y divide-border rounded-md border border-border bg-background"
              data-help-tour={rowLinesTourAttr}
            >
              {lines.map((line) => {
                const unitSuffix = line.unit ? ` ${line.unit}` : '';
                const lineTotal = line.quantity * line.unit_price;
                return (
                  <div key={line.key} className="px-3 py-2.5">
                    <p className="truncate text-sm font-medium text-foreground">{line.description}</p>
                    <p className="text-xs tabular-nums text-muted-foreground">
                      Qty {line.quantity}
                      {unitSuffix}
                      <span className="mx-1.5 text-muted-foreground/40" aria-hidden>
                        ·
                      </span>
                      ${formatMoney(line.unit_price)} per unit
                      <span className="mx-1.5 text-muted-foreground/40" aria-hidden>
                        ·
                      </span>
                      ${formatMoney(lineTotal)}
                    </p>
                  </div>
                );
              })}
            </div>
          )}

          {lines.length > 0 ? (
            <p className="mt-2 text-right text-xs font-medium tabular-nums text-muted-foreground">
              Template total: ${formatMoney(linesTotal)}
            </p>
          ) : null}

          {!tourManageMode ? (
            <div className="mt-3 flex flex-wrap justify-end gap-2 border-t border-border/60 pt-3">
              <Button type="button" variant="outline" size="sm" onClick={onEdit}>
                <Pencil className="mr-1.5 h-3.5 w-3.5" />
                Edit template
              </Button>
              {template.is_active ? (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="text-destructive hover:text-destructive"
                  disabled={busy}
                  onClick={onDeactivate}
                >
                  {busy ? <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" /> : null}
                  Deactivate
                </Button>
              ) : (
                <Button type="button" variant="outline" size="sm" disabled={busy} onClick={onReactivate}>
                  {busy ? <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" /> : (
                    <RotateCcw className="mr-1.5 h-3.5 w-3.5" />
                  )}
                  Reactivate
                </Button>
              )}
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
};

const ManageExpenseTemplatesDialog: React.FC<ManageExpenseTemplatesDialogProps> = ({
  open,
  onOpenChange,
  tourManageMode = false,
  tourTemplatePreview = null,
  tourCreateConfig = null,
}) => {
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState<OrderTemplate | null>(null);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [tourRowVisible, setTourRowVisible] = useState(false);
  const [expandedTemplateId, setExpandedTemplateId] = useState<number | null>(null);

  useEffect(() => {
    if (!tourManageMode) {
      setTourRowVisible(false);
      setEditorOpen(false);
      setEditingTemplate(null);
      setExpandedTemplateId(null);
    }
  }, [tourManageMode]);

  useEffect(() => {
    if (open) return;
    setEditorOpen(false);
    setEditingTemplate(null);
    setTourRowVisible(false);
    setExpandedTemplateId(null);
  }, [open]);

  useEffect(() => {
    const onCloseEditor = () => {
      setEditorOpen(false);
      setEditingTemplate(null);
    };
    window.addEventListener(HELP_GUIDE_CLOSE_CREATE_EXPENSE_TEMPLATE_EDITOR_EVENT, onCloseEditor);
    return () =>
      window.removeEventListener(HELP_GUIDE_CLOSE_CREATE_EXPENSE_TEMPLATE_EDITOR_EVENT, onCloseEditor);
  }, []);

  useEffect(() => {
    const onOpenEditor = () => {
      setEditingTemplate(null);
      setEditorOpen(true);
    };
    const onTemplateCreated = () => {
      setEditorOpen(false);
      setTourRowVisible(true);
      if (tourTemplatePreview?.id != null) {
        setExpandedTemplateId(tourTemplatePreview.id);
      }
      window.dispatchEvent(new CustomEvent(HELP_GUIDE_CLOSE_MANAGE_EXPENSE_TEMPLATES_EVENT));
    };
    window.addEventListener(HELP_GUIDE_OPEN_CREATE_EXPENSE_TEMPLATE_EVENT, onOpenEditor);
    window.addEventListener(HELP_GUIDE_EXPENSE_TEMPLATE_CREATE_DONE_EVENT, onTemplateCreated);
    return () => {
      window.removeEventListener(HELP_GUIDE_OPEN_CREATE_EXPENSE_TEMPLATE_EVENT, onOpenEditor);
      window.removeEventListener(HELP_GUIDE_EXPENSE_TEMPLATE_CREATE_DONE_EVENT, onTemplateCreated);
    };
  }, [tourTemplatePreview?.id]);

  const { data: activeTemplates = [], isLoading: loadingActive } = useGetOrderTemplatesQuery(
    { is_active: true, limit: API_LIMITS.FLEXIBLE_1000 },
    { skip: !open || tourManageMode }
  );
  const { data: inactiveTemplates = [], isLoading: loadingInactive } = useGetOrderTemplatesQuery(
    { is_active: false, limit: API_LIMITS.FLEXIBLE_1000 },
    { skip: !open || tourManageMode }
  );
  const { data: factories = [] } = useGetFactoriesQuery({ skip: 0, limit: API_LIMITS.FLEXIBLE_1000 }, { skip: !open });
  const { data: departments = [] } = useGetDepartmentsQuery({ skip: 0, limit: API_LIMITS.FLEXIBLE_1000 }, { skip: !open });

  const [deactivateTemplate] = useDeleteOrderTemplateMutation();
  const [updateTemplate] = useUpdateOrderTemplateMutation();

  const templates = tourManageMode
    ? tourRowVisible && tourTemplatePreview
      ? [tourTemplatePreview as OrderTemplate]
      : []
    : [...activeTemplates, ...inactiveTemplates];
  const isLoading = tourManageMode ? false : loadingActive || loadingInactive;

  const costCenterName = (t: OrderTemplate) => {
    if (t.cost_center_id == null) return null;
    if (t.expense_category === 'factory') return factories.find((f) => f.id === t.cost_center_id)?.name ?? null;
    if (t.expense_category === 'department') return departments.find((d) => d.id === t.cost_center_id)?.name ?? null;
    return null;
  };

  const openCreate = () => {
    setEditingTemplate(null);
    setEditorOpen(true);
  };

  const openEdit = (t: OrderTemplate) => {
    setEditingTemplate(t);
    setEditorOpen(true);
  };

  const handleDeactivate = async (t: OrderTemplate) => {
    setBusyId(t.id);
    try {
      await deactivateTemplate(t.id).unwrap();
      appToast.success(`${t.template_name} deactivated`);
    } catch (err: unknown) {
      const e = err as { data?: { detail?: string } };
      appToast.error(e?.data?.detail || 'Failed to deactivate template');
    } finally {
      setBusyId(null);
    }
  };

  const handleReactivate = async (t: OrderTemplate) => {
    setBusyId(t.id);
    try {
      await updateTemplate({ id: t.id, data: { is_active: true } }).unwrap();
      appToast.success(`${t.template_name} reactivated`);
    } catch (err: unknown) {
      const e = err as { data?: { detail?: string } };
      appToast.error(e?.data?.detail || 'Failed to reactivate template');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent
          className="flex h-[70vh] max-h-[70vh] w-[min(48rem,94vw)] max-w-none flex-col gap-0 overflow-hidden p-0 sm:max-w-none"
          data-help-tour={tourManageMode ? 'expense.tour-manage-templates' : undefined}
        >
          <DialogHeader className="shrink-0 space-y-1 border-b border-border py-4 pl-6 pr-14">
            <div className="flex items-center justify-between gap-3">
              <div>
                <DialogTitle className="flex items-center gap-2 text-base">
                  <LayoutTemplate className="h-4 w-4 text-muted-foreground" />
                  Manage Expense Templates
                </DialogTitle>
                <DialogDescription>Create reusable templates for expense orders you make often.</DialogDescription>
              </div>
              {!tourManageMode || !tourRowVisible ? (
                <Button
                  type="button"
                  size="sm"
                  className="bg-brand-primary hover:bg-brand-primary-hover"
                  onClick={openCreate}
                  data-help-tour={tourManageMode && !tourRowVisible ? 'expense.tour-new-template' : undefined}
                >
                  <Plus className="mr-1 h-4 w-4" />
                  New Template
                </Button>
              ) : null}
            </div>
          </DialogHeader>

          <div className="flex-1 min-h-0 overflow-y-auto px-6 py-4">
            {isLoading ? (
              <div className="flex flex-col items-center justify-center py-16">
                <Loader2 className="h-8 w-8 animate-spin text-brand-primary" />
              </div>
            ) : templates.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 text-center">
                <LayoutTemplate className="mb-3 h-10 w-10 text-muted-foreground" />
                <p className="text-sm text-muted-foreground">No templates yet</p>
                <Button
                  type="button"
                  className="mt-4 bg-brand-primary hover:bg-brand-primary-hover"
                  onClick={openCreate}
                  data-help-tour={tourManageMode && !tourRowVisible ? 'expense.tour-new-template' : undefined}
                >
                  <Plus className="mr-2 h-4 w-4" />
                  New Template
                </Button>
              </div>
            ) : (
              <div className="space-y-2">
                {templates.map((t) => {
                  const ccName = costCenterName(t);
                  const busy = busyId === t.id;
                  const expanded = expandedTemplateId === t.id;
                  const useTourLines =
                    tourManageMode && tourCreateConfig != null && tourTemplatePreview?.id === t.id;
                  return (
                    <ExpenseTemplateListRow
                      key={t.id}
                      template={t}
                      costCenterLabel={ccName}
                      expanded={expanded}
                      onToggle={() => setExpandedTemplateId(expanded ? null : t.id)}
                      busy={busy}
                      tourManageMode={tourManageMode}
                      tourLineFallback={useTourLines ? tourCreateConfig?.lines : undefined}
                      onEdit={() => openEdit(t)}
                      onDeactivate={() => void handleDeactivate(t)}
                      onReactivate={() => void handleReactivate(t)}
                      rowTourAttr={tourManageMode ? 'expense.tour-template-row' : undefined}
                      rowLinesTourAttr={
                        tourManageMode ? 'expense.tour-template-row-lines' : undefined
                      }
                    />
                  );
                })}
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>

      <CreateEditExpenseTemplateDialog
        open={editorOpen}
        onOpenChange={setEditorOpen}
        template={editingTemplate}
        tourCreateConfig={tourManageMode && !editingTemplate ? tourCreateConfig : null}
      />
    </>
  );
};

export default ManageExpenseTemplatesDialog;
