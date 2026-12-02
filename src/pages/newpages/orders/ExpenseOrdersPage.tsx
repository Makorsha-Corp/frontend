import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useFormatDateFromApi } from '@/hooks/useFormatDateFromApi';
import { useSearchParams } from 'react-router-dom';
import ExpenseOrdersPageHeader from '@/components/newcomponents/customui/orders/ExpenseOrdersPageHeader';
import ExpenseOrderHeaderFilters from '@/components/newcomponents/customui/orders/ExpenseOrderHeaderFilters';
import { appShellHeaderControlClass } from '@/components/newcomponents/customui/AppShellHeader';
import { Button } from '@/components/ui/button';
import {
  useGetExpenseOrdersPageQuery,
  useGetExpenseOrderHubStatsQuery,
  useGetExpenseOrderByIdQuery,
  useDeleteExpenseOrderMutation,
} from '@/features/expenseOrders/expenseOrdersApi';
import { useGetAccountsQuery } from '@/features/accounts/accountsApi';
import type { ExpenseOrder } from '@/types/expenseOrder';
import { LayoutTemplate } from 'lucide-react';
import { appToast } from '@/lib/appToast';
import AddExpenseOrderDialog, {
  type ExpenseTourCreateConfig,
} from '@/components/newcomponents/customui/orders/AddExpenseOrderDialog';
import { useGetFactoriesQuery } from '@/features/factories/factoriesApi';
import { resolveTourFactory } from '@/features/helpGuides/expenseTourCreateSeed';
import {
  ExpenseTourSnapshotProvider,
  useExpenseTourSnapshot,
} from '@/features/helpGuides/expenseTourSnapshot';
import {
  EXPENSE_TOUR_ORDER_ID,
  EXPENSE_TOUR_TEMPLATE_ID,
  EXPENSE_TOUR_TEMPLATE_NAME,
  isExpenseTourSnapshotOrderId,
} from '@/features/helpGuides/expenseTourSnapshotModel';
import {
  buildExpenseTourCreateConfig,
  buildExpenseTourTemplateCreateConfig,
  resolveTourExpenseAccount,
} from '@/features/helpGuides/expenseTourSnapshotSeed';
import { useAppSelector } from '@/app/hooks';
import ManageExpenseTemplatesDialog from '@/components/newcomponents/customui/orders/ManageExpenseTemplatesDialog';
import type { ExpenseTourTemplateCreateConfig } from '@/components/newcomponents/customui/orders/CreateEditExpenseTemplateDialog';
import ExpenseOrderDetailPanel from '@/components/newcomponents/customui/orders/ExpenseOrderDetailPanel';
import ExpenseOrdersOverviewPanel from '@/components/newcomponents/customui/orders/ExpenseOrdersOverviewPanel';
import ExpenseOrderNavigatorPanel from '@/components/newcomponents/customui/orders/ExpenseOrderNavigatorPanel';
import { useIsLgScreen } from '@/hooks/useIsLgScreen';
import { cn } from '@/lib/utils';
import { API_LIMITS } from '@/constants/apiLimits';
import { type ExpenseOrderSummaryStats } from './expenseOrdersOverviewData';
import { EO_STAGE_FILTER_OPTIONS } from '@/components/newcomponents/customui/orders/expenseOrderMilestones';
import { HELP_GUIDE_TOUR_ID } from '@/features/helpGuides/helpGuideTourIds';
import { useAutoHelpGuide } from '@/features/helpGuides/useAutoHelpGuide';
import {
  useCloseFiltersOnTourEvent,
  useOpenCreateExpenseOnTourEvent,
  useOpenManageExpenseTemplatesOnTourEvent,
  useCloseManageExpenseTemplatesOnTourEvent,
  useCloseCreateExpenseOnTourEvent,
  useOpenFiltersOnTourEvent,
  useTourSampleDetail,
} from '@/features/helpGuides/useTourPreview';
import { setPostTourSampleExplore } from '@/features/helpGuides/helpGuideSession';
import {
  clearExpenseOrderFilterParams,
  hasActiveListFilters,
  parseExpenseOrderParams,
  writeExpenseOrderParams,
  type ExpenseOrderUrlFilters,
} from './orderListUrlParams';
import {
  ORDER_HUB_PAGE_PARAMS,
  parseOrderHubPage,
} from './orderHubApiParams';
import {
  buildExpenseOrderHubFilterParams,
  buildExpenseOrderHubListParams,
} from './expenseOrderHubApiParams';
import { useOrderHubPageClamp } from './useOrderHubPageClamp';
import OrderHubOffPageSelectionBanner from '@/components/newcomponents/customui/orders/OrderHubOffPageSelectionBanner';
import { isOrderSelectedOffFilteredPage } from './orderHubSelection';

