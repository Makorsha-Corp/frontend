import React, { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { X } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import BatchRunSelectedStepPanel from '@/components/newcomponents/customui/production/panels/BatchRunSelectedStepPanel';
import BatchRunVerticalStepper from '@/components/newcomponents/customui/production/panels/BatchRunVerticalStepper';
import type { ProductionTourActivityLine, ProductionTourStatus } from '@/features/helpGuides/productionTourSnapshotModel';
import { PRODUCTION_TOUR_BATCH_NUMBER } from '@/features/helpGuides/productionTourSnapshotModel';
import {
  buildTourStageLogs,
  PRODUCTION_TOUR_LINE_ID_1,
  PRODUCTION_TOUR_LINE_ID_2,
  PRODUCTION_TOUR_STAGE_LOG_ID_2,
  tourBatchStatusBadgeClass,
  tourStatusToBatchStatus,
} from '@/features/helpGuides/productionTourUiHelpers';
import { productionStatusLabel } from '@/components/newcomponents/customui/production/productionStatusLabel';
import type { ProductionLine } from '@/types/production';
import { cn } from '@/lib/utils';

export interface ProductionTourBatchDetailProps {
  status: ProductionTourStatus;
  activity: ProductionTourActivityLine[];
  onClose: () => void;
  onStart: () => void;
  onFinish: () => void;
}

const ProductionTourBatchDetail: React.FC<ProductionTourBatchDetailProps> = ({
  status,
  activity,
  onClose,
  onStart,
  onFinish,
}) => {
  const { t } = useTranslation('production');
  const [selectedLogId, setSelectedLogId] = useState<number | null>(PRODUCTION_TOUR_STAGE_LOG_ID_2);
  const batchStatus = tourStatusToBatchStatus(status);
  const line1Name = t('helpGuideProduction.sampleLineName');
  const line2Name = t('helpGuideProduction.sampleLineName2');

  const stageLogs = useMemo(
    () => buildTourStageLogs(status, line1Name, line2Name),
    [status, line1Name, line2Name],
  );

  const lines = useMemo<ProductionLine[]>(
    () => [
      {
        id: PRODUCTION_TOUR_LINE_ID_1,
        workspace_id: -1,
        factory_id: 1,
        machine_id: null,
        name: line1Name,
        description: null,
        is_active: true,
        created_by: null,
        updated_by: null,
      },
      {
        id: PRODUCTION_TOUR_LINE_ID_2,
        workspace_id: -1,
        factory_id: 1,
        machine_id: null,
        name: line2Name,
        description: null,
        is_active: true,
        created_by: null,
        updated_by: null,
      },
    ],
    [line1Name, line2Name],
  );

  const selectedLog = stageLogs.find((log) => log.id === selectedLogId) ?? null;
  const lastLogId = PRODUCTION_TOUR_STAGE_LOG_ID_2;
  const canStartSelectedStep =
    selectedLog != null &&
    selectedLog.id === lastLogId &&
    selectedLog.status === 'pending' &&
    status === 'planned';

  return (
    <Card className="shrink-0 flex-col border-border shadow-sm" data-help-tour="production.tour-detail">
      <CardContent className="flex flex-col gap-4 p-4">
        <div className="flex shrink-0 flex-wrap items-center justify-between gap-x-3 gap-y-2">
          <div className="flex min-w-0 flex-wrap items-center gap-2">
            <p className="text-base font-semibold tracking-tight text-foreground">
              {PRODUCTION_TOUR_BATCH_NUMBER}
            </p>
            <span
              className={cn(
                'inline-block rounded-md px-2 py-0.5 text-xs font-semibold capitalize',
                tourBatchStatusBadgeClass(status),
              )}
            >
              {productionStatusLabel(batchStatus, t)}
            </span>
            <Badge variant="secondary" className="max-w-[14rem] truncate font-normal">
              {t('helpGuideProduction.sampleRecipe')}
            </Badge>
          </div>
          <Button
            variant="outline"
            size="icon"
            className="h-9 w-9 shrink-0"
            onClick={onClose}
            aria-label={t('helpGuideProduction.closeDetail')}
            type="button"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>

        <div className="flex min-w-0 flex-col border-t border-border pt-4">
          {stageLogs.length > 1 ? (
            <BatchRunVerticalStepper
              orientation="horizontal"
              stageLogs={stageLogs}
              selectedLogId={selectedLogId}
              onSelect={setSelectedLogId}
            />
          ) : null}
          <div className="flex min-w-0">
            <BatchRunVerticalStepper
              orientation="vertical"
              stageLogs={stageLogs}
              selectedLogId={selectedLogId}
              onSelect={setSelectedLogId}
              className="shrink-0 self-start"
            />
            <div className="min-w-0 flex-1">
              <BatchRunSelectedStepPanel
                log={selectedLog}
                lines={lines}
                multiStepRun
                canEditStepMeta={false}
                canLogStages
                canStartStep={canStartSelectedStep}
                startButtonId={selectedLog?.id === lastLogId ? 'prod-tour-start' : undefined}
                finishButtonId={selectedLog?.id === lastLogId ? 'prod-tour-finish' : undefined}
                onSaveLine={() => undefined}
                onSaveMinutes={() => undefined}
                onSaveMachine={() => undefined}
                onStart={() => onStart()}
                onFinish={() => onFinish()}
              />
              <div data-help-tour="production.tour-activity" className="space-y-1 border-t border-border px-4 pb-4 pt-3">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                  {t('helpGuideProduction.activityTitle')}
                </p>
                {activity.length === 0 ? (
                  <p className="text-xs text-muted-foreground">{t('helpGuideProduction.activityEmpty')}</p>
                ) : (
                  <ul className="space-y-1">
                    {activity.map((line) => (
                      <li key={line.id} className="text-sm text-card-foreground">
                        {t(`helpGuideProduction.activity_${line.kind}`)}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default ProductionTourBatchDetail;