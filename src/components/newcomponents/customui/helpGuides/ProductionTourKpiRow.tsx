import React, { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip as RechartsTooltip } from 'recharts';
import { ContributionHeatmap } from '@/components/newcomponents/customui/ContributionHeatmap';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { productionStatusLabel } from '@/components/newcomponents/customui/production/productionStatusLabel';
import { cn } from '@/lib/utils';

const CHART_COLORS = ['#9067c6', '#8d86c9', '#7c6bb8'];

export interface ProductionTourKpiRowProps {
  className?: string;
  variant?: 'default' | 'compact';
  /** Tour anchor — only on overview tab */
  'data-help-tour'?: string;
}

const ProductionTourKpiRow: React.FC<ProductionTourKpiRowProps> = ({
  className,
  variant = 'default',
  'data-help-tour': dataHelpTour,
}) => {
  const { t } = useTranslation('production');
  const compact = variant === 'compact';
  const chartHeight = compact ? 140 : 200;

  const pieData = useMemo(
    () =>
      [
        { status: 'recurring', value: 1 },
        { status: 'in_progress', value: 1 },
        { status: 'completed', value: 1 },
      ].map((row) => ({
        name: productionStatusLabel(row.status, t),
        value: row.value,
      })),
    [t],
  );

  const heatmapItems = useMemo(() => {
    const items: { date: string; count: number }[] = [];
    const end = new Date();
    for (let i = 0; i < 48; i += 1) {
      const d = new Date(end);
      d.setDate(d.getDate() - i * 3);
      items.push({
        date: d.toISOString().slice(0, 10),
        count: i % 5 === 0 ? 2 : 1,
      });
    }
    return items;
  }, []);

  return (
    <div
      className={cn('grid grid-cols-1 gap-4 xl:grid-cols-4', compact ? 'xl:gap-3' : 'gap-6', className)}
      data-help-tour={dataHelpTour}
    >
      <Card className="border-border xl:col-span-1">
        <CardHeader className={compact ? 'pb-2 pt-3' : undefined}>
          <CardTitle className={cn('text-base', compact && 'text-sm')}>{t('batchesByStatus')}</CardTitle>
        </CardHeader>
        <CardContent className={compact ? 'pb-3 pt-0' : undefined}>
          <div style={{ height: chartHeight }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={pieData} dataKey="value" nameKey="name" outerRadius={compact ? 58 : 80} label={!compact}>
                  {pieData.map((_, i) => (
                    <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                  ))}
                </Pie>
                <RechartsTooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      <Card className="border-border xl:col-span-1">
        <CardHeader className={compact ? 'pb-2 pt-3' : undefined}>
          <CardTitle className={cn('text-base', compact && 'text-sm')}>{t('avgEfficiency')}</CardTitle>
        </CardHeader>
        <CardContent className={cn('space-y-3', compact && 'space-y-2 pb-3 pt-0')}>
          <div className={cn('rounded-md border border-border p-3', compact && 'p-2')}>
            <p className="text-xs uppercase tracking-wide text-muted-foreground">{t('average')}</p>
            <p
              className={cn(
                'mt-1 font-semibold text-foreground tabular-nums',
                compact ? 'text-xl' : 'text-2xl',
              )}
            >
              94.2%
            </p>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div
              className={cn(
                'rounded-md border border-emerald-500/25 bg-emerald-500/[0.08] p-3',
                compact && 'p-2',
              )}
            >
              <p className="text-[11px] uppercase tracking-wide text-emerald-700 dark:text-emerald-400">
                {t('aboveTarget')}
              </p>
              <p className={cn('mt-1 font-semibold text-card-foreground tabular-nums', compact ? 'text-lg' : 'text-xl')}>
                2
              </p>
            </div>
            <div
              className={cn(
                'rounded-md border border-amber-500/25 bg-amber-500/[0.08] p-3',
                compact && 'p-2',
              )}
            >
              <p className="text-[11px] uppercase tracking-wide text-amber-700 dark:text-amber-400">
                {t('belowTarget')}
              </p>
              <p className={cn('mt-1 font-semibold text-card-foreground tabular-nums', compact ? 'text-lg' : 'text-xl')}>
                1
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="border-border xl:col-span-2">
        <CardHeader className={compact ? 'pb-2 pt-3' : undefined}>
          <div>
            <CardTitle className={cn('text-base', compact && 'text-sm')}>{t('batchActivity')}</CardTitle>
            {!compact ? (
              <p className="mt-1 text-xs text-muted-foreground">{t('helpGuideProduction.sampleDate')}</p>
            ) : null}
          </div>
        </CardHeader>
        <CardContent className={compact ? 'pb-3 pt-0' : undefined}>
          <ContributionHeatmap
            items={heatmapItems}
            monthsBack={compact ? 6 : 12}
            itemLabel={t('heatmapItem')}
            scrollToEndOnMount={!compact}
          />
        </CardContent>
      </Card>
    </div>
  );
};

export default ProductionTourKpiRow;