const ExpenseOrdersPageContent: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [selectedOrderId, setSelectedOrderId] = useState<number | null>(null);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [tourCreateOpen, setTourCreateOpen] = useState(false);
  const [manageTemplatesOpen, setManageTemplatesOpen] = useState(false);
  const [filtersPopoverOpen, setFiltersPopoverOpen] = useState(() =>
    hasActiveListFilters(new URLSearchParams(window.location.search), 'expense'),
  );
  const [searchInput, setSearchInput] = useState('');
  const isLgScreen = useIsLgScreen();
  const { data: accounts = [] } = useGetAccountsQuery({
    skip: 0,
    limit: API_LIMITS.ACCOUNTS_LIST_MAX,
  });
  const { data: factories = [] } = useGetFactoriesQuery({
    skip: 0,
    limit: API_LIMITS.STRICT_100,
  });
  const [deleteOrder] = useDeleteExpenseOrderMutation();

  const eoStatusOptions = EO_STAGE_FILTER_OPTIONS;

  const urlFilters = useMemo(
    () => parseExpenseOrderParams(searchParams, eoStatusOptions),
    [searchParams, eoStatusOptions],
  );

  const listPage = parseOrderHubPage(searchParams.get(ORDER_HUB_PAGE_PARAMS.expense));

  const {
    dateRange,
    statusFilters,
    accountFilter,
    categoryFilter,
    invoiceFilter,
    searchQuery,
    showCompleteOrders,
  } = urlFilters;

  const commitExpenseFilters = useCallback(
    (patch: Partial<ExpenseOrderUrlFilters & { page?: number }>) => {
      const { page: pagePatch, ...urlPatch } = patch;
      setSearchParams(
        (prev) => {
          const next = writeExpenseOrderParams(
            prev,
            { ...urlFilters, ...urlPatch },
            eoStatusOptions,
          );
          if (pagePatch != null) {
            if (pagePatch > 1) next.set(ORDER_HUB_PAGE_PARAMS.expense, String(pagePatch));
            else next.delete(ORDER_HUB_PAGE_PARAMS.expense);
          } else if (Object.keys(urlPatch).length > 0) {
            next.delete(ORDER_HUB_PAGE_PARAMS.expense);
          }
          return next;
        },
        { replace: true },
      );
    },
    [setSearchParams, urlFilters, eoStatusOptions],
  );

  const handleOverviewCategoryFilter = useCallback(
    (categoryKey: string) => {
      commitExpenseFilters({ categoryFilter: categoryKey });
    },
    [commitExpenseFilters],
  );

  useEffect(() => {
    setSearchInput(urlFilters.searchQuery);
  }, [urlFilters.searchQuery]);

  useEffect(() => {
    const id = window.setTimeout(() => {
      const trimmed = searchInput.trim();
      if (trimmed === urlFilters.searchQuery.trim()) return;
      commitExpenseFilters({ searchQuery: trimmed });
    }, 300);
    return () => window.clearTimeout(id);
  }, [searchInput, urlFilters.searchQuery, commitExpenseFilters]);

  const hubFilterParams = useMemo(
    () => buildExpenseOrderHubFilterParams(urlFilters),
    [urlFilters],
  );

  const listQueryParams = useMemo(
    () => buildExpenseOrderHubListParams(urlFilters, listPage),
    [urlFilters, listPage],
  );

  const {
    data: pageData,
    isLoading,
    isFetching,
  } = useGetExpenseOrdersPageQuery(listQueryParams);
  const { data: hubStats, isLoading: statsLoading } = useGetExpenseOrderHubStatsQuery(hubFilterParams);

  const orders = useMemo(() => pageData?.items ?? [], [pageData]);
  const ordersTotal = pageData?.total ?? 0;

  useOrderHubPageClamp(listPage, pageData?.total, ORDER_HUB_PAGE_PARAMS.expense, setSearchParams);

  const overviewStats = useMemo((): ExpenseOrderSummaryStats => {
    if (!hubStats) {
      return {
        totalCount: 0,
        totalValue: 0,
        openCount: 0,
        openValue: 0,
        notInvoicedCount: 0,
      };
    }
    return {
      totalCount: hubStats.total_count,
      totalValue: Number(hubStats.total_value),
      openCount: hubStats.open_count,
      openValue: Number(hubStats.open_value),
      notInvoicedCount: hubStats.not_invoiced_count,
    };
  }, [hubStats]);

  const selectedFromList = useMemo(
    () => orders.find((o) => o.id === selectedOrderId) ?? null,
    [orders, selectedOrderId],
  );
  const { data: selectedById, isError: selectedByIdError } = useGetExpenseOrderByIdQuery(selectedOrderId!, {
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
    tourId: HELP_GUIDE_TOUR_ID.expenseOrders,
    when: !isLoading,
  });

  const tourSample = useTourSampleDetail([HELP_GUIDE_TOUR_ID.expenseOrders]);
  const {
    state: tourSnapshot,
    seed: seedTourSnapshot,
    clear: clearTourSnapshot,
  } = useExpenseTourSnapshot();
  const { workspace, user } = useAppSelector((s) => s.auth);
  const tourWasActiveRef = useRef(false);
  const sampleOpenWasRef = useRef(false);

  const tourAccount = useMemo(() => resolveTourExpenseAccount(accounts), [accounts]);
  const tourFactory = useMemo(() => resolveTourFactory(factories), [factories]);

  const seedSnapshotIfNeeded = useCallback(() => {
    if (tourSnapshot.active) return;
    if (workspace?.id == null || user?.id == null) return;
    if (tourAccount == null || tourFactory == null) return;
    seedTourSnapshot({
      workspaceId: workspace.id,
      userId: user.id,
      userName: user.name ?? user.email ?? null,
      accountId: tourAccount.id,
      factoryId: tourFactory.id,
    });
  }, [tourSnapshot.active, workspace?.id, user, tourAccount, tourFactory, seedTourSnapshot]);
  useOpenCreateExpenseOnTourEvent(setTourCreateOpen);
  useOpenManageExpenseTemplatesOnTourEvent(setManageTemplatesOpen);
  useCloseManageExpenseTemplatesOnTourEvent(setManageTemplatesOpen);
  useCloseCreateExpenseOnTourEvent(setTourCreateOpen, setIsAddOpen);

  const tourCreateConfig = useMemo((): ExpenseTourCreateConfig | null => {
    if (!tourSample.tourActive || workspace?.id == null) return null;
    if (tourAccount == null || tourFactory == null) return null;
    return buildExpenseTourCreateConfig({
      workspaceId: workspace.id,
      accountId: tourAccount.id,
      factoryId: tourFactory.id,
    });
  }, [tourSample.tourActive, workspace?.id, tourAccount, tourFactory]);

  const tourTemplateCreateConfig = useMemo((): ExpenseTourTemplateCreateConfig | null => {
    if (!tourSample.tourActive || tourAccount == null || tourFactory == null) return null;
    return buildExpenseTourTemplateCreateConfig({
      accountId: tourAccount.id,
      factoryId: tourFactory.id,
    });
  }, [tourSample.tourActive, tourAccount, tourFactory]);

  const showSnapshotDetail = tourSample.sampleOpen && tourSnapshot.active;
  const snapshotOrder = showSnapshotDetail ? tourSnapshot.order : null;
  const detailOrder = snapshotOrder ?? selectedOrder;

  const openAddExpense = useCallback(() => {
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
      setManageTemplatesOpen(false);
    }
  }, [tourSample.tourActive]);
  useOpenFiltersOnTourEvent('eo-filters-bar', setFiltersPopoverOpen);
  useCloseFiltersOnTourEvent('eo-filters-bar', setFiltersPopoverOpen);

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
    if (
      !tourSample.tourActive &&
      !tourSample.postTourExplore &&
      parsed === EXPENSE_TOUR_ORDER_ID
    ) {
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

  const setSelectedOrder = useCallback(
    (orderId: number | null) => {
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
    },
    [setSearchParams],
  );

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
    appToast.success('Tour complete — explore the sample expense. Use Back when you are done.');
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
      setManageTemplatesOpen(false);
      if (typeof document !== 'undefined') {
        requestAnimationFrame(() => {
          const el = document.activeElement;
          if (el instanceof HTMLElement) el.blur();
        });
      }
      return;
    }

    setTourCreateOpen(false);
    setIsAddOpen(false);
    setManageTemplatesOpen(false);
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
    if (typeof document !== 'undefined') {
      requestAnimationFrame(() => {
        const el = document.activeElement;
        if (el instanceof HTMLElement) el.blur();
      });
    }
  }, [tourSample, clearTourSnapshot, setSearchParams]);

  useEffect(() => {
    if (tourSample.tourActive || tourSample.postTourExplore) return;
    if (!isExpenseTourSnapshotOrderId(selectedOrderId)) return;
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

  const closeSnapshotDetail = useCallback(() => {
    clearTourSnapshot();
    tourSample.closeSample();
    if (tourSample.postTourExplore) {
      setPostTourSampleExplore(false);
    }
  }, [clearTourSnapshot, tourSample]);

  const formatCurrency = (v: number | null | undefined) =>
    v != null
      ? new Intl.NumberFormat('en-US', {
          style: 'currency',
          currency: 'USD',
          minimumFractionDigits: 2,
        }).format(v)
      : '—';

  const accountName = (id: number | null) =>
    id ? accounts.find((a) => a.id === id)?.name ?? `#${id}` : '—';
  const formatDate = useFormatDateFromApi();

  const hasActiveFilters =
    dateRange.from != null ||
    dateRange.to != null ||
    statusFilters.length > 0 ||
    accountFilter !== 'all' ||
    categoryFilter !== 'all' ||
    invoiceFilter !== 'all' ||
    showCompleteOrders ||
    searchQuery.trim().length > 0;

  const clearFilters = () => {
    setSelectedOrderId(null);
    setFiltersPopoverOpen(false);
    setSearchParams(
      (prev) => {
        const next = clearExpenseOrderFilterParams(prev);
        next.delete('orderId');
        return next;
      },
      { replace: true },
    );
  };

  const handleDelete = async (o: ExpenseOrder) => {
    if (!window.confirm(`Delete expense order ${o.expense_number}?`)) return;
    try {
      await deleteOrder(o.id).unwrap();
      appToast.success('Expense order deleted');
      if (selectedOrderId === o.id) setSelectedOrder(null);
    } catch (err: unknown) {
      const e = err as { data?: { detail?: string } };
      appToast.error(e?.data?.detail || 'Failed to delete');
    }
  };

  const manageTemplatesButton = (
    <Button
      type="button"
      variant="outline"
      size="sm"
      onClick={() => setManageTemplatesOpen(true)}
      title="Templates"
      aria-label="Templates"
      className={cn('shrink-0 gap-1.5 border-border bg-background', appShellHeaderControlClass)}
      data-help-tour="expense.manage-templates"
    >
      <LayoutTemplate className="h-4 w-4" />
      Templates
    </Button>
  );

  return (
    <>
      <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
        <ExpenseOrdersPageHeader
          selectedOrderNumber={detailOrder?.expense_number ?? null}
          onClearSelection={() => {
            if (showSnapshotDetail) closeSnapshotDetail();
            else setSelectedOrder(null);
          }}
          searchInput={searchInput}
          onSearchInputChange={setSearchInput}
          onAdd={openAddExpense}
          headerToolbarLeading={manageTemplatesButton}
          headerToolbarExtras={
            <ExpenseOrderHeaderFilters
              open={filtersPopoverOpen}
              onOpenChange={setFiltersPopoverOpen}
              dateRange={dateRange}
              onDateRangeChange={(next) => commitExpenseFilters({ dateRange: next })}
              statusFilters={statusFilters}
              onStatusFiltersChange={(selectedIds) =>
                commitExpenseFilters({ statusFilters: selectedIds })
              }
              eoStatusOptions={eoStatusOptions}
              accountFilter={accountFilter}
              onAccountFilterChange={(value) => commitExpenseFilters({ accountFilter: value })}
              accounts={accounts}
              categoryFilter={categoryFilter}
              onCategoryFilterChange={(value) => commitExpenseFilters({ categoryFilter: value })}
              invoiceFilter={invoiceFilter}
              onInvoiceFilterChange={(value) => commitExpenseFilters({ invoiceFilter: value })}
              showCompleteOrders={showCompleteOrders}
              onShowCompleteOrdersChange={(value) =>
                commitExpenseFilters({ showCompleteOrders: value })
              }
              onClearFilters={clearFilters}
            />
          }
        />

        <div className="flex-1 min-h-0 flex overflow-hidden bg-background">
          <ExpenseOrderNavigatorPanel
            className={cn(
              (detailOrder != null || tourSample.sampleOpen) && 'max-lg:hidden',
              !isLgScreen && 'flex-1 border-r-0',
            )}
            orders={orders}
            ordersTotal={ordersTotal}
            listPage={listPage}
            isFetching={isFetching}
            onPageChange={(page) => commitExpenseFilters({ page })}
            selectedOrderId={selectedOrderId}
            offPageSelectedLabel={
              isOffFilteredPage && selectedOrder && !selectedOrder.is_tour_sample
                ? selectedOrder.expense_number
                : null
            }
            isLoading={isLoading}
            hasActiveFilters={hasActiveFilters}
            showCompleteOrders={showCompleteOrders}
            onShowCompleteOrdersChange={(value) =>
              commitExpenseFilters({ showCompleteOrders: value })
            }
            emptyHintNoOpen={!showCompleteOrders && !hasActiveFilters}
            onSelectOrder={(id) => {
              if (tourSample.postTourExplore) exitPostTourSampleExplore();
              tourSample.closeSample();
              setSelectedOrder(id);
            }}
            showSample={tourSample.tourActive || tourSample.postTourExplore}
            showTourSampleRow={tourSample.postTourExplore}
            hideRealOrders={tourSample.tourActive}
            sampleSelected={showSnapshotDetail}
            onSelectSample={() => {
              setSelectedOrder(null);
              seedSnapshotIfNeeded();
              tourSample.openSample();
            }}
            onDeleteOrder={handleDelete}
            onAddOrder={openAddExpense}
            accountName={accountName}
            formatCurrency={formatCurrency}
            formatDate={formatDate}
          />

          <div
            className={cn(
              'flex-1 min-w-0 min-h-0 overflow-hidden',
              !detailOrder && !tourSample.sampleOpen && 'max-lg:hidden',
            )}
          >
            {detailOrder ? (
              <div className="flex h-full min-h-0 flex-col overflow-hidden">
                {isOffFilteredPage && selectedOrder && !selectedOrder.is_tour_sample ? (
                  <OrderHubOffPageSelectionBanner orderLabel={selectedOrder.expense_number} />
                ) : null}
                <div className="min-h-0 flex-1 overflow-hidden">
                  <ExpenseOrderDetailPanel
                    order={detailOrder}
                    onClose={() => {
                      if (showSnapshotDetail) closeSnapshotDetail();
                      else setSelectedOrder(null);
                    }}
                    skipOrderRefetch={showSnapshotDetail || selectedFromList != null}
                    showCompleteOrders={showCompleteOrders}
                  />
                </div>
              </div>
            ) : isLgScreen ? (
              <ExpenseOrdersOverviewPanel
                stats={overviewStats}
                hubStats={hubStats}
                isLoading={isLoading || statsLoading}
                formatCurrency={formatCurrency}
                hideOrderLists={tourSample.tourActive}
                onSelectOrder={(id) => {
                  if (tourSample.postTourExplore) exitPostTourSampleExplore();
                  tourSample.closeSample();
                  setSelectedOrder(id);
                }}
                onCategoryFilter={handleOverviewCategoryFilter}
              />
            ) : null}
          </div>
        </div>
      </div>

      <AddExpenseOrderDialog
        open={isAddOpen || tourCreateOpen}
        onOpenChange={(next) => {
          if (tourCreateOpen) setTourCreateOpen(next);
          else setIsAddOpen(next);
        }}
        tourCreateConfig={tourCreateOpen ? tourCreateConfig : null}
        onSuccess={(order) => {
          setIsAddOpen(false);
          setTourCreateOpen(false);
          if (!isExpenseTourSnapshotOrderId(order.id)) {
            setSelectedOrder(order.id);
          }
        }}
      />

      <ManageExpenseTemplatesDialog
        open={manageTemplatesOpen}
        onOpenChange={setManageTemplatesOpen}
        tourManageMode={tourSample.tourActive}
        tourTemplatePreview={
          tourSample.tourActive && tourAccount != null && tourFactory != null
            ? {
                id: EXPENSE_TOUR_TEMPLATE_ID,
                template_name: EXPENSE_TOUR_TEMPLATE_NAME,
                description: tourTemplateCreateConfig?.description ?? null,
                account_id: tourAccount.id,
                expense_category: 'factory',
                cost_center_id: tourFactory.id,
                is_recurring: false,
                is_active: true,
              }
            : null
        }
        tourCreateConfig={tourTemplateCreateConfig}
      />
    </>
  );
};

const ExpenseOrdersPage: React.FC = () => (
  <ExpenseTourSnapshotProvider>
    <ExpenseOrdersPageContent />
  </ExpenseTourSnapshotProvider>
);

export default ExpenseOrdersPage;
