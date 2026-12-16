import { toWhatsAppDigits } from "./phone";

/** Builds a wa.me deep link with a prefilled, properly-encoded message.
 * `phone` may be in any format normalizeSaudiPhone accepts (local,
 * international, Arabic-Indic digits) — always sent as 9665XXXXXXXX. */
export function buildWhatsAppLink(phone: string, message: string): string {
  return `https://wa.me/${toWhatsAppDigits(phone)}?text=${encodeURIComponent(message)}`;
}

export function productInquiryMessage(productName: string, productUrl: string): string {
  return `مرحبًا، شاهدت منتج ${productName} على منصة قَرِّب وأرغب في الاستفسار عنه.\n\nرابط المنتج: ${productUrl}`;
}

export function shopInquiryMessage(projectName: string, shopUrl: string): string {
  return `مرحبًا، شاهدت متجر ${projectName} على منصة قَرِّب وأرغب في الاستفسار عن منتجاتكم.\n\nرابط المتجر: ${shopUrl}`;
}

export function reportFollowUpMessage(projectName: string): string {
  return `مرحبًا، معك فريق منصة قَرِّب بخصوص البلاغ الذي قدّمته عن "${projectName}".`;
}
