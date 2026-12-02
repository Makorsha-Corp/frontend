import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useFormatDateFromApi } from '@/hooks/useFormatDateFromApi';
import { useSearchParams } from 'react-router-dom';
import {
  parsePageFactoryFilterParam,
  usePageFactoryScope,
} from '@/hooks/usePageFactoryScope';
import TransferOrdersPageHeader from '@/components/newcomponents/customui/orders/TransferOrdersPageHeader';
import TransferOrderHeaderFilters from '@/components/newcomponents/customui/orders/TransferOrderHeaderFilters';
import {
  useGetTransferOrdersPageQuery,
  useGetTransferOrderHubStatsQuery,
  useGetTransferOrderByIdQuery,
  useDeleteTransferOrderMutation,
} from '@/features/transferOrders/transferOrdersApi';
import { useGetStatusesQuery } from '@/features/statuses/statusesApi';
import { useGetFactoriesQuery } from '@/features/factories/factoriesApi';
import { useGetMachinesQuery } from '@/features/machines/machinesApi';
import { useGetProjectsQuery } from '@/features/projects/projectsApi';
import type { TransferOrder } from '@/types/transferOrder';
import { appToast } from '@/lib/appToast';
import TransferOrderDetailPanel from '@/components/newcomponents/customui/orders/TransferOrderDetailPanel';
import { TransferRouteDisplay } from '@/components/newcomponents/customui/orders/TransferRouteDisplay';
import TransferOrdersOverviewPanel from '@/components/newcomponents/customui/orders/TransferOrdersOverviewPanel';
import TransferOrderNavigatorPanel from '@/components/newcomponents/customui/orders/TransferOrderNavigatorPanel';
import { useIsLgScreen } from '@/hooks/useIsLgScreen';
import { cn } from '@/lib/utils';
import AddTransferOrderDialog, {
  type TransferTourCreateConfig,
} from '@/components/newcomponents/customui/orders/AddTransferOrderDialog';
import { buildTransferTourCreateConfig } from '@/features/helpGuides/transferTourCreateSeed';
import { API_LIMITS } from '@/constants/apiLimits';
import { type TransferOrderSummaryStats } from './transferOrdersOverviewData';
import {
  type TransferLocationLabelContext,
  transferRouteLabel,
} from './transferOrderLocationLabels';
import { statusesForTrWorkflowFilter } from '@/components/newcomponents/customui/orders/transferOrderMilestones';
import { HELP_GUIDE_TOUR_ID } from '@/features/helpGuides/helpGuideTourIds';
import { useAutoHelpGuide } from '@/features/helpGuides/useAutoHelpGuide';
import {
  useCloseFiltersOnTourEvent,
  useOpenCreateTransferOnTourEvent,
  useOpenFiltersOnTourEvent,
  useResetSelectionWhenTourStarts,
  useTourSampleDetail,
} from '@/features/helpGuides/useTourPreview';
import {
  TransferTourSnapshotProvider,
  useTransferTourSnapshot,
} from '@/features/helpGuides/transferTourSnapshot';
import {
  isTransferTourSnapshotOrderId,
  TRANSFER_TOUR_ORDER_ID,
} from '@/features/helpGuides/transferTourSnapshotModel';
import { setPostTourSampleExplore } from '@/features/helpGuides/helpGuideSession';
import { useAppSelector } from '@/app/hooks';
import {
  clearTransferOrderFilterParams,
  hasActiveListFilters,
  parseTransferOrderParams,
  writeTransferOrderParams,
  type TransferOrderUrlFilters,
} from './orderListUrlParams';
import {
  ORDER_HUB_PAGE_PARAMS,
  parseOrderHubPage,
} from './orderHubApiParams';
import {
  buildTransferOrderHubFilterParams,
  buildTransferOrderHubListParams,
} from './transferOrderHubApiParams';
import { useOrderHubPageClamp } from './useOrderHubPageClamp';
import OrderHubOffPageSelectionBanner from '@/components/newcomponents/customui/orders/OrderHubOffPageSelectionBanner';
import { isOrderSelectedOffFilteredPage } from './orderHubSelection';

