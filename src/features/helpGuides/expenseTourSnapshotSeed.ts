import type { ExpenseTourCreateConfig } from '@/components/newcomponents/customui/orders/AddExpenseOrderDialog';
import type { ExpenseTourTemplateCreateConfig } from '@/components/newcomponents/customui/orders/CreateEditExpenseTemplateDialog';
import type { OrderTemplateItem } from '@/types/orderTemplate';
import {
  EXPENSE_TOUR_LINE,
  EXPENSE_TOUR_ORDER_DESCRIPTION,
  EXPENSE_TOUR_WATER_LINE,
  EXPENSE_TOUR_ACCOUNT_HINT,
  findByNameContains,
} from '@/features/helpGuides/expenseTourCreateSeed';
import { EXPENSE_TOUR_STORY } from '@/features/helpGuides/tourStoryCatalog';
import {
  EXPENSE_TOUR_ORDER_ID,
  EXPENSE_TOUR_TEMPLATE_ID,
  EXPENSE_TOUR_TEMPLATE_NAME,
} from '@/features/helpGuides/expenseTourSnapshotModel';

export function resolveTourExpenseAccount<T extends { id: number; name: string }>(
  accounts: readonly T[],
): T | undefined {
  if (accounts.length === 0) return undefined;
  return findByNameContains(accounts, EXPENSE_TOUR_ACCOUNT_HINT) ?? accounts[0];
}

export function buildExpenseTourTemplateItems(workspaceId: number): OrderTemplateItem[] {
  return [
    {
      id: -10,
      workspace_id: workspaceId,
      order_template_id: EXPENSE_TOUR_TEMPLATE_ID,
      line_number: 1,
      description: EXPENSE_TOUR_LINE.description,
      quantity: EXPENSE_TOUR_LINE.quantity,
      unit: EXPENSE_TOUR_LINE.unit,
      unit_price: EXPENSE_TOUR_LINE.unit_price,
      line_subtotal: EXPENSE_TOUR_LINE.quantity * EXPENSE_TOUR_LINE.unit_price,
      notes: null,
    },
    {
      id: -11,
      workspace_id: workspaceId,
      order_template_id: EXPENSE_TOUR_TEMPLATE_ID,
      line_number: 2,
      description: EXPENSE_TOUR_WATER_LINE.description,
      quantity: EXPENSE_TOUR_WATER_LINE.quantity,
      unit: EXPENSE_TOUR_WATER_LINE.unit,
      unit_price: EXPENSE_TOUR_WATER_LINE.unit_price,
      line_subtotal: EXPENSE_TOUR_WATER_LINE.quantity * EXPENSE_TOUR_WATER_LINE.unit_price,
      notes: null,
    },
  ];
}

export function buildExpenseTourCreateConfig(args: {
  workspaceId: number;
  accountId: number;
  factoryId: number;
}): ExpenseTourCreateConfig {
  const items = buildExpenseTourTemplateItems(args.workspaceId);
  return {
    tourEoId: EXPENSE_TOUR_ORDER_ID,
    tourTemplateId: EXPENSE_TOUR_TEMPLATE_ID,
    tourTemplateName: EXPENSE_TOUR_TEMPLATE_NAME,
    tourTemplateItems: items,
    accountId: args.accountId,
    factoryId: args.factoryId,
    orderDescription: EXPENSE_TOUR_ORDER_DESCRIPTION,
    factoryDisplayName: EXPENSE_TOUR_STORY.costCenterName,
  };
}

export function buildExpenseTourTemplateCreateConfig(args: {
  accountId: number;
  factoryId: number;
}): ExpenseTourTemplateCreateConfig {
  return {
    templateName: EXPENSE_TOUR_TEMPLATE_NAME,
    description: EXPENSE_TOUR_ORDER_DESCRIPTION,
    accountId: args.accountId,
    factoryId: args.factoryId,
    factoryDisplayName: EXPENSE_TOUR_STORY.costCenterName,
    lines: buildExpenseTourTemplateItems(0).map((line) => ({
      description: line.description ?? '',
      quantity: Number(line.quantity),
      unit: line.unit ?? 'month',
      unit_price: Number(line.unit_price ?? 0),
    })),
  };
}
