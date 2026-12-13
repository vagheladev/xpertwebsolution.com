import { queryDb, executeDb, logAudit } from "@/lib/db";
import {
  ServicePackage,
  ClientSubscription,
  BillingSettings,
  RevenueSummary,
  SubscriptionStatus,
  Invoice,
  InvoiceItem,
  InvoiceType,
  InvoicePaymentStatus,
  TransactionGateway,
} from "@/types/revenue";

function formatMySqlDate(dateStr?: string | Date | null): string {
  if (!dateStr) return new Date().toISOString().slice(0, 10);
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return new Date().toISOString().slice(0, 10);
  return d.toISOString().slice(0, 10);
}

function parseJsonField<T>(field: any, defaultValue: T): T {
  if (!field) return defaultValue;
  if (typeof field === "object") return field;
  try {
    return JSON.parse(field);
  } catch {
    return defaultValue;
  }
}

// ==========================================
// SERVICE PACKAGES CRUD
// ==========================================

export async function getServicePackages(onlyActive: boolean = false): Promise<ServicePackage[]> {
  const whereClause = onlyActive ? "WHERE is_active = 1" : "";
  const rows: any[] = await queryDb(
    `SELECT * FROM service_packages ${whereClause} ORDER BY display_order ASC, id ASC`
  );

  return (rows || []).map((row) => ({
    id: row.id,
    package_id: row.package_id,
    name: row.name,
    category: row.category,
    tagline: row.tagline,
    price: Number(row.price),
    original_price: row.original_price ? Number(row.original_price) : null,
    currency: row.currency || "INR",
    billing_cycle: row.billing_cycle,
    badge: row.badge,
    popular: Boolean(row.popular),
    features: parseJsonField<string[]>(row.features, []),
    specifications: parseJsonField<Record<string, any>>(row.specifications, {}),
    display_order: Number(row.display_order),
    is_active: Boolean(row.is_active),
    created_at: row.created_at,
    updated_at: row.updated_at,
  }));
}

