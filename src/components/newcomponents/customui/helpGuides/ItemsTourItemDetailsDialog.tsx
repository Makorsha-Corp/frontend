import React from 'react';
import { useTranslation } from 'react-i18next';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import type { Item } from '@/types/item';
import ItemTagBadge from '@/components/newcomponents/customui/ItemTagBadge';
import { ReferenceId } from '@/components/newcomponents/customui/ReferenceId';
import { cn } from '@/lib/utils';
import { Pencil, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { buildItemsTourSummary } from '@/features/helpGuides/itemsTourStory';
import type { ItemDetailsSectionId } from '@/components/newcomponents/customui/item-details/itemDetailsTypes';
import ItemsTourItemDetailsTabs from '@/components/newcomponents/customui/helpGuides/ItemsTourItemDetailsTabs';
import { formatDate } from '@/components/newcomponents/customui/item-details/itemDetailsFormatters';

interface ItemsTourItemDetailsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  item: Item;
  activeTab: ItemDetailsSectionId;
  onTabChange: (tab: ItemDetailsSectionId) => void;
}

const ItemsTourItemDetailsDialog: React.FC<ItemsTourItemDetailsDialogProps> = ({
  open,
  onOpenChange,
  item,
  activeTab,
  onTabChange,
}) => {
  const { t } = useTranslation(['items', 'common']);
  const summary = buildItemsTourSummary(item);
  const displayItem = summary.item;
  const description = displayItem.description?.trim();
  const tags = displayItem.tags;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className={cn(
          'flex h-[80vh] max-h-[80vh] w-[min(760px,94vw)] max-w-none flex-col gap-0 overflow-hidden',
          'border-border bg-card p-0 text-card-foreground shadow-lg sm:rounded-lg',
        )}
        data-help-tour="items.tour-detail"
      >
        <div className="h-1 shrink-0 bg-brand-primary/45" aria-hidden />
        <div className="absolute right-14 top-3 z-[90] flex items-center gap-1">
          <Button type="button" variant="ghost" size="icon" className="h-10 w-10" disabled aria-hidden tabIndex={-1}>
            <Pencil className="h-4 w-4" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="h-10 w-10 text-destructive"
            disabled
            aria-hidden
            tabIndex={-1}
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
        <div className="relative shrink-0 border-b border-border">
          <DialogHeader className="space-y-0 px-5 py-4 pr-[9.25rem] text-left">
            <DialogTitle className="flex min-w-0 items-baseline gap-1.5 text-lg font-semibold tracking-tight">
              <span className="truncate">{displayItem.name}</span>
              <span className="shrink-0 text-sm font-normal text-muted-foreground">· {displayItem.unit}</span>
            </DialogTitle>
            <DialogDescription asChild>
              <div className="mt-3.5 space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant={displayItem.is_active ? 'secondary' : 'outline'} className="text-xs">
                    {displayItem.is_active ? t('statusActive') : t('statusInactive')}
                  </Badge>
                  {displayItem.sku ? (
                    <ReferenceId>
                      {t('sku')} {displayItem.sku}
                    </ReferenceId>
                  ) : null}
                  {tags.map((tag) => (
                    <ItemTagBadge
                      key={tag.id}
                      tag={{
                        id: tag.id,
                        name: tag.name,
                        tag_code: tag.tag_code,
                        color: tag.color,
                        icon: tag.icon,
                        is_system_tag: tag.is_system_tag,
                      }}
                    />
                  ))}
                </div>
                {description ? <p className="text-sm leading-relaxed text-card-foreground">{description}</p> : null}
              </div>
            </DialogDescription>
          </DialogHeader>
        </div>
        <div className="flex min-h-0 flex-1 flex-col overflow-hidden px-5 pb-4 pt-3">
          <ItemsTourItemDetailsTabs
            summary={summary}
            unit={displayItem.unit}
            itemId={displayItem.id}
            activeTab={activeTab}
            onTabChange={onTabChange}
          />
        </div>
        <div className="shrink-0 border-t border-border px-5 py-2.5 text-xs text-muted-foreground">
          {t('itemFooterMeta', { id: displayItem.id })}
          {displayItem.updated_at
            ? t('itemFooterUpdated', { date: formatDate(displayItem.updated_at) })
            : t('itemFooterUpdated', { date: formatDate(displayItem.created_at) })}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ItemsTourItemDetailsDialog;