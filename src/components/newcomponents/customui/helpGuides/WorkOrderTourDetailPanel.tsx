import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { ArrowLeft, History, Package, Wrench } from 'lucide-react';
import { ReferenceId } from '@/components/newcomponents/customui/ReferenceId';
import { TOUR_SAMPLE_INERT_CLASS } from '@/components/newcomponents/customui/helpGuides/tourSampleShared';
import WoApprovalsTopBar from '@/components/newcomponents/customui/orders/WoApprovalsTopBar';
import WoWorkflowChecklist from '@/components/newcomponents/customui/orders/WoWorkflowChecklist';
import WoEventLogRow from '@/components/newcomponents/customui/orders/WoEventLogRow';
import StartWorkOrderDialog from '@/components/newcomponents/customui/orders/StartWorkOrderDialog';
import DiscussionThread from '@/components/newcomponents/customui/DiscussionThread';
import { WORK_TOUR_PRESET } from '@/features/helpGuides/workTourPreset';
import {
  WORK_TOUR_ORDER_ID,
  WORK_TOUR_ORDER_NUMBER,
  isWorkTourSnapshotOrderId,
} from '@/features/helpGuides/workTourSnapshotModel';
import { useWorkTourSnapshotOptional } from '@/features/helpGuides/workTourSnapshot';
import { useAppSelector } from '@/app/hooks';
import { appToast } from '@/lib/appToast';
import {
  HELP_GUIDE_WO_TOUR_ACTION_DONE_EVENT,
  HELP_GUIDE_WO_TOUR_ACTION_EVENT,
  type HelpGuideWoTourAction,
} from '@/features/helpGuides/helpGuideSession';
import type { WorkOrderApprovalSummary, WorkOrderApprover, WorkOrderStatus } from '@/types/workOrder';
import {
  priorityLabel,
  workOrderDisplayLabel,
  workOrderStatusBadgeClass,
  workOrderStatusLabel,
} from '@/pages/newpages/orders/workOrderConstants';
import { buildWorkOrderEventLogEntries } from '@/pages/newpages/orders/workOrderScheduleTimeline';

const fieldLabelClass = 'text-xs text-muted-foreground uppercase tracking-wide';

