/**
 * Phase 3 - Module 5: Client-Safe Revenue & Subscription Utilities
 * Pure functions safe to import in "use client" components.
 */

import { ClientSubscription, BillingSettings } from '@/types/revenue';

/**
 * Format currency amount in Indian Rupees (INR)
 */
export function formatCurrencyINR(amount: number | string | null | undefined): string {
  const num = Number(amount) || 0;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
    minimumFractionDigits: 0,
  }).format(num);
}

/**
 * Calculate days remaining until expiry
 * Positive number = days until expiry
 * Negative number = days overdue (expired)
 */
export function calculateDaysRemaining(expiryDateStr: string): number {
  if (!expiryDateStr) return 0;
  const expiry = new Date(expiryDateStr);
  const today = new Date();
  
  // Set both to midnight UTC for pure calendar day comparison
  const utcExpiry = Date.UTC(expiry.getFullYear(), expiry.getMonth(), expiry.getDate());
  const utcToday = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate());
  
  const msPerDay = 1000 * 60 * 60 * 24;
  return Math.round((utcExpiry - utcToday) / msPerDay);
}

/**
 * Returns human badge text and color styling based on subscription status and days remaining
 */
export function getSubscriptionStatusBadge(status: string, daysRemaining: number): {
  label: string;
  badgeClass: string;
  dotClass: string;
} {
  if (status === 'suspended') {
    return {
      label: 'Suspended',
      badgeClass: 'bg-red-500/10 text-red-400 border border-red-500/30',
      dotClass: 'bg-red-400',
    };
  }

  if (status === 'expired' || daysRemaining < 0) {
    const overdueDays = Math.abs(daysRemaining);
    return {
      label: overdueDays > 0 ? `Expired (${overdueDays}d ago)` : 'Expired Today',
      badgeClass: 'bg-rose-500/10 text-rose-400 border border-rose-500/30',
      dotClass: 'bg-rose-400',
    };
  }

  if (status === 'expiring_soon' || (daysRemaining >= 0 && daysRemaining <= 30)) {
    return {
      label: daysRemaining === 0 ? 'Expires Today' : `Expiring in ${daysRemaining}d`,
      badgeClass: 'bg-amber-500/10 text-amber-400 border border-amber-500/30',
      dotClass: 'bg-amber-400 animate-pulse',
    };
  }

  return {
    label: `Active (${daysRemaining}d left)`,
    badgeClass: 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30',
    dotClass: 'bg-emerald-400',
  };
}

/**
 * Generate a pre-filled WhatsApp link to the client for subscription renewal reminder
 */
export function generateClientRenewalWhatsAppLink(
  sub: ClientSubscription,
  settings?: BillingSettings | null
): string {
  const cleanPhone = (sub.client_phone || '').replace(/[^0-9]/g, '');
  const targetPhone = cleanPhone.startsWith('91') && cleanPhone.length === 12
    ? cleanPhone
    : cleanPhone.length === 10
    ? `91${cleanPhone}`
    : cleanPhone;

  const daysRemaining = calculateDaysRemaining(sub.expiry_date);
  const formattedAmount = formatCurrencyINR(sub.amount);

  let urgencyText = '';
  if (daysRemaining < 0) {
    urgencyText = `⚠️ Your subscription expired ${Math.abs(daysRemaining)} days ago on ${sub.expiry_date}. Please renew immediately to avoid service disruption or website suspension.`;
  } else if (daysRemaining === 0) {
    urgencyText = `⚠️ Your subscription expires TODAY (${sub.expiry_date}). Please process renewal to prevent interruption.`;
  } else {
    urgencyText = `🗓️ Your renewal is due in ${daysRemaining} days on ${sub.expiry_date}.`;
  }

  const bankName = settings?.bank_name || 'Punjab National Bank';
  const accNo = settings?.bank_account_no || '9192000100012502';
  const ifsc = settings?.bank_ifsc || 'PUNB0919200';
  const accName = settings?.bank_account_name || 'VAGHELA DIPALI DHARMENDRASINH';
  const upiId = settings?.bank_upi_id || '8488899089@upi';

  const message = [
    `Dear ${sub.client_name},`,
    '',
    `Greetings from XPERT WEB SOLUTION!`,
    '',
    `This is a friendly renewal notice regarding your service:`,
    `• Domain / Service: ${sub.domain_or_url}`,
    `• Active Plan: ${sub.package_name}`,
    `• Renewal Amount: ${formattedAmount} (${sub.billing_cycle})`,
    '',
    urgencyText,
    '',
    `💳 BANK TRANSFER DETAILS:`,
    `Bank: ${bankName}`,
    `A/C Name: ${accName}`,
    `A/C No: ${accNo}`,
    `IFSC: ${ifsc}`,
    `UPI ID: ${upiId}`,
    '',
    `Please share the payment screenshot once transferred for instant renewal confirmation.`,
    '',
    `Best regards,`,
    `Devsinh Vaghela | Founder & Project Lead`,
    `XPERT WEB SOLUTION`,
    `WhatsApp / Phone: +91 8488899089`,
    `Website: https://xpertwebsolution.com/`
  ].join('\n');

  return `https://wa.me/${targetPhone}?text=${encodeURIComponent(message)}`;
}
