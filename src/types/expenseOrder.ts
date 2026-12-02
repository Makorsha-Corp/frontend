import type { OrderHubRecentSummary, ExpenseOrderFinancialSnapshot } from './orderHub';
import type { OrderTemplateItem } from './orderTemplate';

export interface ExpenseOrderItem {
  id: number;
  workspace_id: number;
  expense_order_id: number;
  line_number: number;
  description: string | null;
  quantity: number;
  unit: string | null;
  unit_price: number | null;
  line_subtotal: number | null;
  approved: boolean;
  notes: string | null;
}

export interface ExpenseOrder {
  id: number;
  workspace_id: number;
  expense_number: string;
  order_template_id: number | null;
  account_id: number | null;
  expense_category: string;
  cost_center_id: number | null;
  expense_date: string;
  due_date: string | null;
  subtotal: number;
  total_amount: number;
  invoice_id: number | null;
  required_approvals: number | null;
  description: string | null;
  production_batch_id?: number | null;
  created_by: number;
  created_at: string;
  updated_by: number | null;
  updated_at: string | null;
  items_updated_at: string | null;
  approved_by: number | null;
  approved_at: string | null;
  completed_by: number | null;
  completed_at: string | null;
  order_completed?: boolean;
  voided: boolean;
  void_note: string | null;
  voided_at: string | null;
  voided_by: number | null;
  is_tour_sample?: boolean;
}

/** `GET /expense-orders/tour-sample/` includes hidden template metadata for the help tour. */
export interface ExpenseTourSample extends ExpenseOrder {
  tour_template_id: number;
  tour_template_name: string;
  tour_template_items: OrderTemplateItem[];
}

export interface CreateExpenseOrderItem {
  description?: string | null;
  quantity?: number;
  unit?: string | null;
  unit_price?: number | null;
  notes?: string | null;
}

export interface CreateExpenseOrder {
  account_id?: number | null;
  expense_category: string;
  cost_center_id?: number | null;
  expense_date?: string | null;
  due_date?: string | null;
  description?: string | null;
  production_batch_id?: number | null;
  items?: CreateExpenseOrderItem[];
}

export interface CreateExpenseOrderFromTemplate {
  expense_date?: string | null;
  due_date?: string | null;
  description?: string | null;
}

export interface UpdateExpenseOrder {
  account_id?: number | null;
  expense_category?: string | null;
  cost_center_id?: number | null;
  expense_date?: string | null;
  due_date?: string | null;
  invoice_id?: number | null;
  required_approvals?: number | null;
  description?: string | null;
  production_batch_id?: number | null;
}

export interface UpdateExpenseOrderItem {
  description?: string | null;
  quantity?: number | null;
  unit?: string | null;
  unit_price?: number | null;
  approved?: boolean | null;
  notes?: string | null;
}

export interface ListExpenseOrdersParams {
  skip?: number;
  limit?: number;
  expense_category?: string;
  account_id?: number;
  invoice_id?: number;
}

export interface ListExpenseOrdersHubParams extends ListExpenseOrdersParams {
  date_from?: string;
  date_to?: string;
  status_ids?: number[];
  invoice_filter?: string;
  search?: string;
  exclude_complete?: boolean;
  exclude_voided?: boolean;
}

export interface ExpenseOrderListResponse {
  items: ExpenseOrder[];
  total: number;
  skip: number;
  limit: number;
  has_more: boolean;
}

export interface ExpenseOrderHubStatsResponse {
  total_count: number;
  total_value: number;
  open_count: number;
  open_value: number;
  not_invoiced_count: number;
  recent_orders?: OrderHubRecentSummary[];
  financial_snapshot?: ExpenseOrderFinancialSnapshot;
}

export interface ExpenseOrderApprover {
  id: number;
  workspace_id: number;
  expense_order_id: number;
  user_id: number;
  user_name: string | null;
  user_email: string | null;
  user_position: string | null;
  assigned_by: number | null;
  assigned_at: string;
  approved: boolean;
  approved_at: string | null;
}

export interface ExpenseApprovalSummary {
  approved_count: number;
  required: number;
  met: boolean;
}

export interface ExpenseOrderApproversList {
  approvers: ExpenseOrderApprover[];
  summary: ExpenseApprovalSummary;
}

export interface ExpenseOrderEventFieldChange {
  field: string;
  label: string;
  from_value?: string | null;
  to_value?: string | null;
}

export interface ExpenseOrderEventMetadata {
  changes?: ExpenseOrderEventFieldChange[];
  [key: string]: unknown;
}

export interface ExpenseOrderEvent {
  id: number;
  workspace_id: number;
  expense_order_id: number;
  event_type: string;
  description: string;
  metadata?: ExpenseOrderEventMetadata | null;
  performed_by: number | null;
  performer_name: string | null;
  created_at: string;
}
