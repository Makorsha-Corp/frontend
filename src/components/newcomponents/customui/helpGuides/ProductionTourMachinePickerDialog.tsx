import React from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { machineStatusDotClass } from '@/lib/machineVisualStatus';
import { cn } from '@/lib/utils';
import { Check } from 'lucide-react';

export interface ProductionTourMachinePickerDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
}

const ProductionTourMachinePickerDialog: React.FC<ProductionTourMachinePickerDialogProps> = ({
  open,
  onOpenChange,
  onConfirm,
}) => {
  const { t } = useTranslation('production');
  const { t: tc } = useTranslation('common');

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="flex max-h-[90vh] w-[min(28rem,94vw)] max-w-none flex-col overflow-hidden sm:max-w-none"
        data-help-tour="production.tour-line-machine-picker"
        onPointerDownOutside={(e) => e.preventDefault()}
      >
        <DialogHeader>
          <DialogTitle>{t('helpGuideProduction.lineMachinePickerTitle')}</DialogTitle>
          <DialogDescription>{t('helpGuideProduction.lineMachinePickerDesc')}</DialogDescription>
        </DialogHeader>
        <div className="min-h-0 flex-1 overflow-y-auto py-2">
          <ul className="divide-y divide-border rounded-md border border-border">
            <li>
              <button
                type="button"
                className={cn(
                  'flex w-full items-center gap-2 px-3 py-2.5 text-left text-sm transition-colors',
                  'bg-brand-primary/10 hover:bg-brand-primary/15',
                )}
                data-help-tour="production.tour-line-machine-pick-row"
              >
                <span
                  className={cn('h-1.5 w-1.5 shrink-0 rounded-full', machineStatusDotClass.running)}
                  aria-hidden
                />
                <span className="min-w-0 flex-1 truncate font-medium">
                  {t('helpGuideProduction.sampleMachineName2')}
                </span>
                <Check className="h-4 w-4 shrink-0 text-brand-primary" aria-hidden />
              </button>
            </li>
          </ul>
        </div>
        <DialogFooter className="shrink-0">
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            {tc('cancel')}
          </Button>
          <Button
            type="button"
            id="prod-tour-line-machine-pick"
            className="bg-brand-primary hover:bg-brand-primary-hover"
            onClick={onConfirm}
          >
            {t('helpGuideProduction.lineMachinePickerConfirm')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default ProductionTourMachinePickerDialog;