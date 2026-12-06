import { COMPANY } from "@/lib/company";

const DEFAULT_WHATSAPP_MESSAGE =
  "Hi! I have a seepage/leakage or plumbing issue and would like to schedule an inspection.";

export function getWhatsAppUrl(message: string = DEFAULT_WHATSAPP_MESSAGE): string {
  return `https://wa.me/${COMPANY.whatsappNumber}?text=${encodeURIComponent(message)}`;
}
