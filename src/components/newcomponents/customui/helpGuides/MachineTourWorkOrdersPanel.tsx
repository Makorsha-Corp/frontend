import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ClipboardList, Wrench } from 'lucide-react';

/** Static work-orders block for machines help tour — no API, no navigation. */
const MachineTourWorkOrdersPanel: React.FC = () => (
  <Card className="border-border shadow-none">
    <CardHeader className="space-y-0 p-4 pb-2">
      <CardTitle className="flex items-center gap-2 text-base font-semibold leading-none">
        <Wrench className="h-4 w-4 text-muted-foreground" />
        Work Orders
      </CardTitle>
    </CardHeader>
    <CardContent className="space-y-3 p-4 pt-2">
      <div className="flex flex-col items-center justify-center gap-3 rounded-lg border border-dashed border-border bg-muted/20 px-3 py-8 text-center">
        <ClipboardList className="h-9 w-9 text-muted-foreground/40" />
        <p className="text-sm text-muted-foreground">No active work orders.</p>
      </div>
    </CardContent>
  </Card>
);

export default MachineTourWorkOrdersPanel;