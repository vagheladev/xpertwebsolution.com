/**
 * Phase 3 - Module 5: Revenue, Packages, Subscriptions & Invoicing Type Definitions
 */

export type PackageBillingCycle = 'annual' | 'monthly' | 'quarterly' | 'one_time';

export type SubscriptionStatus = 'active' | 'expiring_soon' | 'expired' | 'suspended';

export type InvoiceType = 'proforma' | 'tax_invoice';

export type InvoicePaymentStatus = 'unpaid' | 'partially_paid' | 'paid' | 'refunded';

export type TransactionGateway = 'bank_transfer' | 'upi' | 'razorpay' | 'stripe' | 'manual';

export interface ServicePackage {
  id: number;
  package_id: string;
  name: string;
  category: string; // 'hosting' | 'ai_services' | 'amc' | 'custom'
  tagline?: string | null;
  price: number;
  original_price?: number | null;
  currency: string;
  billing_cycle: PackageBillingCycle;
  badge?: string | null;
  popular: boolean;
  features: string[];
  specifications?: Record<string, any> | null;
  display_order: number;
  is_active: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface ClientSubscription {
  id: number;
  client_name: string;
  company_name?: string | null;
  client_email: string;
  client_phone: string;
  domain_or_url: string;
  package_id?: number | null;
  package_name: string;
  billing_cycle: PackageBillingCycle;
  amount: number;
  currency: string;
  start_date: string;
  expiry_date: string;
  auto_renew: boolean;
  billing_status: SubscriptionStatus;
  last_reminder_sent?: string | null;
  reminders_sent_count: number;
  notes?: string | null;
  created_at?: string;
  updated_at?: string;
}

export interface InvoiceItem {
  id?: number;
  invoice_id?: number;
  description: string;
  period?: string | null;
  quantity: number;
  unit_price: number;
  amount: number;
}

export interface Invoice {
  id: number;
  invoice_type: InvoiceType;
  invoice_number: string;
  proforma_ref?: string | null;
  subscription_id?: number | null;
  lead_id?: number | null;
  project_id?: number | null;
  client_name: string;
  client_company?: string | null;
  client_email: string;
  client_phone?: string | null;
  client_address?: string | null;
  client_gstin?: string | null;
  issue_date: string;
  due_date: string;
  subtotal: number;
  gst_rate: number;
  gst_amount: number;
  total_amount: number;
  currency: string;
  payment_status: InvoicePaymentStatus;
  paid_amount: number;
  payment_method?: string | null;
  payment_ref?: string | null;
  paid_at?: string | null;
  bank_details?: Record<string, any> | null;
  terms_conditions?: string | null;
  notes?: string | null;
  pdf_path?: string | null;
  email_sent_at?: string | null;
  created_at?: string;
  updated_at?: string;
  items?: InvoiceItem[];
}

export interface PaymentTransaction {
  id: number;
  invoice_id: number;
  transaction_number: string;
  payment_gateway: TransactionGateway;
  gateway_order_id?: string | null;
  gateway_payment_id?: string | null;
  amount: number;
  currency: string;
  status: string;
  payment_notes?: string | null;
  created_at?: string;
}

export interface BillingSettings {
  id: number;
  company_name: string;
  company_address: string;
  company_email: string;
  company_phone: string;
  company_gstin?: string | null;
  company_pan?: string | null;
  bank_name: string;
  bank_account_no: string;
  bank_account_name: string;
  bank_ifsc: string;
  bank_branch: string;
  bank_upi_id?: string | null;
  default_gst_percent: number;
  enable_gst_by_default: boolean;
  default_terms: string;
  auto_email_invoice: boolean;
  updated_at?: string;
}

export interface RevenueSummary {
  mrr: number;
  arr: number;
  active_subscriptions: number;
  expiring_soon_count: number;
  expired_count: number;
  total_subscriptions: number;
  unpaid_invoices_amount: number;
  unpaid_invoices_count: number;
}
