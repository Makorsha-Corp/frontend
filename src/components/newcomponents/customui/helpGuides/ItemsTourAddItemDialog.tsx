import React from 'react';
import { useTranslation } from 'react-i18next';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { itemsTourCreatedItem } from '@/features/helpGuides/itemsTourSnapshotModel';
import { cn } from '@/lib/utils';

interface ItemsTourAddItemDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
}

const sampleItem = itemsTourCreatedItem();

const ItemsTourAddItemDialog: React.FC<ItemsTourAddItemDialogProps> = ({
  open,
  onOpenChange,
  onConfirm,
}) => {
  const { t } = useTranslation(['items', 'common']);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className={cn(
          'flex max-h-[min(80vh,640px)] w-[min(520px,94vw)] max-w-none flex-col gap-0 overflow-hidden',
          'border-border bg-card p-0 text-card-foreground shadow-lg sm:rounded-lg',
        )}
        data-help-tour="items.tour-add-dialog"
      >
        <div className="h-1 shrink-0 bg-brand-primary/45" aria-hidden />
        <DialogHeader className="space-y-1.5 px-5 py-4 text-left">
          <DialogTitle>{t('dialogAddTitle')}</DialogTitle>
          <DialogDescription>{t('dialogAddDescription')}</DialogDescription>
        </DialogHeader>
        <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-5 pb-2">
          <div className="space-y-2" data-help-tour="items.tour-add-name">
            <Label htmlFor="items-tour-name">{t('fieldItemName')}</Label>
            <Input id="items-tour-name" value={sampleItem.name} readOnly className="bg-muted/40" />
          </div>
          <div className="space-y-2" data-help-tour="items.tour-add-unit">
            <Label htmlFor="items-tour-unit">{t('unit')}</Label>
            <Input id="items-tour-unit" value={sampleItem.unit} readOnly className="bg-muted/40" />
          </div>
          <div className="space-y-2" data-help-tour="items.tour-add-tags">
            <Label>{t('tagsOptionalLabel', { defaultValue: t('tags') })}</Label>
            <div className="flex flex-wrap gap-1.5">
              {sampleItem.tags?.map((tag) => (
                <Badge key={tag.id} variant="secondary" className="text-xs">
                  {tag.name}
                </Badge>
              ))}
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="items-tour-desc">{t('columnDescription')}</Label>
            <Textarea
              id="items-tour-desc"
              value={sampleItem.description ?? ''}
              readOnly
              className="min-h-[72px] resize-none bg-muted/40"
            />
          </div>
        </div>
        <DialogFooter className="shrink-0 border-t border-border px-5 py-4">
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            {t('common:cancel', { defaultValue: 'Cancel' })}
          </Button>
          <Button
            type="button"
            id="items-tour-add-confirm"
            data-help-tour="items.tour-add-confirm"
            onClick={onConfirm}
          >
            {t('createItem')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default ItemsTourAddItemDialog;