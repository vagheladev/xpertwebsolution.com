import { Lead } from "@/types/crm";

/**
 * Formats a pre-filled WhatsApp deep-link for the admin to initiate a 1-click conversation with a lead.
 * Safe for both Client Components and Server Components (zero Node.js dependencies).
 */
export function generateAdminWhatsAppLink(lead: {
  phone: string;
  name: string;
  solution_type?: string | null;
  lead_number: string;
}): string {
  const cleanPhone = (lead.phone || "").replace(/[^0-9]/g, "");
  const message = `Hi ${lead.name}, Devsinh here from Xpert Web Solution regarding your ${
    lead.solution_type || "software development"
  } inquiry (Ref: ${lead.lead_number}). I reviewed your requirements and would love to schedule a brief 15-minute architecture discussion. Are you available for a quick call?`;
  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;
}
