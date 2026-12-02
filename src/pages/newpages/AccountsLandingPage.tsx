import React, { useState, useMemo, useEffect, useCallback, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import AppShellHeader, {
  AppShellHeaderIconAction,
  appShellHeaderControlClass,
  appShellHeaderIconTileClass,
  appShellHeaderLeftGroupClass,
  appShellHeaderScopeSeparatorClass,
  appShellHeaderTitleClass,
} from '@/components/newcomponents/customui/AppShellHeader';
import { Breadcrumb, BreadcrumbItem, BreadcrumbList } from '@/components/ui/breadcrumb';
import { formatInvLabel } from '@/components/newcomponents/customui/accounts/invoiceDisplayUtils';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { useGetAccountsHubPageQuery, useDeleteAccountMutation } from '@/features/accounts/accountsApi';
import { useGetAccountInvoicesHubSummaryQuery } from '@/features/accountInvoices/accountInvoicesApi';
import type { Account, AccountHubRow, AccountsHubSection } from '@/types/account';
import {
  Building2,
  Search,
  Plus,
  Loader2,
  Pencil,
  Trash2,
  ArrowDownLeft,
  ArrowUpRight,
  LayoutDashboard,
  Settings2,
  ChevronLeft,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { ReferenceId } from '@/components/newcomponents/customui/ReferenceId';
import AddAccountDialog from '@/components/newcomponents/customui/AddAccountDialog';
import EditAccountDialog from '@/components/newcomponents/customui/EditAccountDialog';
import ManageAccountsDialog from '@/components/newcomponents/customui/ManageAccountsDialog';
import AccountsHubSectionCard from '@/components/newcomponents/customui/accounts/AccountsHubSectionCard';
import AccountHubRowCard from '@/components/newcomponents/customui/accounts/AccountHubRowCard';
import { appToast } from '@/lib/appToast';
import { API_LIMITS } from '@/constants/apiLimits';
import { resolveClampedPage } from '@/pages/newpages/orders/orderHubApiParams';
import ListPagePagination from '@/components/newcomponents/customui/ListPagePagination';
import { HELP_GUIDE_TOUR_ID } from '@/features/helpGuides/helpGuideTourIds';
import { useAutoHelpGuide } from '@/features/helpGuides/useAutoHelpGuide';
import {
  useOpenCreateAccountOnTourEvent,
  useTourSampleDetail,
} from '@/features/helpGuides/useTourPreview';
import {
  AccountTourSnapshotProvider,
  useAccountTourSnapshot,
} from '@/features/helpGuides/accountTourSnapshot';
import { isAccountTourSnapshotAccountId } from '@/features/helpGuides/accountTourSnapshotModel';
import {
  HELP_GUIDE_SAMPLE_ROW_ATTR,
  HELP_GUIDE_TOUR_ACCOUNT_SAMPLE_ROW_CLICK_EVENT,
} from '@/features/helpGuides/helpGuideSession';
import AccountTourSampleHubRow from '@/components/newcomponents/customui/helpGuides/AccountTourSampleHubRow';
import AccountTourWorkspace from '@/components/newcomponents/customui/helpGuides/AccountTourWorkspace';
import HelpGuidePageReplayButton from '@/components/newcomponents/customui/helpGuides/HelpGuidePageReplayButton';
import { useAppSelector } from '@/app/hooks';

const SECTION_CONFIG = [
  { path: 'overview', label: 'Overview', icon: LayoutDashboard, kind: 'all_accounts' as const },
  { path: 'payable', label: 'Payable', icon: ArrowDownLeft, kind: 'open_payable' as const },
  { path: 'receivable', label: 'Receivable', icon: ArrowUpRight, kind: 'open_receivable' as const },
] as const;

export type AccountsHubSectionPath = (typeof SECTION_CONFIG)[number]['path'];

const hubSectionFromPath = (path: AccountsHubSectionPath): AccountsHubSection => path;

const hubSwapTransition = { duration: 0.2, ease: [0.4, 0, 0.2, 1] } as const;

const hubContentMotion = {
  initial: { opacity: 0 },
  animate: { opacity: 1 },
  exit: { opacity: 0 },
  transition: hubSwapTransition,
} as const;

const AccountsLandingPageInner: React.FC<{ initialSection?: AccountsHubSectionPath }> = ({
  initialSection,
}) => {
  const { t } = useTranslation('accounts');
  const [selectedSection, setSelectedSection] = useState<AccountsHubSectionPath>(
    initialSection ?? 'overview'
  );

  useEffect(() => {
    if (initialSection) setSelectedSection(initialSection);
  }, [initialSection]);

  const [searchQuery, setSearchQuery] = useState('');
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isManageAccountsOpen, setIsManageAccountsOpen] = useState(false);
  const [editingAccount, setEditingAccount] = useState<AccountHubRow | null>(null);
  const [accountPage, setAccountPage] = useState(1);
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const navigate = useNavigate();
  const { workspace, user } = useAppSelector((s) => s.auth);

  const tourSample = useTourSampleDetail([HELP_GUIDE_TOUR_ID.accounts]);
  const {
    state: tourSnapshot,
    seed: seedTourSnapshot,
    registerFakeAccount,
    openWorkspace,
    selectInvoice: selectTourInvoice,
    clear: clearTourSnapshot,
  } = useAccountTourSnapshot();

  useOpenCreateAccountOnTourEvent(setIsAddDialogOpen);

  useEffect(() => {
    if (!tourSample.tourActive) {
      setIsAddDialogOpen(false);
    }
  }, [tourSample.tourActive]);

  useEffect(() => {
    if (!tourSample.tourActive) return;
    if (tourSnapshot.active) return;
    if (workspace?.id == null || user?.id == null) return;
    seedTourSnapshot({
      workspaceId: workspace.id,
      userId: user.id,
      userName: user.name ?? user.email ?? null,
    });
  }, [tourSample.tourActive, tourSnapshot.active, workspace?.id, user, seedTourSnapshot]);

  const tourWasActiveRef = useRef(false);
  useEffect(() => {
    if (!tourSample.tourActive && tourWasActiveRef.current && !tourSample.postTourExplore) {
      clearTourSnapshot();
    }
    tourWasActiveRef.current = tourSample.tourActive;
  }, [tourSample.tourActive, tourSample.postTourExplore, clearTourSnapshot]);

  useEffect(() => {
    if (!tourSample.tourActive && !tourSample.postTourExplore) return;
    if (tourSample.sampleOpen) openWorkspace();
  }, [tourSample.sampleOpen, tourSample.tourActive, tourSample.postTourExplore, openWorkspace]);

  const showTourWorkspace =
    (tourSample.tourActive || tourSample.postTourExplore) && tourSnapshot.workspaceOpen;
  const showTourHubRow = tourSnapshot.hubAccountVisible && tourSnapshot.account != null;

  const [tourHubAccountSelected, setTourHubAccountSelected] = useState(false);

  useEffect(() => {
    const onSampleRowSelect = () => setTourHubAccountSelected(true);
    window.addEventListener(HELP_GUIDE_TOUR_ACCOUNT_SAMPLE_ROW_CLICK_EVENT, onSampleRowSelect);
    return () =>
      window.removeEventListener(HELP_GUIDE_TOUR_ACCOUNT_SAMPLE_ROW_CLICK_EVENT, onSampleRowSelect);
  }, []);

  useEffect(() => {
    if (!tourSample.tourActive && !tourSample.postTourExplore) {
      setTourHubAccountSelected(false);
    }
  }, [tourSample.tourActive, tourSample.postTourExplore]);

  const hideSectionKpis =
    showTourWorkspace ||
    (tourSample.tourActive && tourHubAccountSelected) ||
    (tourSample.postTourExplore && tourSnapshot.workspaceOpen);

  const closeTourWorkspace = useCallback(() => {
    if (tourSample.postTourExplore) return;
    clearTourSnapshot();
    tourSample.closeSample();
  }, [clearTourSnapshot, tourSample]);

  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedSearch(searchQuery), 300);
    return () => window.clearTimeout(timer);
  }, [searchQuery]);

  const activeConfig = SECTION_CONFIG.find((s) => s.path === selectedSection)!;
  const isAllAccounts = activeConfig.kind === 'all_accounts';
  const isOpenReceivable = activeConfig.kind === 'open_receivable';
  const isOpenPayable = activeConfig.kind === 'open_payable';
  const hubSection = hubSectionFromPath(selectedSection);
  const hubPageSize = API_LIMITS.ACCOUNTS_HUB_PAGE_SIZE;

  useEffect(() => {
    setAccountPage(1);
  }, [selectedSection, debouncedSearch]);

  const { data: hubSummary } = useGetAccountInvoicesHubSummaryQuery();

  const {
    data: hubPage,
    isLoading,
    isFetching,
    error,
  } = useGetAccountsHubPageQuery({
    section: hubSection,
    search: debouncedSearch || undefined,
    skip: (accountPage - 1) * hubPageSize,
    limit: hubPageSize,
  });

  const accountsRowsForTable = hubPage?.items ?? [];
  const accountsTotal = hubPage?.total ?? 0;

  useAutoHelpGuide({
    tourId: HELP_GUIDE_TOUR_ID.accounts,
    when: !isLoading,
  });

  useEffect(() => {
    const clamped = resolveClampedPage(accountPage, hubPage?.total, hubPageSize);
    if (clamped !== null) setAccountPage(clamped);
  }, [accountPage, hubPage?.total, hubPageSize]);

  const payableSectionMetrics = useMemo(
    () => ({
      outstanding: hubSummary?.payable.outstandingTotal ?? 0,
      openInvoiceCount: hubSummary?.payable.openCount ?? 0,
      overdueCount: hubSummary?.payable.overdueCount ?? 0,
      accountsInList: hubSummary?.payable.accountsWithOpenCount ?? 0,
    }),
    [hubSummary]
  );

  const receivableSectionMetrics = useMemo(
    () => ({
      outstanding: hubSummary?.receivable.outstandingTotal ?? 0,
      openInvoiceCount: hubSummary?.receivable.openCount ?? 0,
      overdueCount: hubSummary?.receivable.overdueCount ?? 0,
      accountsInList: hubSummary?.receivable.accountsWithOpenCount ?? 0,
    }),
    [hubSummary]
  );

  const overviewPopulationMetrics = useMemo(() => {
    const total = hubSummary?.totalActiveAccounts ?? 0;
    const withAnyOpen = hubSummary?.accountsWithAnyOpenBalance ?? 0;
    return {
      withOpenPayable: hubSummary?.payable.accountsWithOpenCount ?? 0,
      withOpenReceivable: hubSummary?.receivable.accountsWithOpenCount ?? 0,
      withNoOpenBalance: Math.max(0, total - withAnyOpen),
      totalAccounts: total,
    };
  }, [hubSummary]);

  const searchPlaceholder = isAllAccounts
    ? t('searchAccountsPlaceholder')
    : t('searchSectionPlaceholder', {
        section: isOpenReceivable ? t('sectionReceivable') : t('sectionPayable'),
      });

  const [deleteAccount, { isLoading: isDeleting }] = useDeleteAccountMutation();

  const handleSectionSelect = (path: AccountsHubSectionPath) => {
    setSelectedSection(path);
    navigate(`/accounts/${path}`, { replace: true });
  };

  const handleEdit = (account: AccountHubRow) => setEditingAccount(account);
  const handleView = (account: AccountHubRow) =>
    navigate(`/accounts/${account.id}`, { state: { fromSection: selectedSection } });
  const handleDelete = async (account: AccountHubRow) => {
    if (isAccountTourSnapshotAccountId(account.id)) return;
    if (!window.confirm(`Deactivate "${account.name}"? This is a soft delete.`)) return;
    try {
      await deleteAccount(account.id).unwrap();
      appToast.success(`Account "${account.name}" has been deactivated`);
    } catch (err: unknown) {
      const e = err as { data?: { detail?: string } };
      appToast.error(e?.data?.detail || 'Failed to deactivate account');
    }
  };

  const formatCurrency = (value: number) =>
    new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 2 }).format(value);

  const getRollup = (account: AccountHubRow) => account.openBalance;

  const formatOpenBalancesSummary = (account: AccountHubRow) => {
    const rollup = getRollup(account);
    const parts: string[] = [];
    if (rollup.payableOutstanding > 0) parts.push(`Pay ${formatCurrency(rollup.payableOutstanding)}`);
    if (rollup.receivableOutstanding > 0) parts.push(`Recv ${formatCurrency(rollup.receivableOutstanding)}`);
    return parts.length > 0 ? parts.join(' · ') : '-';
  };

  const renderAccountTags = (acc: Account) => {
    const tags = acc.account_tags ?? [];
    if (tags.length === 0) return <span className="text-muted-foreground">-</span>;
    return (
      <div className="flex flex-wrap gap-1">
        {tags.map((tag) => (
          <span
            key={tag.id}
            className="rounded px-1.5 py-0.5 text-[11px] font-medium"
            style={{
              backgroundColor: tag.color ? `${tag.color}20` : undefined,
              color: tag.color || undefined,
            }}
          >
            {tag.name}
          </span>
        ))}
      </div>
    );
  };

  const getContactSummary = (acc: AccountHubRow) => acc.primary_contact_person || acc.primary_email || acc.primary_phone || '-';
  const getAddressSummary = (acc: AccountHubRow) => [acc.address, acc.city, acc.country].filter(Boolean).join(', ') || '-';

  const showAccountsPager = !isLoading && !error && accountsTotal > 0;

  const emptyFiltered =
    !isLoading &&
    !error &&
    overviewPopulationMetrics.totalAccounts > 0 &&
    accountsTotal === 0 &&
    (isOpenReceivable || isOpenPayable);

  const tableVariant = isAllAccounts ? 'overview' : isOpenPayable ? 'payable' : 'receivable';

  const tourWorkspaceAccount = tourSnapshot.account;
  const tourWorkspaceInvoice =
    tourSnapshot.selectedInvoiceId != null
      ? tourSnapshot.invoices.find((inv) => inv.id === tourSnapshot.selectedInvoiceId)
      : null;

  return (
    <>
      <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
        {showTourWorkspace && tourWorkspaceAccount ? (
          <AppShellHeader sticky>
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className={cn(appShellHeaderLeftGroupClass, 'min-w-0 flex-1')}>
                <div className={appShellHeaderIconTileClass}>
                  <Building2 className="h-5 w-5 text-brand-primary" />
                </div>
                <h1 className={appShellHeaderTitleClass}>
                  <button
                    type="button"
                    onClick={closeTourWorkspace}
                    className="hover:text-brand-primary transition-colors"
                  >
                    {t('title')}
                  </button>
                </h1>
                <div className={appShellHeaderScopeSeparatorClass} aria-hidden />
                <Breadcrumb className="min-w-0">
                  <BreadcrumbList className="items-center text-card-foreground dark:text-foreground">
                    <BreadcrumbItem className="max-w-[min(280px,50vw)] min-w-0">
                      <button
                        type="button"
                        onClick={closeTourWorkspace}
                        className="inline-flex h-7 max-w-[min(280px,50vw)] min-w-0 items-center gap-0.5 rounded-md text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        aria-label={`Back to accounts from ${tourWorkspaceAccount.name}`}
                      >
                        <ChevronLeft className="h-4 w-4 shrink-0" />
                        <span className="truncate px-0.5 text-[15px] font-medium text-card-foreground dark:text-foreground">
                          {tourWorkspaceAccount.name}
                        </span>
                      </button>
                    </BreadcrumbItem>
                  </BreadcrumbList>
                </Breadcrumb>
                {tourWorkspaceInvoice ? (
                  <>
                    <div className={appShellHeaderScopeSeparatorClass} aria-hidden />
                    <Breadcrumb className="min-w-0">
                      <BreadcrumbList className="items-center text-card-foreground dark:text-foreground">
                        <BreadcrumbItem className="max-w-[min(280px,50vw)] min-w-0">
                          <button
                            type="button"
                            onClick={() => selectTourInvoice(null)}
                            className="inline-flex h-7 max-w-[min(280px,50vw)] min-w-0 items-center gap-0.5 rounded-md text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            aria-label="Back to invoices"
                          >
                            <ChevronLeft className="h-4 w-4 shrink-0" />
                            <span
                              className="truncate px-0.5 text-[15px] font-medium text-card-foreground dark:text-foreground"
                              data-testid="account-invoice-header-label"
                            >
                              {formatInvLabel(tourWorkspaceInvoice)}
                            </span>
                          </button>
                        </BreadcrumbItem>
                      </BreadcrumbList>
                    </Breadcrumb>
                  </>
                ) : null}
              </div>
              <div className="flex shrink-0 flex-wrap items-center gap-2">
                <Button
                  variant="outline"
                  disabled
                  className={appShellHeaderControlClass}
                  data-testid="account-open-details-dialog"
                >
                  {t('accountDetails')}
                </Button>
              </div>
            </div>
          </AppShellHeader>
        ) : (
          <AppShellHeader>
            <div className="flex items-center justify-between gap-2">
              <div className={`${appShellHeaderLeftGroupClass} min-w-0 flex-1`}>
                <div className={appShellHeaderIconTileClass}>
                  <Building2 className="h-5 w-5 text-brand-primary" />
                </div>
                <h1 className={appShellHeaderTitleClass}>{t('title')}</h1>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <HelpGuidePageReplayButton tourId={HELP_GUIDE_TOUR_ID.accounts} compact />
                <AppShellHeaderIconAction
                  icon={Settings2}
                  variant="outline"
                  onClick={() => setIsManageAccountsOpen(true)}
                  ariaLabel="Manage accounts"
                />
                <AppShellHeaderIconAction
                  icon={Plus}
                  onClick={() => setIsAddDialogOpen(true)}
                  ariaLabel="Add account"
                  data-help-tour="accounts.header-add"
                />
                <Button
                  variant="outline"
                  onClick={() => setIsManageAccountsOpen(true)}
                  className={`hidden lg:inline-flex ${appShellHeaderControlClass}`}
                >
                  {t('manageAccounts')}
                </Button>
                <Button
                  onClick={() => setIsAddDialogOpen(true)}
                  className={`hidden lg:inline-flex ${appShellHeaderControlClass} bg-brand-primary hover:bg-brand-primary-hover shadow-sm`}
                  data-help-tour="accounts.header-add"
                >
                  <Plus className="mr-2 h-4 w-4" />
                  {t('addAccount')}
                </Button>
              </div>
            </div>
          </AppShellHeader>
        )}

        <div
          className={cn(
            'flex min-h-0 flex-1 flex-col overflow-hidden bg-background',
            showTourWorkspace ? 'gap-0 p-0' : cn('p-4 lg:p-8', hideSectionKpis ? 'gap-0' : 'gap-4 lg:gap-6'),
          )}
        >
          <motion.div
            data-help-tour="accounts.hub-sections"
            role="tablist"
            aria-label="Accounts sections"
            aria-hidden={hideSectionKpis}
            initial={false}
            animate={
              hideSectionKpis
                ? { opacity: 0, maxHeight: 0, marginBottom: 0 }
                : { opacity: 1, maxHeight: 320, marginBottom: 0 }
            }
            transition={hubSwapTransition}
            className="shrink-0 overflow-hidden"
            style={{ pointerEvents: hideSectionKpis ? 'none' : undefined }}
          >
            <div className="grid grid-cols-3 items-stretch gap-2 lg:gap-4">
            <AccountsHubSectionCard
              title="All accounts"
              compactTitle="All"
              icon={LayoutDashboard}
              iconContainerClassName="bg-muted"
              iconClassName="text-muted-foreground"
              tintClassName="bg-muted/[0.15] dark:bg-muted/[0.25]"
              value={overviewPopulationMetrics.totalAccounts}
              subtitle="Full catalog · search applies"
              compactSubtitle="Catalog"
              details={[
                { label: 'With open payable', value: overviewPopulationMetrics.withOpenPayable },
                { label: 'With open receivable', value: overviewPopulationMetrics.withOpenReceivable },
                { label: 'No open balance', value: overviewPopulationMetrics.withNoOpenBalance },
              ]}
              selected={selectedSection === 'overview'}
              onClick={() => handleSectionSelect('overview')}
            />
            <AccountsHubSectionCard
              title={t('payablesTitle')}
              compactTitle="Payable"
              icon={ArrowDownLeft}
              iconContainerClassName="bg-amber-500/10"
              iconClassName="text-amber-600 dark:text-amber-400"
              tintClassName="bg-amber-500/[0.03] dark:bg-amber-500/[0.06]"
              value={formatCurrency(payableSectionMetrics.outstanding)}
              subtitle={t('payablesSubtitle')}
              compactSubtitle="Open payables"
              details={[
                { label: 'Accounts in list', value: payableSectionMetrics.accountsInList },
                { label: 'Open invoices', value: payableSectionMetrics.openInvoiceCount },
                { label: 'Overdue', value: payableSectionMetrics.overdueCount },
              ]}
              selected={selectedSection === 'payable'}
              onClick={() => handleSectionSelect('payable')}
            />
            <AccountsHubSectionCard
              title={t('receivablesTitle')}
              compactTitle="Receivable"
              icon={ArrowUpRight}
              iconContainerClassName="bg-emerald-500/10"
              iconClassName="text-emerald-600 dark:text-emerald-400"
              tintClassName="bg-emerald-500/[0.03] dark:bg-emerald-500/[0.06]"
              value={formatCurrency(receivableSectionMetrics.outstanding)}
              subtitle={t('receivablesSubtitle')}
              compactSubtitle="Open receivables"
              details={[
                { label: 'Accounts in list', value: receivableSectionMetrics.accountsInList },
                { label: 'Open invoices', value: receivableSectionMetrics.openInvoiceCount },
                { label: 'Overdue', value: receivableSectionMetrics.overdueCount },
              ]}
              selected={selectedSection === 'receivable'}
              onClick={() => handleSectionSelect('receivable')}
            />
            </div>
          </motion.div>

          <div className="flex min-h-0 min-w-0 flex-1 flex-col">
            <AnimatePresence mode="wait" initial={false}>
              {showTourWorkspace ? (
                <motion.div
                  key="tour-workspace"
                  className="flex min-h-0 min-w-0 flex-1 flex-col"
                  {...hubContentMotion}
                >
                  <AccountTourWorkspace />
                </motion.div>
              ) : (
                <motion.div
                  key="hub-list"
                  className="flex min-h-0 min-w-0 flex-1 flex-col"
                  {...hubContentMotion}
                >
                <Card className="flex min-h-0 flex-1 flex-col overflow-hidden border-border bg-card shadow-sm">
                  <CardContent className="flex min-h-0 flex-1 flex-col overflow-hidden p-0">
                    <div className="flex shrink-0 border-b border-border px-4 py-3">
                      <div className="relative w-full min-w-0 lg:ml-auto lg:w-[240px]">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
                        <Input
                          type="text"
                          placeholder={searchPlaceholder}
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          className="h-9 w-full pl-10"
                        />
                      </div>
                    </div>

                    <div className="min-h-0 flex-1 overflow-y-auto">
                      {isLoading ? (
                        <div className="flex min-h-full items-center justify-center py-16">
                          <Loader2 className="h-12 w-12 animate-spin text-brand-primary" />
                        </div>
                      ) : error ? (
                        <div className="flex min-h-full items-center justify-center py-16 text-center text-destructive">
                          {t('loadAccountsFailed')}
                        </div>
                      ) : overviewPopulationMetrics.totalAccounts === 0 && !showTourHubRow ? (
                        <div className="flex min-h-full flex-col items-center justify-center px-4 py-16 text-center">
                          <div className="mb-4 inline-flex h-20 w-20 items-center justify-center rounded-full bg-brand-primary/10">
                            <Building2 className="h-10 w-10 text-brand-primary" />
                          </div>
                          <h3 className="mb-2 text-lg font-semibold text-card-foreground">
                            {t('noAccountsYet')}
                          </h3>
                          <p className="mb-4 text-muted-foreground">{t('addFirstAccount')}</p>
                          <Button
                            onClick={() => setIsAddDialogOpen(true)}
                            className="bg-brand-primary hover:bg-brand-primary-hover"
                          >
                            <Plus className="mr-2 h-4 w-4" />
                            {t('addAccount')}
                          </Button>
                        </div>
                      ) : emptyFiltered ? (
                        <div className="flex min-h-full flex-col items-center justify-center px-4 py-16 text-center">
                          <h3 className="mb-2 text-lg font-semibold text-card-foreground">
                            {t('noAccountsInView')}
                          </h3>
                          <p className="mx-auto max-w-lg text-sm text-muted-foreground">
                            {t('noOpenInvoicesInView', {
                              balanceType: isOpenReceivable
                                ? t('balanceTypeReceivable')
                                : t('balanceTypePayable'),
                            })}
                          </p>
                        </div>
                      ) : (
                        <>
                          <div className="space-y-2 p-3 lg:hidden">
                            {showTourHubRow && tourSnapshot.account ? (
                              <div
                                data-help-tour={HELP_GUIDE_SAMPLE_ROW_ATTR}
                                onClick={() => {
                                  openWorkspace();
                                  window.dispatchEvent(
                                    new CustomEvent(HELP_GUIDE_TOUR_ACCOUNT_SAMPLE_ROW_CLICK_EVENT),
                                  );
                                }}
                                onKeyDown={undefined}
                                role="presentation"
                              >
                                <AccountHubRowCard
                                  account={tourSnapshot.account}
                                  variant={tableVariant}
                                  onView={() => openWorkspace()}
                                  formatCurrency={formatCurrency}
                                />
                              </div>
                            ) : null}
                            {accountsRowsForTable.map((acc) => (
                              <AccountHubRowCard
                                key={acc.id}
                                account={acc}
                                variant={tableVariant}
                                onView={handleView}
                                formatCurrency={formatCurrency}
                              />
                            ))}
                          </div>
                          <div className="hidden lg:block">
                            <Table>
                              <TableHeader className="sticky top-0 z-10 bg-card">
                                <TableRow className="bg-muted/50">
                                  <TableHead className="w-[60px]">ID</TableHead>
                                  <TableHead>{t('columnName')}</TableHead>
                                  <TableHead>{t('columnCode')}</TableHead>
                                  <TableHead>{t('columnContactDetails')}</TableHead>
                                  <TableHead>{t('columnAddress')}</TableHead>
                                  {isAllAccounts ? (
                                    <>
                                      <TableHead>{t('columnTags')}</TableHead>
                                      <TableHead>{t('columnOpenBalances')}</TableHead>
                                    </>
                                  ) : null}
                                  {isOpenPayable ? (
                                    <>
                                      <TableHead className="text-right">{t('columnOpenPayable')}</TableHead>
                                      <TableHead className="text-right">{t('columnOpenInvoices')}</TableHead>
                                    </>
                                  ) : null}
                                  {isOpenReceivable ? (
                                    <>
                                      <TableHead className="text-right">{t('columnOpenReceivable')}</TableHead>
                                      <TableHead className="text-right">{t('columnOpenInvoices')}</TableHead>
                                    </>
                                  ) : null}
                                  <TableHead className="w-[100px] text-right">{t('columnActions')}</TableHead>
                                </TableRow>
                              </TableHeader>
                              <TableBody>
                                {showTourHubRow && tourSnapshot.account ? (
                                  <AccountTourSampleHubRow
                                    account={tourSnapshot.account}
                                    variant={tableVariant}
                                    formatCurrency={formatCurrency}
                                    onOpenWorkspace={openWorkspace}
                                  />
                                ) : null}
                                {accountsRowsForTable.map((acc) => {
                                  const rollup = getRollup(acc);
                                  return (
                                    <TableRow
                                      key={acc.id}
                                      className="cursor-pointer hover:bg-muted/30"
                                      onClick={() => handleView(acc)}
                                    >
                                      <TableCell>
                                        <ReferenceId size="sm">{acc.id}</ReferenceId>
                                      </TableCell>
                                      <TableCell className="font-medium">{acc.name}</TableCell>
                                      <TableCell className="text-muted-foreground">{acc.account_code || '-'}</TableCell>
                                      <TableCell>{getContactSummary(acc)}</TableCell>
                                      <TableCell>{getAddressSummary(acc)}</TableCell>
                                      {isAllAccounts ? (
                                        <>
                                          <TableCell>{renderAccountTags(acc)}</TableCell>
                                          <TableCell className="text-sm tabular-nums">
                                            {formatOpenBalancesSummary(acc)}
                                          </TableCell>
                                        </>
                                      ) : null}
                                      {isOpenPayable ? (
                                        <>
                                          <TableCell className="text-right tabular-nums">
                                            {rollup.payableOutstanding > 0
                                              ? formatCurrency(rollup.payableOutstanding)
                                              : '-'}
                                          </TableCell>
                                          <TableCell className="text-right tabular-nums">
                                            {rollup.openPayableCount > 0 ? rollup.openPayableCount : '-'}
                                          </TableCell>
                                        </>
                                      ) : null}
                                      {isOpenReceivable ? (
                                        <>
                                          <TableCell className="text-right tabular-nums">
                                            {rollup.receivableOutstanding > 0
                                              ? formatCurrency(rollup.receivableOutstanding)
                                              : '-'}
                                          </TableCell>
                                          <TableCell className="text-right tabular-nums">
                                            {rollup.openReceivableCount > 0 ? rollup.openReceivableCount : '-'}
                                          </TableCell>
                                        </>
                                      ) : null}
                                      <TableCell className="text-right" onClick={(e) => e.stopPropagation()}>
                                        <TooltipProvider>
                                          <Tooltip>
                                            <TooltipTrigger asChild>
                                              <Button
                                                variant="ghost"
                                                size="sm"
                                                className="mr-1 h-8 w-8 p-0 text-brand-primary hover:bg-brand-primary/10"
                                                onClick={() => handleEdit(acc)}
                                              >
                                                <Pencil className="h-4 w-4" />
                                              </Button>
                                            </TooltipTrigger>
                                            <TooltipContent>{t('editAccount')}</TooltipContent>
                                          </Tooltip>
                                          <Tooltip>
                                            <TooltipTrigger asChild>
                                              <Button
                                                variant="ghost"
                                                size="sm"
                                                className="h-8 w-8 p-0 text-destructive hover:bg-destructive/10"
                                                onClick={() => handleDelete(acc)}
                                                disabled={isDeleting}
                                              >
                                                <Trash2 className="h-4 w-4" />
                                              </Button>
                                            </TooltipTrigger>
                                            <TooltipContent>{t('deactivateAccount')}</TooltipContent>
                                          </Tooltip>
                                        </TooltipProvider>
                                      </TableCell>
                                    </TableRow>
                                  );
                                })}
                              </TableBody>
                            </Table>
                          </div>
                        </>
                      )}
                    </div>
                    {showAccountsPager && accountsTotal > hubPageSize ? (
                      <ListPagePagination
                        page={accountPage}
                        total={accountsTotal}
                        pageSize={hubPageSize}
                        isFetching={isFetching}
                        onPageChange={setAccountPage}
                      />
                    ) : null}
                  </CardContent>
                </Card>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      <AddAccountDialog
        open={isAddDialogOpen}
        onOpenChange={setIsAddDialogOpen}
        tourCreateMode={tourSample.tourActive}
        onTourFakeSaved={registerFakeAccount}
      />
      <EditAccountDialog
        open={!!editingAccount}
        onOpenChange={(open) => !open && setEditingAccount(null)}
        account={editingAccount}
      />
      <ManageAccountsDialog open={isManageAccountsOpen} onOpenChange={setIsManageAccountsOpen} />
    </>
  );
};

const AccountsLandingPage: React.FC<{ initialSection?: AccountsHubSectionPath }> = (props) => (
  <AccountTourSnapshotProvider>
    <AccountsLandingPageInner {...props} />
  </AccountTourSnapshotProvider>
);

export default AccountsLandingPage;