const TransferOrdersPageContent: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const factorySeed = parsePageFactoryFilterParam(searchParams.get('factory'));
  const { factoryFilter, setPageFactory } = usePageFactoryScope({
    initialOverride: factorySeed,
  });

  useEffect(() => {
    if (!searchParams.has('factory')) return;
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        next.delete('factory');
        return next;
      },
      { replace: true },
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const [selectedOrderId, setSelectedOrderId] = useState<number | null>(null);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [tourCreateOpen, setTourCreateOpen] = useState(false);
  const [filtersPopoverOpen, setFiltersPopoverOpen] = useState(() =>
    hasActiveListFilters(new URLSearchParams(window.location.search), 'transfer'),
  );
  const [searchInput, setSearchInput] = useState('');
  const isLgScreen = useIsLgScreen();
  const { data: statuses = [] } = useGetStatusesQuery({
    skip: 0,
    limit: API_LIMITS.STRICT_100,
  });
  const { data: factories = [] } = useGetFactoriesQuery({
    skip: 0,
    limit: API_LIMITS.FLEXIBLE_1000,
  });
  const { data: machines = [] } = useGetMachinesQuery({
    skip: 0,
    limit: API_LIMITS.FLEXIBLE_1000,
  });
  const { data: projects = [] } = useGetProjectsQuery({
    skip: 0,
    limit: API_LIMITS.FLEXIBLE_1000,
  });
  const [deleteOrder] = useDeleteTransferOrderMutation();

  const trStatusOptions = useMemo(() => statusesForTrWorkflowFilter(statuses), [statuses]);

  const urlFilters = useMemo(
    () => parseTransferOrderParams(searchParams, trStatusOptions),
    [searchParams, trStatusOptions],
  );

  const listPage = parseOrderHubPage(searchParams.get(ORDER_HUB_PAGE_PARAMS.transfer));

  const {
    dateRange,
    statusFilters,
    sourceTypeFilter,
    destinationTypeFilter,
    searchQuery,
    showCompleteOrders,
  } = urlFilters;

  const commitTransferFilters = useCallback(
    (patch: Partial<TransferOrderUrlFilters & { page?: number }>) => {
      if (patch.factoryFilter !== undefined) {
        setPageFactory(patch.factoryFilter);
      }
      const { factoryFilter: _factoryPatch, page: pagePatch, ...urlPatch } = patch;
      setSearchParams(
        (prev) => {
          const next = writeTransferOrderParams(
            prev,
            { ...urlFilters, factoryFilter: 'all', ...urlPatch },
            trStatusOptions,
          );
          if (pagePatch != null) {
            if (pagePatch > 1) next.set(ORDER_HUB_PAGE_PARAMS.transfer, String(pagePatch));
            else next.delete(ORDER_HUB_PAGE_PARAMS.transfer);
          } else if (Object.keys(urlPatch).length > 0 || patch.factoryFilter !== undefined) {
            next.delete(ORDER_HUB_PAGE_PARAMS.transfer);
          }
          return next;
        },
        { replace: true },
      );
    },
    [setSearchParams, urlFilters, setPageFactory, trStatusOptions],
  );

  useEffect(() => {
    setSearchInput(urlFilters.searchQuery);
  }, [urlFilters.searchQuery]);

  useEffect(() => {
    const id = window.setTimeout(() => {
      const trimmed = searchInput.trim();
      if (trimmed === urlFilters.searchQuery.trim()) return;
      commitTransferFilters({ searchQuery: trimmed });
    }, 300);
    return () => window.clearTimeout(id);
  }, [searchInput, urlFilters.searchQuery, commitTransferFilters]);

  const hubFilterParams = useMemo(
    () => buildTransferOrderHubFilterParams(urlFilters, factoryFilter),
    [urlFilters, factoryFilter],
  );

  const listQueryParams = useMemo(
    () => buildTransferOrderHubListParams(urlFilters, factoryFilter, listPage),
    [urlFilters, factoryFilter, listPage],
  );

  const {
    data: pageData,
    isLoading,
    isFetching,
  } = useGetTransferOrdersPageQuery(listQueryParams);
  const { data: hubStats, isLoading: statsLoading } = useGetTransferOrderHubStatsQuery(hubFilterParams);

  const orders = useMemo(() => pageData?.items ?? [], [pageData]);
  const ordersTotal = pageData?.total ?? 0;

  useOrderHubPageClamp(listPage, pageData?.total, ORDER_HUB_PAGE_PARAMS.transfer, setSearchParams);

  const labelCtx: TransferLocationLabelContext = useMemo(
    () => ({ factories, machines, projects }),
    [factories, machines, projects],
  );

  const overviewStats = useMemo((): TransferOrderSummaryStats => {
    if (!hubStats) {
      return {
        totalCount: 0,
        openCount: 0,
        completedCount: 0,
        machineInvolvedCount: 0,
      };
    }
    return {
      totalCount: hubStats.total_count,
      openCount: hubStats.open_count,
      completedCount: hubStats.completed_count,
      machineInvolvedCount: hubStats.machine_involved_count ?? 0,
    };
  }, [hubStats]);

  const selectedFromList = useMemo(
    () => orders.find((o) => o.id === selectedOrderId) ?? null,
    [orders, selectedOrderId],
  );
  const { data: selectedById, isError: selectedByIdError } = useGetTransferOrderByIdQuery(selectedOrderId!, {
    skip: selectedOrderId == null || selectedFromList != null,
  });
  const selectedOrder = selectedFromList ?? selectedById ?? null;
  const isOffFilteredPage = isOrderSelectedOffFilteredPage({
    selectedOrderId,
    selectedFromList,
    selectedById,
    selectedByIdError,
  });

  useAutoHelpGuide({
    tourId: HELP_GUIDE_TOUR_ID.transferOrders,
    when: !isLoading,
  });

  const tourSample = useTourSampleDetail([HELP_GUIDE_TOUR_ID.transferOrders]);
  const {
    state: tourSnapshot,
    seed: seedTourSnapshot,
    clear: clearTourSnapshot,
  } = useTransferTourSnapshot();
  const { workspace, user } = useAppSelector((s) => s.auth);
  const tourWasActiveRef = useRef(false);
  const sampleOpenWasRef = useRef(false);
  useOpenFiltersOnTourEvent('tr-filters-bar', setFiltersPopoverOpen);
  useCloseFiltersOnTourEvent('tr-filters-bar', setFiltersPopoverOpen);
  useOpenCreateTransferOnTourEvent(setTourCreateOpen);

  const tourCreateConfig = useMemo((): TransferTourCreateConfig | null => {
    if (!tourSample.tourActive) return null;
    return buildTransferTourCreateConfig(factories, machines);
  }, [tourSample.tourActive, factories, machines]);

  const seedSnapshotIfNeeded = useCallback(() => {
    if (tourSnapshot.active) return;
    if (workspace?.id == null || user?.id == null) return;
    if (tourCreateConfig == null) return;
    seedTourSnapshot({
      workspaceId: workspace.id,
      userId: user.id,
      userName: user.name ?? user.email ?? null,
      sourceFactoryId: tourCreateConfig.sourceFactoryId,
      destMachineId: tourCreateConfig.destMachineId,
      description: tourCreateConfig.orderDescription,
    });
  }, [tourSnapshot.active, workspace?.id, user, tourCreateConfig, seedTourSnapshot]);

  useEffect(() => {
    if (!tourSample.sampleOpen) {
      sampleOpenWasRef.current = false;
      return;
    }
    const wasOpen = sampleOpenWasRef.current;
    sampleOpenWasRef.current = true;
    if (wasOpen) return;
    seedSnapshotIfNeeded();
  }, [tourSample.sampleOpen, seedSnapshotIfNeeded]);

  const exitPostTourSampleExplore = useCallback(() => {
    setPostTourSampleExplore(false);
    tourSample.closeSample();
    clearTourSnapshot();
  }, [clearTourSnapshot, tourSample]);

  const postTourExploreToastShownRef = useRef(false);

  useEffect(() => {
    if (!tourSample.postTourExplore) {
      postTourExploreToastShownRef.current = false;
      return;
    }
    if (postTourExploreToastShownRef.current) return;
    postTourExploreToastShownRef.current = true;
    appToast.success('Tour complete — explore the sample transfer. Pick another order when you are done.');
  }, [tourSample.postTourExplore]);

  useEffect(() => {
    const active = tourSample.tourActive;
    if (active === tourWasActiveRef.current) return;
    tourWasActiveRef.current = active;

    if (active) {
      setPostTourSampleExplore(false);
      tourSample.closeSample();
      sampleOpenWasRef.current = false;
      clearTourSnapshot();
      setSelectedOrderId(null);
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          next.delete('orderId');
          return next;
        },
        { replace: true },
      );
      return;
    }

    if (tourSample.postTourExplore) {
      setTourCreateOpen(false);
      setIsAddOpen(false);
      return;
    }

    setTourCreateOpen(false);
    setIsAddOpen(false);
    tourSample.closeSample();
    sampleOpenWasRef.current = false;
    clearTourSnapshot();
    setSelectedOrderId(null);
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        next.delete('orderId');
        return next;
      },
      { replace: true },
    );
  }, [tourSample, clearTourSnapshot, setSearchParams]);

  useEffect(() => {
    if (tourSample.tourActive || tourSample.postTourExplore) return;
    if (!isTransferTourSnapshotOrderId(selectedOrderId)) return;
    setSelectedOrderId(null);
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        next.delete('orderId');
        return next;
      },
      { replace: true },
    );
  }, [tourSample.tourActive, tourSample.postTourExplore, selectedOrderId, setSearchParams]);

  useEffect(() => {
    if (!tourSample.postTourExplore) return;
    if (!tourSnapshot.active) return;
    if (selectedOrderId != null) exitPostTourSampleExplore();
  }, [tourSample.postTourExplore, selectedOrderId, tourSnapshot.active, exitPostTourSampleExplore]);

  const closeSnapshotDetail = useCallback(() => {
    clearTourSnapshot();
    tourSample.closeSample();
    if (tourSample.postTourExplore) {
      setPostTourSampleExplore(false);
    }
  }, [clearTourSnapshot, tourSample]);

  const showSnapshotDetail =
    tourSnapshot.active &&
    (tourSample.sampleOpen || tourSample.tourActive || tourSample.postTourExplore);
  const snapshotOrder = showSnapshotDetail ? tourSnapshot.order : null;
  const detailOrder = snapshotOrder ?? selectedOrder;

  const openAddTransfer = useCallback(() => {
    if (tourSample.tourActive) {
      setTourCreateOpen(true);
      return;
    }
    setIsAddOpen(true);
  }, [tourSample.tourActive]);

  useEffect(() => {
    if (!tourSample.tourActive) {
      setFiltersPopoverOpen(false);
      setTourCreateOpen(false);
      setIsAddOpen(false);
    }
  }, [tourSample.tourActive]);

  const selectedOrderFromUrl = searchParams.get('orderId');

  useEffect(() => {
    if (tourSample.tourActive) return;
    if (!selectedOrderFromUrl) return;
    const parsed = Number(selectedOrderFromUrl);
    if (Number.isNaN(parsed)) {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          next.delete('orderId');
          return next;
        },
        { replace: true },
      );
      return;
    }
    if (!tourSample.tourActive && !tourSample.postTourExplore && parsed === TRANSFER_TOUR_ORDER_ID) {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          next.delete('orderId');
          return next;
        },
        { replace: true },
      );
      return;
    }
    setSelectedOrderId(parsed);
  }, [selectedOrderFromUrl, setSearchParams, tourSample.tourActive, tourSample.postTourExplore]);

  useEffect(() => {
    if (selectedOrderId == null || selectedFromList != null || !selectedByIdError) return;
    setSelectedOrderId(null);
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        next.delete('orderId');
        return next;
      },
      { replace: true },
    );
  }, [selectedOrderId, selectedFromList, selectedByIdError, setSearchParams]);

  const setSelectedOrder = (orderId: number | null) => {
    setSelectedOrderId(orderId);
    if (orderId == null) {
      setSearchParams((prev) => {
        const next = new URLSearchParams(prev);
        next.delete('orderId');
        return next;
      });
      return;
    }
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      next.set('orderId', String(orderId));
      return next;
    });
  };

  useResetSelectionWhenTourStarts(tourSample.tourActive, () => {
    clearTourSnapshot();
    tourSample.closeSample();
    setSelectedOrder(null);
  });

  const renderRouteLabel = (order: TransferOrder) => (
    <TransferRouteDisplay order={order} ctx={labelCtx} />
  );
  const formatDate = useFormatDateFromApi();

  const hasActiveFilters =
    dateRange.from != null ||
    dateRange.to != null ||
    statusFilters.length > 0 ||
    factoryFilter !== 'all' ||
    sourceTypeFilter !== 'all' ||
    destinationTypeFilter !== 'all' ||
    showCompleteOrders ||
    searchQuery.trim().length > 0;

  const clearFilters = () => {
    setPageFactory('all');
    setSelectedOrderId(null);
    setFiltersPopoverOpen(false);
    setSearchParams(
      (prev) => {
        const next = clearTransferOrderFilterParams(prev);
        next.delete('orderId');
        return next;
      },
      { replace: true },
    );
  };

  const handleDelete = async (o: TransferOrder) => {
    if (isTransferTourSnapshotOrderId(o.id)) return;
    if (!window.confirm(`Delete transfer order ${o.transfer_number}?`)) return;
    try {
      await deleteOrder(o.id).unwrap();
      appToast.success('Transfer order deleted');
      if (selectedOrderId === o.id) setSelectedOrder(null);
    } catch (err: unknown) {
      const e = err as { data?: { detail?: string } };
      appToast.error(e?.data?.detail || 'Failed to delete');
    }
  };

  return (
    <>
      <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
        <TransferOrdersPageHeader
          selectedOrderNumber={detailOrder?.transfer_number ?? null}
          onClearSelection={() => {
            if (showSnapshotDetail) closeSnapshotDetail();
            else setSelectedOrder(null);
          }}
          searchInput={searchInput}
          onSearchInputChange={setSearchInput}
          onAdd={openAddTransfer}
          headerToolbarExtras={
            <TransferOrderHeaderFilters
              open={filtersPopoverOpen}
              onOpenChange={setFiltersPopoverOpen}
              dateRange={dateRange}
              onDateRangeChange={(next) => commitTransferFilters({ dateRange: next })}
              statusFilters={statusFilters}
              onStatusFiltersChange={(selectedIds) =>
                commitTransferFilters({ statusFilters: selectedIds })
              }
              trStatusOptions={trStatusOptions}
              factoryFilter={factoryFilter}
              onFactoryFilterChange={(value) => commitTransferFilters({ factoryFilter: value })}
              factories={factories}
              sourceTypeFilter={sourceTypeFilter}
              onSourceTypeFilterChange={(v) =>
                commitTransferFilters({ sourceTypeFilter: v })
              }
              destinationTypeFilter={destinationTypeFilter}
              onDestinationTypeFilterChange={(v) =>
                commitTransferFilters({ destinationTypeFilter: v })
              }
              showCompleteOrders={showCompleteOrders}
              onShowCompleteOrdersChange={(value) =>
                commitTransferFilters({ showCompleteOrders: value })
              }
              onClearFilters={clearFilters}
            />
          }
        />

        <div className="flex-1 min-h-0 flex overflow-hidden bg-background">
          <TransferOrderNavigatorPanel
            className={cn(
              (detailOrder != null || tourSample.sampleOpen) && 'max-lg:hidden',
              !isLgScreen && 'flex-1 border-r-0',
            )}
            orders={orders}
            ordersTotal={ordersTotal}
            listPage={listPage}
            isFetching={isFetching}
            onPageChange={(page) => commitTransferFilters({ page })}
            selectedOrderId={selectedOrderId}
            offPageSelectedLabel={
              isOffFilteredPage && selectedOrder ? selectedOrder.transfer_number : null
            }
            isLoading={isLoading}
            hasActiveFilters={hasActiveFilters}
            showCompleteOrders={showCompleteOrders}
            onShowCompleteOrdersChange={(value) =>
              commitTransferFilters({ showCompleteOrders: value })
            }
            emptyHintNoOpen={!showCompleteOrders && !hasActiveFilters}
            onSelectOrder={(id) => {
              if (tourSample.postTourExplore) exitPostTourSampleExplore();
              else {
                clearTourSnapshot();
                tourSample.closeSample();
              }
              setSelectedOrder(id);
            }}
            showSample={tourSample.tourActive || tourSample.postTourExplore}
            hideRealOrders={tourSample.tourActive}
            sampleSelected={showSnapshotDetail}
            onSelectSample={() => {
              setSelectedOrder(null);
              tourSample.openSample();
              seedSnapshotIfNeeded();
            }}
            onDeleteOrder={handleDelete}
            onAddOrder={openAddTransfer}
            routeLabel={renderRouteLabel}
            formatDate={formatDate}
          />

          <div
            className={cn(
              'flex-1 min-w-0 min-h-0 overflow-hidden',
              !detailOrder && !tourSample.sampleOpen && 'max-lg:hidden',
            )}
          >
            {showSnapshotDetail && snapshotOrder ? (
              <div className="flex h-full min-h-0 flex-col overflow-hidden">
                <div className="min-h-0 flex-1 overflow-hidden">
                  <TransferOrderDetailPanel
                    order={snapshotOrder}
                    onClose={closeSnapshotDetail}
                    skipOrderRefetch
                    showCompleteOrders={showCompleteOrders}
                  />
                </div>
              </div>
            ) : selectedOrder ? (
              <div className="flex h-full min-h-0 flex-col overflow-hidden">
                {isOffFilteredPage ? (
                  <OrderHubOffPageSelectionBanner orderLabel={selectedOrder.transfer_number} />
                ) : null}
                <div className="min-h-0 flex-1 overflow-hidden">
                  <TransferOrderDetailPanel
                    order={selectedOrder}
                    onClose={() => setSelectedOrder(null)}
                    skipOrderRefetch={selectedFromList != null}
                    showCompleteOrders={showCompleteOrders}
                  />
                </div>
              </div>
            ) : isLgScreen ? (
              <TransferOrdersOverviewPanel
                orders={orders}
                stats={overviewStats}
                hubStats={hubStats}
                isLoading={isLoading || statsLoading}
                routeSubtext={(o) => transferRouteLabel(o, labelCtx)}
                hideOrderLists={tourSample.tourActive}
                onSelectOrder={(id) => {
                  if (tourSample.postTourExplore) exitPostTourSampleExplore();
                  else {
                    clearTourSnapshot();
                    tourSample.closeSample();
                  }
                  setSelectedOrder(id);
                }}
              />
            ) : null}
          </div>
        </div>
      </div>

      <AddTransferOrderDialog
        open={isAddOpen || tourCreateOpen}
        onOpenChange={(next) => {
          if (tourCreateOpen) setTourCreateOpen(next);
          else setIsAddOpen(next);
        }}
        tourCreateConfig={tourCreateOpen ? tourCreateConfig : null}
        onSuccess={(createdOrder) => {
          if (tourCreateOpen) {
            setTourCreateOpen(false);
            tourSample.openSample();
            seedSnapshotIfNeeded();
            return;
          }
          setSelectedOrder(createdOrder.id);
          setIsAddOpen(false);
        }}
      />
    </>
  );
};

const TransferOrdersPage: React.FC = () => (
  <TransferTourSnapshotProvider>
    <TransferOrdersPageContent />
  </TransferTourSnapshotProvider>
);

export default TransferOrdersPage;