export async function getServicePackageById(id: number): Promise<ServicePackage | null> {
  const rows: any[] = await queryDb(
    `SELECT * FROM service_packages WHERE id = ? LIMIT 1`,
    [id]
  );
  if (!rows || rows.length === 0) return null;
  const row = rows[0];
  return {
    id: row.id,
    package_id: row.package_id,
    name: row.name,
    category: row.category,
    tagline: row.tagline,
    price: Number(row.price),
    original_price: row.original_price ? Number(row.original_price) : null,
    currency: row.currency || "INR",
    billing_cycle: row.billing_cycle,
    badge: row.badge,
    popular: Boolean(row.popular),
    features: parseJsonField<string[]>(row.features, []),
    specifications: parseJsonField<Record<string, any>>(row.specifications, {}),
    display_order: Number(row.display_order),
    is_active: Boolean(row.is_active),
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}

export async function createServicePackage(pkg: Partial<ServicePackage>): Promise<number> {
  const packageId = pkg.package_id || `pkg-${Date.now()}`;
  const features = JSON.stringify(pkg.features || []);
  const specs = JSON.stringify(pkg.specifications || {});

  const res: any = await executeDb(
    `INSERT INTO service_packages (
      package_id, name, category, tagline, price, original_price,
      currency, billing_cycle, badge, popular, features, specifications, display_order, is_active
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      packageId,
      pkg.name,
      pkg.category || "hosting",
      pkg.tagline || null,
      pkg.price || 0,
      pkg.original_price || null,
      pkg.currency || "INR",
      pkg.billing_cycle || "annual",
      pkg.badge || null,
      pkg.popular ? 1 : 0,
      features,
      specs,
      pkg.display_order || 1,
      pkg.is_active !== false ? 1 : 0,
    ]
  );

  await logAudit({
    action: "service_package_create",
    module: "service_package",
    recordId: res.insertId,
    details: `Created package ${pkg.name} (${packageId})`,
  });

  return res.insertId;
}

export async function updateServicePackage(id: number, pkg: Partial<ServicePackage>): Promise<boolean> {
  const updates: string[] = [];
  const params: any[] = [];

  if (pkg.name !== undefined) { updates.push("name = ?"); params.push(pkg.name); }
  if (pkg.category !== undefined) { updates.push("category = ?"); params.push(pkg.category); }
  if (pkg.tagline !== undefined) { updates.push("tagline = ?"); params.push(pkg.tagline); }
  if (pkg.price !== undefined) { updates.push("price = ?"); params.push(pkg.price); }
  if (pkg.original_price !== undefined) { updates.push("original_price = ?"); params.push(pkg.original_price); }
  if (pkg.currency !== undefined) { updates.push("currency = ?"); params.push(pkg.currency); }
  if (pkg.billing_cycle !== undefined) { updates.push("billing_cycle = ?"); params.push(pkg.billing_cycle); }
  if (pkg.badge !== undefined) { updates.push("badge = ?"); params.push(pkg.badge); }
  if (pkg.popular !== undefined) { updates.push("popular = ?"); params.push(pkg.popular ? 1 : 0); }
  if (pkg.features !== undefined) { updates.push("features = ?"); params.push(JSON.stringify(pkg.features)); }
  if (pkg.specifications !== undefined) { updates.push("specifications = ?"); params.push(JSON.stringify(pkg.specifications)); }
  if (pkg.display_order !== undefined) { updates.push("display_order = ?"); params.push(pkg.display_order); }
  if (pkg.is_active !== undefined) { updates.push("is_active = ?"); params.push(pkg.is_active ? 1 : 0); }

  if (updates.length === 0) return false;

  params.push(id);
  await executeDb(`UPDATE service_packages SET ${updates.join(", ")} WHERE id = ?`, params);

  await logAudit({
    action: "service_package_update",
    module: "service_package",
    recordId: id,
    details: `Updated service package ID ${id}`,
  });

  return true;
}

export async function deleteServicePackage(id: number): Promise<boolean> {
  await executeDb(`DELETE FROM service_packages WHERE id = ?`, [id]);
  await logAudit({
    action: "service_package_delete",
    module: "service_package",
    recordId: id,
    details: `Deleted package ID ${id}`,
  });
  return true;
}

// ==========================================
// CLIENT SUBSCRIPTIONS CRUD
// ==========================================

export async function getClientSubscriptions(filters?: {
  status?: string;
  search?: string;
  limit?: number;
  offset?: number;
}): Promise<{ subscriptions: ClientSubscription[]; total: number }> {
  const conditions: string[] = ["1=1"];
  const params: any[] = [];

  if (filters?.status && filters.status !== "all") {
    conditions.push("billing_status = ?");
    params.push(filters.status);
  }

  if (filters?.search && filters.search.trim()) {
    conditions.push("(client_name LIKE ? OR company_name LIKE ? OR client_email LIKE ? OR domain_or_url LIKE ?)");
    const pattern = `%${filters.search.trim()}%`;
    params.push(pattern, pattern, pattern, pattern);
  }

  const whereClause = conditions.join(" AND ");

  const countRows: any[] = await queryDb(
    `SELECT COUNT(*) as count FROM client_subscriptions WHERE ${whereClause}`,
    params
  );
  const total = countRows?.[0]?.count || 0;

  const limit = filters?.limit || 50;
  const offset = filters?.offset || 0;

  const rows: any[] = await queryDb(
    `SELECT * FROM client_subscriptions WHERE ${whereClause} ORDER BY expiry_date ASC LIMIT ? OFFSET ?`,
    [...params, limit, offset]
  );

  const subscriptions: ClientSubscription[] = (rows || []).map((row) => ({
    id: row.id,
    client_name: row.client_name,
    company_name: row.company_name,
    client_email: row.client_email,
    client_phone: row.client_phone,
    domain_or_url: row.domain_or_url,
    package_id: row.package_id,
    package_name: row.package_name,
    billing_cycle: row.billing_cycle,
    amount: Number(row.amount),
    currency: row.currency || "INR",
    start_date: formatMySqlDate(row.start_date),
    expiry_date: formatMySqlDate(row.expiry_date),
    auto_renew: Boolean(row.auto_renew),
    billing_status: row.billing_status,
    last_reminder_sent: row.last_reminder_sent,
    reminders_sent_count: Number(row.reminders_sent_count || 0),
    notes: row.notes,
    created_at: row.created_at,
    updated_at: row.updated_at,
  }));

  return { subscriptions, total };
}

export async function getClientSubscriptionById(id: number): Promise<ClientSubscription | null> {
  const rows: any[] = await queryDb(
    `SELECT * FROM client_subscriptions WHERE id = ? LIMIT 1`,
    [id]
  );
  if (!rows || rows.length === 0) return null;
  const row = rows[0];

  return {
    id: row.id,
    client_name: row.client_name,
    company_name: row.company_name,
    client_email: row.client_email,
    client_phone: row.client_phone,
    domain_or_url: row.domain_or_url,
    package_id: row.package_id,
    package_name: row.package_name,
    billing_cycle: row.billing_cycle,
    amount: Number(row.amount),
    currency: row.currency || "INR",
    start_date: formatMySqlDate(row.start_date),
    expiry_date: formatMySqlDate(row.expiry_date),
    auto_renew: Boolean(row.auto_renew),
    billing_status: row.billing_status,
    last_reminder_sent: row.last_reminder_sent,
    reminders_sent_count: Number(row.reminders_sent_count || 0),
    notes: row.notes,
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}

export async function createClientSubscription(sub: Partial<ClientSubscription>): Promise<number> {
  const res: any = await executeDb(
    `INSERT INTO client_subscriptions (
      client_name, company_name, client_email, client_phone, domain_or_url,
      package_id, package_name, billing_cycle, amount, currency,
      start_date, expiry_date, auto_renew, billing_status, notes
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      sub.client_name,
      sub.company_name || null,
      sub.client_email,
      sub.client_phone,
      sub.domain_or_url,
      sub.package_id || null,
      sub.package_name || "Custom Subscription",
      sub.billing_cycle || "annual",
      sub.amount || 0,
      sub.currency || "INR",
      formatMySqlDate(sub.start_date),
      formatMySqlDate(sub.expiry_date),
      sub.auto_renew !== false ? 1 : 0,
      sub.billing_status || "active",
      sub.notes || null,
    ]
  );

  await logAudit({
    action: "client_subscription_create",
    module: "client_subscription",
    recordId: res.insertId,
    details: `Created subscription for ${sub.client_name} (${sub.domain_or_url})`,
  });

  return res.insertId;
}

export async function updateClientSubscription(
  id: number,
  sub: Partial<ClientSubscription>
): Promise<boolean> {
  const updates: string[] = [];
  const params: any[] = [];

  if (sub.client_name !== undefined) { updates.push("client_name = ?"); params.push(sub.client_name); }
  if (sub.company_name !== undefined) { updates.push("company_name = ?"); params.push(sub.company_name); }
  if (sub.client_email !== undefined) { updates.push("client_email = ?"); params.push(sub.client_email); }
  if (sub.client_phone !== undefined) { updates.push("client_phone = ?"); params.push(sub.client_phone); }
  if (sub.domain_or_url !== undefined) { updates.push("domain_or_url = ?"); params.push(sub.domain_or_url); }
  if (sub.package_id !== undefined) { updates.push("package_id = ?"); params.push(sub.package_id); }
  if (sub.package_name !== undefined) { updates.push("package_name = ?"); params.push(sub.package_name); }
  if (sub.billing_cycle !== undefined) { updates.push("billing_cycle = ?"); params.push(sub.billing_cycle); }
  if (sub.amount !== undefined) { updates.push("amount = ?"); params.push(sub.amount); }
  if (sub.currency !== undefined) { updates.push("currency = ?"); params.push(sub.currency); }
  if (sub.start_date !== undefined) { updates.push("start_date = ?"); params.push(formatMySqlDate(sub.start_date)); }
  if (sub.expiry_date !== undefined) { updates.push("expiry_date = ?"); params.push(formatMySqlDate(sub.expiry_date)); }
  if (sub.auto_renew !== undefined) { updates.push("auto_renew = ?"); params.push(sub.auto_renew ? 1 : 0); }
  if (sub.billing_status !== undefined) { updates.push("billing_status = ?"); params.push(sub.billing_status); }
  if (sub.notes !== undefined) { updates.push("notes = ?"); params.push(sub.notes); }

  if (updates.length === 0) return false;

  params.push(id);
  await executeDb(`UPDATE client_subscriptions SET ${updates.join(", ")} WHERE id = ?`, params);

  await logAudit({
    action: "client_subscription_update",
    module: "client_subscription",
    recordId: id,
    details: `Updated subscription ID ${id}`,
  });

  return true;
}

export async function renewClientSubscription(
  id: number,
  newExpiryDate: string,
  newAmount?: number
): Promise<boolean> {
  const updates = ["expiry_date = ?", "billing_status = 'active'", "reminders_sent_count = 0"];
  const params: any[] = [formatMySqlDate(newExpiryDate)];

  if (newAmount !== undefined) {
    updates.push("amount = ?");
    params.push(newAmount);
  }

  params.push(id);
  await executeDb(`UPDATE client_subscriptions SET ${updates.join(", ")} WHERE id = ?`, params);

  await logAudit({
    action: "client_subscription_renew",
    module: "client_subscription",
    recordId: id,
    details: `Renewed subscription ID ${id} until ${newExpiryDate}`,
  });

  return true;
}

export async function deleteClientSubscription(id: number): Promise<boolean> {
  await executeDb(`DELETE FROM client_subscriptions WHERE id = ?`, [id]);
  await logAudit({
    action: "client_subscription_delete",
    module: "client_subscription",
    recordId: id,
    details: `Deleted subscription ID ${id}`,
  });
  return true;
}

export async function markSubscriptionReminderSent(id: number): Promise<void> {
  await executeDb(
    `UPDATE client_subscriptions SET last_reminder_sent = NOW(), reminders_sent_count = reminders_sent_count + 1 WHERE id = ?`,
    [id]
  );
}

// ==========================================
// BILLING SETTINGS
// ==========================================

export async function getBillingSettings(): Promise<BillingSettings> {
  const rows: any[] = await queryDb(`SELECT * FROM billing_settings LIMIT 1`);
  if (!rows || rows.length === 0) {
    return {
      id: 1,
      company_name: "XPERT WEB SOLUTION",
      company_address: "505 - VALAM HUB, THE BUSINESS HARBOUR, NEAR KAPURAI CHOWKDI, NH-8, VADODARA - 390024 GUJARAT STATE, INDIA",
      company_email: "dev@xpertwebsolution.com",
      company_phone: "+91 8488899089",
      company_gstin: null,
      company_pan: null,
      bank_name: "Punjab National Bank",
      bank_account_no: "9192000100012502",
      bank_account_name: "VAGHELA DIPALI DHARMENDRASINH",
      bank_ifsc: "PUNB0919200",
      bank_branch: "TARSALI, VADODARA",
      bank_upi_id: "8488899089@upi",
      default_gst_percent: 18.00,
      enable_gst_by_default: true,
      default_terms: "1. All payments are strictly payable to 'VAGHELA DIPALI DHARMENDRASINH'.\n2. Due within 7 days.",
      auto_email_invoice: true,
    };
  }

  const row = rows[0];
  return {
    id: row.id,
    company_name: row.company_name,
    company_address: row.company_address,
    company_email: row.company_email,
    company_phone: row.company_phone,
    company_gstin: row.company_gstin,
    company_pan: row.company_pan,
    bank_name: row.bank_name,
    bank_account_no: row.bank_account_no,
    bank_account_name: row.bank_account_name,
    bank_ifsc: row.bank_ifsc,
    bank_branch: row.bank_branch,
    bank_upi_id: row.bank_upi_id,
    default_gst_percent: Number(row.default_gst_percent || 18.00),
    enable_gst_by_default: Boolean(row.enable_gst_by_default),
    default_terms: row.default_terms,
    auto_email_invoice: Boolean(row.auto_email_invoice),
    updated_at: row.updated_at,
  };
}

export async function updateBillingSettings(settings: Partial<BillingSettings>): Promise<boolean> {
  const updates: string[] = [];
  const params: any[] = [];

  if (settings.company_name !== undefined) { updates.push("company_name = ?"); params.push(settings.company_name); }
  if (settings.company_address !== undefined) { updates.push("company_address = ?"); params.push(settings.company_address); }
  if (settings.company_email !== undefined) { updates.push("company_email = ?"); params.push(settings.company_email); }
  if (settings.company_phone !== undefined) { updates.push("company_phone = ?"); params.push(settings.company_phone); }
  if (settings.company_gstin !== undefined) { updates.push("company_gstin = ?"); params.push(settings.company_gstin); }
  if (settings.company_pan !== undefined) { updates.push("company_pan = ?"); params.push(settings.company_pan); }
  if (settings.bank_name !== undefined) { updates.push("bank_name = ?"); params.push(settings.bank_name); }
  if (settings.bank_account_no !== undefined) { updates.push("bank_account_no = ?"); params.push(settings.bank_account_no); }
  if (settings.bank_account_name !== undefined) { updates.push("bank_account_name = ?"); params.push(settings.bank_account_name); }
  if (settings.bank_ifsc !== undefined) { updates.push("bank_ifsc = ?"); params.push(settings.bank_ifsc); }
  if (settings.bank_branch !== undefined) { updates.push("bank_branch = ?"); params.push(settings.bank_branch); }
  if (settings.bank_upi_id !== undefined) { updates.push("bank_upi_id = ?"); params.push(settings.bank_upi_id); }
  if (settings.default_gst_percent !== undefined) { updates.push("default_gst_percent = ?"); params.push(settings.default_gst_percent); }
  if (settings.enable_gst_by_default !== undefined) { updates.push("enable_gst_by_default = ?"); params.push(settings.enable_gst_by_default ? 1 : 0); }
  if (settings.default_terms !== undefined) { updates.push("default_terms = ?"); params.push(settings.default_terms); }
  if (settings.auto_email_invoice !== undefined) { updates.push("auto_email_invoice = ?"); params.push(settings.auto_email_invoice ? 1 : 0); }

  if (updates.length === 0) return false;

  await executeDb(`UPDATE billing_settings SET ${updates.join(", ")} LIMIT 1`, params);
  await logAudit({
    action: "billing_settings_update",
    module: "billing_settings",
    recordId: 1,
    details: "Updated company billing & bank details",
  });
  return true;
}

// ==========================================
// REVENUE & DASHBOARD METRICS
// ==========================================

export async function getRevenueSummary(): Promise<RevenueSummary> {
  const subRows: any[] = await queryDb(
    `SELECT billing_status, billing_cycle, amount FROM client_subscriptions`
  );

  let mrr = 0;
  let activeCount = 0;
  let expiringSoonCount = 0;
  let expiredCount = 0;

  (subRows || []).forEach((row) => {
    const status: SubscriptionStatus = row.billing_status;
    const cycle = row.billing_cycle;
    const amt = Number(row.amount) || 0;

    if (status === "active" || status === "expiring_soon") {
      activeCount++;
      if (cycle === "monthly") {
        mrr += amt;
      } else if (cycle === "annual") {
        mrr += amt / 12;
      } else if (cycle === "quarterly") {
        mrr += amt / 3;
      }
    }

    if (status === "expiring_soon") {
      expiringSoonCount++;
    } else if (status === "expired") {
      expiredCount++;
    }
  });

  const arr = mrr * 12;

  let unpaidAmount = 0;
  let unpaidCount = 0;
  try {
    const invRows: any[] = await queryDb(
      `SELECT COUNT(*) as count, SUM(total_amount - paid_amount) as unpaid_sum 
       FROM invoices 
       WHERE payment_status IN ('unpaid', 'partially_paid')`
    );
    if (invRows && invRows.length > 0) {
      unpaidCount = Number(invRows[0].count || 0);
      unpaidAmount = Number(invRows[0].unpaid_sum || 0);
    }
  } catch {
    unpaidCount = 0;
    unpaidAmount = 0;
  }

  return {
    mrr: Math.round(mrr),
    arr: Math.round(arr),
    active_subscriptions: activeCount,
    expiring_soon_count: expiringSoonCount,
    expired_count: expiredCount,
    total_subscriptions: (subRows || []).length,
    unpaid_invoices_amount: unpaidAmount,
    unpaid_invoices_count: unpaidCount,
  };
}

// ==========================================
// PROFORMA & TAX INVOICING ENGINE
// ==========================================

export async function generateNextInvoiceNumber(type: InvoiceType): Promise<string> {
  const currentYear = new Date().getFullYear();
  const prefix = type === "proforma" ? `PI-${currentYear}-` : `INV-${currentYear}-`;

  const rows: any[] = await queryDb(
    `SELECT invoice_number FROM invoices WHERE invoice_number LIKE ? ORDER BY id DESC LIMIT 1`,
    [`${prefix}%`]
  );

  let nextSequence = 1;
  if (rows && rows.length > 0) {
    const lastNum = rows[0].invoice_number;
    const parts = lastNum.split("-");
    const lastSeq = parseInt(parts[parts.length - 1], 10);
    if (!isNaN(lastSeq)) {
      nextSequence = lastSeq + 1;
    }
  }

  const paddedSeq = String(nextSequence).padStart(4, "0");
  return `${prefix}${paddedSeq}`;
}

export async function getInvoices(filters?: {
  type?: string;
  payment_status?: string;
  search?: string;
  limit?: number;
  offset?: number;
}): Promise<{ invoices: Invoice[]; total: number }> {
  const conditions: string[] = ["1=1"];
  const params: any[] = [];

  if (filters?.type && filters.type !== "all") {
    conditions.push("invoice_type = ?");
    params.push(filters.type);
  }

  if (filters?.payment_status && filters.payment_status !== "all") {
    conditions.push("payment_status = ?");
    params.push(filters.payment_status);
  }

  if (filters?.search && filters.search.trim()) {
    conditions.push(
      "(invoice_number LIKE ? OR client_name LIKE ? OR client_company LIKE ? OR client_email LIKE ?)"
    );
    const pattern = `%${filters.search.trim()}%`;
    params.push(pattern, pattern, pattern, pattern);
  }

  const whereClause = conditions.join(" AND ");

  const countRows: any[] = await queryDb(
    `SELECT COUNT(*) as count FROM invoices WHERE ${whereClause}`,
    params
  );
  const total = countRows?.[0]?.count || 0;

  const limit = filters?.limit || 50;
  const offset = filters?.offset || 0;

  const rows: any[] = await queryDb(
    `SELECT * FROM invoices WHERE ${whereClause} ORDER BY id DESC LIMIT ? OFFSET ?`,
    [...params, limit, offset]
  );

  const invoices: Invoice[] = (rows || []).map((row) => ({
    id: row.id,
    invoice_type: row.invoice_type,
    invoice_number: row.invoice_number,
    proforma_ref: row.proforma_ref,
    subscription_id: row.subscription_id,
    lead_id: row.lead_id,
    project_id: row.project_id,
    client_name: row.client_name,
    client_company: row.client_company,
    client_email: row.client_email,
    client_phone: row.client_phone,
    client_address: row.client_address,
    client_gstin: row.client_gstin,
    issue_date: formatMySqlDate(row.issue_date),
    due_date: formatMySqlDate(row.due_date),
    subtotal: Number(row.subtotal),
    gst_rate: Number(row.gst_rate),
    gst_amount: Number(row.gst_amount),
    total_amount: Number(row.total_amount),
    currency: row.currency || "INR",
    payment_status: row.payment_status,
    paid_amount: Number(row.paid_amount || 0),
    payment_method: row.payment_method,
    payment_ref: row.payment_ref,
    paid_at: row.paid_at,
    bank_details: parseJsonField(row.bank_details, null),
    terms_conditions: row.terms_conditions,
    notes: row.notes,
    pdf_path: row.pdf_path,
    email_sent_at: row.email_sent_at,
    created_at: row.created_at,
    updated_at: row.updated_at,
  }));

  return { invoices, total };
}

export async function getInvoiceById(id: number): Promise<Invoice | null> {
  const rows: any[] = await queryDb(`SELECT * FROM invoices WHERE id = ? LIMIT 1`, [id]);
  if (!rows || rows.length === 0) return null;
  const row = rows[0];

  const itemRows: any[] = await queryDb(
    `SELECT * FROM invoice_items WHERE invoice_id = ? ORDER BY id ASC`,
    [id]
  );

  const items: InvoiceItem[] = (itemRows || []).map((item) => ({
    id: item.id,
    invoice_id: item.invoice_id,
    description: item.description,
    period: item.period,
    quantity: Number(item.quantity),
    unit_price: Number(item.unit_price),
    amount: Number(item.amount),
  }));

  return {
    id: row.id,
    invoice_type: row.invoice_type,
    invoice_number: row.invoice_number,
    proforma_ref: row.proforma_ref,
    subscription_id: row.subscription_id,
    lead_id: row.lead_id,
    project_id: row.project_id,
    client_name: row.client_name,
    client_company: row.client_company,
    client_email: row.client_email,
    client_phone: row.client_phone,
    client_address: row.client_address,
    client_gstin: row.client_gstin,
    issue_date: formatMySqlDate(row.issue_date),
    due_date: formatMySqlDate(row.due_date),
    subtotal: Number(row.subtotal),
    gst_rate: Number(row.gst_rate),
    gst_amount: Number(row.gst_amount),
    total_amount: Number(row.total_amount),
    currency: row.currency || "INR",
    payment_status: row.payment_status,
    paid_amount: Number(row.paid_amount || 0),
    payment_method: row.payment_method,
    payment_ref: row.payment_ref,
    paid_at: row.paid_at,
    bank_details: parseJsonField(row.bank_details, null),
    terms_conditions: row.terms_conditions,
    notes: row.notes,
    pdf_path: row.pdf_path,
    email_sent_at: row.email_sent_at,
    created_at: row.created_at,
    updated_at: row.updated_at,
    items,
  };
}

export async function createInvoice(
  inv: Partial<Invoice>,
  items: InvoiceItem[]
): Promise<number> {
  const invoiceType: InvoiceType = inv.invoice_type || "proforma";
  const invoiceNumber = inv.invoice_number || (await generateNextInvoiceNumber(invoiceType));

  // Compute subtotal from items
  let subtotal = 0;
  items.forEach((item) => {
    subtotal += Number(item.quantity || 1) * Number(item.unit_price || 0);
  });

  const gstRate = inv.gst_rate !== undefined ? Number(inv.gst_rate) : 18.00;
  const gstAmount = Math.round(subtotal * (gstRate / 100));
  const totalAmount = subtotal + gstAmount;

  const bankDetailsJson = inv.bank_details ? JSON.stringify(inv.bank_details) : null;

  const res: any = await executeDb(
    `INSERT INTO invoices (
      invoice_type, invoice_number, proforma_ref, subscription_id, lead_id, project_id,
      client_name, client_company, client_email, client_phone, client_address, client_gstin,
      issue_date, due_date, subtotal, gst_rate, gst_amount, total_amount, currency,
      payment_status, paid_amount, payment_method, payment_ref, paid_at,
      bank_details, terms_conditions, notes, pdf_path
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      invoiceType,
      invoiceNumber,
      inv.proforma_ref || null,
      inv.subscription_id || null,
      inv.lead_id || null,
      inv.project_id || null,
      inv.client_name,
      inv.client_company || null,
      inv.client_email,
      inv.client_phone || null,
      inv.client_address || null,
      inv.client_gstin || null,
      formatMySqlDate(inv.issue_date),
      formatMySqlDate(inv.due_date),
      subtotal,
      gstRate,
      gstAmount,
      totalAmount,
      inv.currency || "INR",
      inv.payment_status || "unpaid",
      inv.paid_amount || 0,
      inv.payment_method || null,
      inv.payment_ref || null,
      inv.paid_at || null,
      bankDetailsJson,
      inv.terms_conditions || null,
      inv.notes || null,
      inv.pdf_path || null,
    ]
  );

  const invoiceId = res.insertId;

  // Insert items
  for (const item of items) {
    const itemAmount = Number(item.quantity || 1) * Number(item.unit_price || 0);
    await executeDb(
      `INSERT INTO invoice_items (invoice_id, description, period, quantity, unit_price, amount)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        invoiceId,
        item.description,
        item.period || null,
        item.quantity || 1.0,
        item.unit_price || 0,
        itemAmount,
      ]
    );
  }

  await logAudit({
    action: "invoice_create",
    module: "invoice",
    recordId: invoiceId,
    details: `Created ${invoiceType} #${invoiceNumber} for ${inv.client_name} (₹${totalAmount})`,
  });

  return invoiceId;
}

