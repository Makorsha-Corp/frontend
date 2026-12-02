import React, { useCallback, useEffect, useRef, useState } from 'react';
import { format, parseISO } from 'date-fns';
import { ChevronDown, ChevronUp, Plus } from 'lucide-react';
import { cn } from '@/lib/utils';
import { SCROLL_TARGET_HIGHLIGHT_CLASS } from '@/lib/scrollTargetHighlight';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import SheetMaintenanceEntryForm from './SheetMaintenanceEntryForm';
import type { Machine } from '@/types/machine';
import type { WorkOrderType } from '@/types/workOrderType';
import type { Item } from '@/types/item';
import type { WorkOrderTemplate } from '@/types/workOrderTemplate';
import type { Account } from '@/types/account';
import type { WorkspaceMember } from '@/types/workspace';
import type { WorkOrder } from '@/types/workOrder';
import type { WorkTourCreateConfig } from '@/features/helpGuides/workTourCreateSeed';
import { WORK_TOUR_FAKE_FACTORY_ID } from '@/features/helpGuides/workTourCreateSeed';
import { WORK_TOUR_PRESET } from '@/features/helpGuides/workTourPreset';
import { useHelpGuideTourActive } from '@/features/helpGuides/helpGuideSession';
import { HELP_GUIDE_TOUR_ID } from '@/features/helpGuides/helpGuideTourIds';

const CLOSE_ANIMATION_MS = 200;

export interface SheetLogEntryFooterProps {
  sheetDate: string;
  factoryId: number | null;
  factoryLabel?: string | null;
  sectionId: number | null;
  machines: Machine[];
  workOrderTypes: WorkOrderType[];
  partItems: Item[];
  templates: WorkOrderTemplate[];
  accounts: Account[];
  members: WorkspaceMember[];
  defaultMachineId?: number | null;
  slotCheckOrders?: WorkOrder[];
  disabled?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  onSuccess?: () => void;
  /** When footer opened but no factory — prompt header factory picker. */
  onRequestFactorySelect?: () => void;
  /** Pulse glow when opened via header “Add work” (matches factory picker highlight). */
  highlight?: boolean;
  onHighlightDismiss?: () => void;
  className?: string;
  tourCreateConfig?: WorkTourCreateConfig | null;
}

const SheetLogEntryFooter = React.forwardRef<HTMLDivElement, SheetLogEntryFooterProps>(
  (
    {
      sheetDate,
      factoryId,
      factoryLabel,
      sectionId,
      machines,
      workOrderTypes,
      partItems,
      templates,
      accounts,
      members,
      defaultMachineId,
      slotCheckOrders,
      disabled = false,
      open = false,
      onOpenChange,
      onRequestFactorySelect,
      onSuccess,
      highlight = false,
      onHighlightDismiss,
      className,
      tourCreateConfig = null,
    },
    ref,
  ) => {
    const workTourShell = useHelpGuideTourActive([HELP_GUIDE_TOUR_ID.workOrders]) && tourCreateConfig;
    const [isClosing, setIsClosing] = useState(false);
    const closeTimerRef = useRef<number | null>(null);
    const canAdd = factoryId != null || Boolean(workTourShell);
    const isDisabled = disabled || !canAdd;
    const dateLabel = format(parseISO(sheetDate), 'dd.MM.yyyy (EEE)');
    const tourScopeLabel =
      workTourShell && (factoryId == null || factoryId === WORK_TOUR_FAKE_FACTORY_ID);
    const scopeLabel = tourScopeLabel
      ? WORK_TOUR_PRESET.factoryLabel
      : factoryLabel ?? (canAdd ? 'Factory selected' : 'Select factory');
    const isExpanded = open || isClosing;

    const requestClose = useCallback(() => {
      if (isClosing) return;
      setIsClosing(true);
      closeTimerRef.current = window.setTimeout(() => {
        closeTimerRef.current = null;
        setIsClosing(false);
        onOpenChange?.(false);
      }, CLOSE_ANIMATION_MS);
    }, [isClosing, onOpenChange]);

    useEffect(
      () => () => {
        if (closeTimerRef.current != null) {
          window.clearTimeout(closeTimerRef.current);
        }
      },
      [],
    );

    const handleOpenChange = (next: boolean) => {
      if (next && !canAdd) {
        onRequestFactorySelect?.();
        return;
      }
      if (!next && open) {
        requestClose();
        return;
      }
      onOpenChange?.(next);
    };

    return (
      <Collapsible open={isExpanded} onOpenChange={handleOpenChange}>
        <div
          ref={ref}
          data-help-tour={workTourShell ? 'work-orders.tour-create.shell' : undefined}
          className={cn(
            'relative z-30 shrink-0 overflow-visible border-t-2 border-brand-primary/20 bg-muted/30',
            isClosing
              ? 'animate-out slide-out-to-bottom-4 fade-out-0 duration-200'
              : 'animate-in slide-in-from-bottom-4 fade-in-0 duration-300',
            highlight && SCROLL_TARGET_HIGHLIGHT_CLASS,
            className,
          )}
          onPointerDown={() => {
            if (highlight) onHighlightDismiss?.();
          }}
        >
          <CollapsibleTrigger asChild>
            <button
              type="button"
              className={cn(
                'flex w-full items-center justify-between gap-3 px-4 py-2.5 text-left transition-colors',
                'hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset',
                isExpanded && 'border-b border-border/60 bg-muted/40',
              )}
              onMouseEnter={() => {
                if (highlight) onHighlightDismiss?.();
              }}
            >
              <span className="flex min-w-0 items-center gap-2">
                <Plus className="h-4 w-4 shrink-0 text-brand-primary" />
                <span className="text-sm font-medium text-foreground">Add work</span>
                <span className="truncate text-xs text-muted-foreground">
                  {scopeLabel} · {dateLabel}
                </span>
              </span>
              <span className="flex shrink-0 items-center gap-1.5 text-xs text-muted-foreground">
                {isExpanded ? 'Collapse' : canAdd ? 'Expand to add' : 'Select factory'}
                {isExpanded ? (
                  <ChevronDown className="h-4 w-4" />
                ) : (
                  <ChevronUp className="h-4 w-4" />
                )}
              </span>
            </button>
          </CollapsibleTrigger>

          <CollapsibleContent className="overflow-visible">
            {!canAdd ? (
              <div className="border-t border-border/60 px-4 py-3 text-center text-sm text-muted-foreground">
                Select a factory to add work entries.
              </div>
            ) : (
              <div className="flex min-h-0 flex-col overflow-visible border-t border-border/60">
                <SheetMaintenanceEntryForm
                  layout="footer"
                  mode="create"
                  sheetDate={sheetDate}
                  factoryId={factoryId}
                  sectionId={sectionId}
                  machines={machines}
                  workOrderTypes={workOrderTypes}
                  partItems={partItems}
                  templates={templates}
                  accounts={accounts}
                  members={members}
                  defaultMachineId={defaultMachineId}
                  slotCheckOrders={slotCheckOrders}
                  showFooterHeader={false}
                  showWorkDate
                  disabled={isDisabled}
                  tourCreateConfig={tourCreateConfig}
                  onSuccess={() => {
                    onSuccess?.();
                    requestClose();
                  }}
                />
              </div>
            )}
          </CollapsibleContent>
        </div>
      </Collapsible>
    );
  },
);

SheetLogEntryFooter.displayName = 'SheetLogEntryFooter';

export default SheetLogEntryFooter;