const WorkOrderTourDetailPanel: React.FC = () => {
  const tourSnapshot = useWorkTourSnapshotOptional();
  const { user } = useAppSelector((s) => s.auth);
  const currentUserId = user?.id ?? null;

  const order = tourSnapshot?.state.order;
  const approversList = tourSnapshot?.state.approversList;
  const active = tourSnapshot?.state.active ?? false;

  const [startDialogOpen, setStartDialogOpen] = useState(false);

  const approvers = useMemo(() => approversList?.approvers ?? [], [approversList?.approvers]);
  const approvalSummary: WorkOrderApprovalSummary =
    approversList?.summary ?? { approved_count: 0, required: 1, met: false };

  const myApproval = useMemo((): WorkOrderApprover | undefined => {
    if (currentUserId == null) return undefined;
    return approvers.find((a) => a.user_id === currentUserId);
  }, [approvers, currentUserId]);

  const woTourHelpCtxRef = useRef({
    myApprovalApproved: false,
    approvalMet: false,
    status: 'DRAFT' as WorkOrderStatus,
    startDialogOpen: false,
  });
  woTourHelpCtxRef.current = {
    myApprovalApproved: myApproval?.approved ?? false,
    approvalMet: approvalSummary.met,
    status: (order?.status ?? 'DRAFT') as WorkOrderStatus,
    startDialogOpen,
  };

  useEffect(() => {
    if (!active || !order || !isWorkTourSnapshotOrderId(order.id)) return;

    const dispatchDone = (action: HelpGuideWoTourAction) => {
      window.dispatchEvent(new CustomEvent(HELP_GUIDE_WO_TOUR_ACTION_DONE_EVENT, { detail: action }));
    };

    const onWoTourAction = (event: Event) => {
      const action = (event as CustomEvent<HelpGuideWoTourAction>).detail;
      const c = woTourHelpCtxRef.current;
      try {
        if (action === 'approve') {
          if (c.myApprovalApproved || c.approvalMet) {
            dispatchDone(action);
            return;
          }
          if (tourSnapshot && currentUserId != null) {
            tourSnapshot.approve(currentUserId, user?.name ?? user?.email ?? null);
            appToast.success('Approved');
            dispatchDone(action);
          }
          return;
        }
        if (action === 'start_work') {
          if (c.status === 'IN_PROGRESS' || c.status === 'COMPLETED') {
            dispatchDone(action);
            return;
          }
          if (!c.approvalMet) {
            appToast.error('Approve the work order before starting');
            return;
          }
          if (c.startDialogOpen) {
            dispatchDone(action);
            return;
          }
          setStartDialogOpen(true);
          requestAnimationFrame(() => dispatchDone(action));
          return;
        }
        if (action === 'confirm_start') {
          if (c.status === 'IN_PROGRESS' || c.status === 'COMPLETED') {
            setStartDialogOpen(false);
            dispatchDone(action);
            return;
          }
          if (!c.approvalMet) {
            appToast.error('Approve before starting work');
            return;
          }
          if (tourSnapshot && currentUserId != null) {
            tourSnapshot.start(currentUserId, user?.name ?? user?.email ?? null);
            setStartDialogOpen(false);
            appToast.success('Work started');
            dispatchDone(action);
          }
          return;
        }
        if (action === 'mark_complete') {
          if (c.status === 'COMPLETED') {
            dispatchDone(action);
            return;
          }
          if (c.status !== 'IN_PROGRESS') {
            appToast.error('Start work before marking complete');
            return;
          }
          if (tourSnapshot && currentUserId != null) {
            tourSnapshot.markComplete(currentUserId, user?.name ?? user?.email ?? null);
            appToast.success('Work order marked complete');
            dispatchDone(action);
            return;
          }
        }
      } catch {
        appToast.error('Tour action failed');
      }
    };

    window.addEventListener(HELP_GUIDE_WO_TOUR_ACTION_EVENT, onWoTourAction);
    return () => window.removeEventListener(HELP_GUIDE_WO_TOUR_ACTION_EVENT, onWoTourAction);
  }, [active, order, tourSnapshot, currentUserId, user?.name, user?.email]);

  const snapshotDiscussions = tourSnapshot?.state.discussions ?? [];

  const filteredEvents = useMemo(() => {
    if (!order) return [];
    const snapshotEvents = tourSnapshot?.state.events ?? [];
    return buildWorkOrderEventLogEntries(order, snapshotEvents, { showUpdateEvents: false });
  }, [order, tourSnapshot?.state.events]);

  if (!active || !order) {
    return null;
  }

  const handleToggleMyApproval = () => {
    if (currentUserId == null || !myApproval || !tourSnapshot) return;
    if (!myApproval.approved) {
      tourSnapshot.approve(currentUserId, user?.name ?? user?.email ?? null);
      appToast.success('Approved');
    }
  };

  const previewOnlyManage = () => {
    appToast.success('Tour sample — approvers are preview only.');
  };

  const formatDate = (iso: string | null | undefined) =>
    iso ? new Date(iso).toLocaleDateString(undefined, { dateStyle: 'medium' }) : '—';

  return (
    <div data-help-tour="work-orders.detail" className="flex h-full min-h-0 flex-col overflow-hidden bg-background">
      <div className="shrink-0 border-b border-border bg-card">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3 lg:flex-nowrap lg:px-6">
          <div className="flex items-center gap-3 min-w-0 shrink-0">
            <Button variant="ghost" size="icon" className="h-8 w-8 shrink-0" tabIndex={-1} aria-hidden>
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <div className="min-w-0">
              <h1 className="text-lg leading-tight">
                <ReferenceId size="base" tone="default" weight="medium" className="text-card-foreground">
                  {order.work_order_number || WORK_TOUR_ORDER_NUMBER}
                </ReferenceId>
              </h1>
              <p className="text-sm text-muted-foreground truncate">{workOrderDisplayLabel(order)}</p>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <Badge variant="outline" className={workOrderStatusBadgeClass(order.status)}>
              {workOrderStatusLabel(order.status)}
            </Badge>
          </div>
          <WoApprovalsTopBar
            layout="header-inline"
            orderId={order.id}
            approvers={approvers}
            approvalSummary={approvalSummary}
            currentUserId={currentUserId}
            myApproval={myApproval}
            onManage={previewOnlyManage}
            onToggleMyApproval={handleToggleMyApproval}
            actionButtonId="wo-approve-order-btn"
          />
        </div>
        <div className="lg:hidden">
          <WoApprovalsTopBar
            layout="header-mobile"
            orderId={order.id}
            approvers={approvers}
            approvalSummary={approvalSummary}
            currentUserId={currentUserId}
            myApproval={myApproval}
            onManage={previewOnlyManage}
            onToggleMyApproval={handleToggleMyApproval}
            actionButtonId="wo-approve-order-btn"
          />
        </div>
      </div>

      <div className="flex-1 min-h-0 overflow-y-auto p-6">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className={`space-y-6 lg:col-span-2 ${TOUR_SAMPLE_INERT_CLASS}`}>
            <Card>
              <CardHeader className="p-4 pb-3">
                <CardTitle className="flex items-center gap-2 text-base">
                  <Wrench className="h-4 w-4 shrink-0 text-muted-foreground" />
                  Work order details
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 p-4 pt-0">
                <div className="border-b border-border pb-3">
                  <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm leading-snug">
                    <span>
                      <span className="text-muted-foreground">Type: </span>
                      <span className="font-medium text-foreground">{order.work_order_type_name ?? '—'}</span>
                    </span>
                    <span>
                      <span className="text-muted-foreground">Factory: </span>
                      <span className="font-medium text-foreground">{WORK_TOUR_PRESET.factoryLabel}</span>
                    </span>
                    <span>
                      <span className="text-muted-foreground">Target: </span>
                      <span className="font-medium text-foreground">{WORK_TOUR_PRESET.machineLabel}</span>
                    </span>
                    <span>
                      <span className="text-muted-foreground">Cost: </span>
                      <span className="font-medium text-foreground">Internal / free</span>
                    </span>
                    <span>
                      <span className="text-muted-foreground">Account: </span>
                      <span className="font-medium text-foreground">Internal / free</span>
                    </span>
                  </p>
                </div>
                <div className="space-y-3">
                  <p className="text-sm font-medium text-foreground">Planning</p>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div className="space-y-2">
                      <Label className={fieldLabelClass}>Priority</Label>
                      <p className="text-sm font-medium">{priorityLabel(order.priority)}</p>
                    </div>
                    <div className="space-y-2">
                      <Label className={fieldLabelClass}>Assigned to</Label>
                      <p className="text-sm font-medium">{order.assigned_to?.trim() || '—'}</p>
                    </div>
                    <div className="space-y-2 sm:col-span-2">
                      <Label className={fieldLabelClass}>When</Label>
                      <p className="text-sm font-medium tabular-nums">{order.planned_date ?? '—'}</p>
                    </div>
                    <div className="space-y-2 sm:col-span-2">
                      <Label className={fieldLabelClass}>Description</Label>
                      <p className="text-sm font-medium whitespace-pre-wrap">
                        {order.description?.trim() || '—'}
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="p-4 pb-3">
                <CardTitle className="flex items-center gap-2 text-base">
                  <Package className="h-4 w-4 text-muted-foreground" />
                  Parts (0)
                </CardTitle>
                <p className="text-xs text-muted-foreground mt-1">This order does not track parts</p>
              </CardHeader>
              <CardContent className="p-4 pt-0">
                <div className="rounded-lg border border-dashed border-border bg-muted/20 px-4 py-8 text-center text-sm text-muted-foreground">
                  No parts on this tour sample.
                </div>
              </CardContent>
            </Card>

            <DiscussionThread
              entityType="work_order"
              entityId={WORK_TOUR_ORDER_ID}
              readOnly
              readOnlyNotice="Tour sample — discussion is preview only."
              snapshotDiscussions={snapshotDiscussions}
            />

            <Card className="flex max-h-[min(32rem,50vh)] flex-col overflow-hidden">
              <CardHeader className="shrink-0 p-4 pb-3">
                <CardTitle className="flex items-center gap-2 text-base">
                  <History className="h-4 w-4 text-muted-foreground" />
                  Event Log
                  <Badge variant="outline" className="ml-1 font-normal">
                    {filteredEvents.length}
                  </Badge>
                </CardTitle>
                <p className="mt-1 text-xs text-muted-foreground">
                  Created {formatDate(order.created_at)} · Updated {formatDate(order.updated_at ?? order.created_at)}
                </p>
              </CardHeader>
              <CardContent className="min-h-0 flex-1 overflow-y-auto pt-0">
                {filteredEvents.length === 0 ? (
                  <div className="rounded-lg border border-dashed border-border bg-muted/20 px-4 py-8 text-center">
                    <History className="mx-auto mb-1 h-6 w-6 text-muted-foreground/50" />
                    <p className="text-sm font-medium text-muted-foreground">No activity yet</p>
                  </div>
                ) : (
                  <div className="space-y-0">
                    {filteredEvents.map((event, idx) => (
                      <WoEventLogRow
                        key={event.id}
                        event={event}
                        isLast={idx === filteredEvents.length - 1}
                        members={[]}
                        showAbsoluteTimes={false}
                        onToggleTimestampDisplay={() => undefined}
                      />
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          <div className="lg:col-span-1">
            <WoWorkflowChecklist
              order={order}
              approvalSummary={approvalSummary}
              onScrollToApprovals={() => undefined}
              onStart={() => setStartDialogOpen(true)}
              onComplete={() => {
                if (tourSnapshot && currentUserId != null) {
                  tourSnapshot.markComplete(currentUserId, user?.name ?? user?.email ?? null);
                  appToast.success('Work order marked complete');
                }
              }}
              startButtonId="wo-start-work-btn"
              markCompleteButtonId="wo-mark-complete-btn"
              className="lg:sticky lg:top-0 lg:self-start"
            />
          </div>
        </div>
      </div>

      <StartWorkOrderDialog
        open={startDialogOpen}
        onOpenChange={setStartDialogOpen}
        workOrderNumber={order.work_order_number}
        title={order.title}
        hasMachineTarget
        confirmButtonId="wo-start-confirm-btn"
        onConfirm={async () => {
          if (tourSnapshot && currentUserId != null) {
            tourSnapshot.start(currentUserId, user?.name ?? user?.email ?? null);
            appToast.success('Work started');
          }
          setStartDialogOpen(false);
        }}
      />
    </div>
  );
};

export default WorkOrderTourDetailPanel;