export async function updateInvoice(
  id: number,
  inv: Partial<Invoice>,
  items?: InvoiceItem[]
): Promise<boolean> {
  const updates: string[] = [];
  const params: any[] = [];

  if (inv.client_name !== undefined) { updates.push("client_name = ?"); params.push(inv.client_name); }
  if (inv.client_company !== undefined) { updates.push("client_company = ?"); params.push(inv.client_company); }
  if (inv.client_email !== undefined) { updates.push("client_email = ?"); params.push(inv.client_email); }
  if (inv.client_phone !== undefined) { updates.push("client_phone = ?"); params.push(inv.client_phone); }
  if (inv.client_address !== undefined) { updates.push("client_address = ?"); params.push(inv.client_address); }
  if (inv.client_gstin !== undefined) { updates.push("client_gstin = ?"); params.push(inv.client_gstin); }
  if (inv.issue_date !== undefined) { updates.push("issue_date = ?"); params.push(formatMySqlDate(inv.issue_date)); }
  if (inv.due_date !== undefined) { updates.push("due_date = ?"); params.push(formatMySqlDate(inv.due_date)); }
  if (inv.payment_status !== undefined) { updates.push("payment_status = ?"); params.push(inv.payment_status); }
  if (inv.paid_amount !== undefined) { updates.push("paid_amount = ?"); params.push(inv.paid_amount); }
  if (inv.payment_method !== undefined) { updates.push("payment_method = ?"); params.push(inv.payment_method); }
  if (inv.payment_ref !== undefined) { updates.push("payment_ref = ?"); params.push(inv.payment_ref); }
  if (inv.paid_at !== undefined) { updates.push("paid_at = ?"); params.push(inv.paid_at); }
  if (inv.terms_conditions !== undefined) { updates.push("terms_conditions = ?"); params.push(inv.terms_conditions); }
  if (inv.notes !== undefined) { updates.push("notes = ?"); params.push(inv.notes); }
  if (inv.email_sent_at !== undefined) { updates.push("email_sent_at = ?"); params.push(inv.email_sent_at); }

  if (updates.length > 0) {
    params.push(id);
    await executeDb(`UPDATE invoices SET ${updates.join(", ")} WHERE id = ?`, params);
  }

  // If items updated, replace them
  if (items && items.length > 0) {
    await executeDb(`DELETE FROM invoice_items WHERE invoice_id = ?`, [id]);
    let subtotal = 0;
    for (const item of items) {
      const itemAmount = Number(item.quantity || 1) * Number(item.unit_price || 0);
      subtotal += itemAmount;
      await executeDb(
        `INSERT INTO invoice_items (invoice_id, description, period, quantity, unit_price, amount)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [id, item.description, item.period || null, item.quantity || 1.0, item.unit_price || 0, itemAmount]
      );
    }

    const gstRate = inv.gst_rate !== undefined ? Number(inv.gst_rate) : 18.00;
    const gstAmount = Math.round(subtotal * (gstRate / 100));
    const totalAmount = subtotal + gstAmount;

    await executeDb(
      `UPDATE invoices SET subtotal = ?, gst_rate = ?, gst_amount = ?, total_amount = ? WHERE id = ?`,
      [subtotal, gstRate, gstAmount, totalAmount, id]
    );
  }

  await logAudit({
    action: "invoice_update",
    module: "invoice",
    recordId: id,
    details: `Updated invoice ID ${id}`,
  });

  return true;
}

export async function convertProformaToTaxInvoice(
  proformaId: number,
  paymentDetails?: {
    payment_method?: string;
    payment_ref?: string;
    paid_amount?: number;
  }
): Promise<Invoice> {
  const proforma = await getInvoiceById(proformaId);
  if (!proforma) {
    throw new Error(`Proforma invoice ID ${proformaId} not found`);
  }

  // Generate sequential Tax Invoice number
  const nextInvNumber = await generateNextInvoiceNumber("tax_invoice");
  const paidAmount = paymentDetails?.paid_amount || proforma.total_amount;
  const paymentMethod = paymentDetails?.payment_method || "bank_transfer";
  const paymentRef = paymentDetails?.payment_ref || `TRX-${Date.now().toString().slice(-6)}`;

  // Create Tax Invoice
  const newTaxInvoiceId = await createInvoice(
    {
      invoice_type: "tax_invoice",
      invoice_number: nextInvNumber,
      proforma_ref: proforma.invoice_number,
      subscription_id: proforma.subscription_id,
      lead_id: proforma.lead_id,
      project_id: proforma.project_id,
      client_name: proforma.client_name,
      client_company: proforma.client_company,
      client_email: proforma.client_email,
      client_phone: proforma.client_phone,
      client_address: proforma.client_address,
      client_gstin: proforma.client_gstin,
      issue_date: new Date().toISOString().slice(0, 10),
      due_date: new Date().toISOString().slice(0, 10),
      gst_rate: proforma.gst_rate,
      currency: proforma.currency,
      payment_status: "paid",
      paid_amount: paidAmount,
      payment_method: paymentMethod,
      payment_ref: paymentRef,
      paid_at: new Date().toISOString().slice(0, 19).replace("T", " "),
      bank_details: proforma.bank_details,
      terms_conditions: proforma.terms_conditions,
      notes: `Converted from Proforma ${proforma.invoice_number}. Payment received via ${paymentMethod}.`,
    },
    proforma.items || []
  );

  // Record payment transaction
  await executeDb(
    `INSERT INTO payment_transactions (invoice_id, transaction_number, payment_gateway, amount, currency, status, payment_notes)
     VALUES (?, ?, ?, ?, ?, 'success', ?)`,
    [
      newTaxInvoiceId,
      paymentRef,
      paymentMethod === "upi" ? "upi" : "bank_transfer",
      paidAmount,
      proforma.currency,
      `Settlement against ${nextInvNumber} (Proforma: ${proforma.invoice_number})`,
    ]
  );

  // Update original Proforma status to paid
  await executeDb(
    `UPDATE invoices SET payment_status = 'paid', paid_amount = ?, paid_at = NOW(), payment_ref = ? WHERE id = ?`,
    [paidAmount, paymentRef, proformaId]
  );

  // If linked to a client subscription, renew subscription automatically
  if (proforma.subscription_id) {
    const nextYear = new Date();
    nextYear.setFullYear(nextYear.getFullYear() + 1);
    await renewClientSubscription(proforma.subscription_id, nextYear.toISOString().slice(0, 10), proforma.total_amount);
  }

  await logAudit({
    action: "proforma_convert_tax_invoice",
    module: "invoice",
    recordId: newTaxInvoiceId,
    details: `Converted Proforma ${proforma.invoice_number} to Tax Invoice ${nextInvNumber} (₹${paidAmount})`,
  });

  const createdTaxInvoice = await getInvoiceById(newTaxInvoiceId);
  return createdTaxInvoice!;
}

export async function deleteInvoice(id: number): Promise<boolean> {
  await executeDb(`DELETE FROM invoices WHERE id = ?`, [id]);
  await logAudit({
    action: "invoice_delete",
    module: "invoice",
    recordId: id,
    details: `Deleted invoice ID ${id}`,
  });
  return true;
}

