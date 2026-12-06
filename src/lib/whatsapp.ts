/** Builds a wa.me deep link with a prefilled, properly-encoded message.
 * `phone` may be in local (05xxxxxxxx) or international (+9665xxxxxxxx)
 * format — normalized here to digits-only with the Saudi country code. */
export function buildWhatsAppLink(phone: string, message: string): string {
  const digits = phone.replace(/\D/g, "");
  const intl = digits.startsWith("966")
    ? digits
    : digits.startsWith("0")
      ? `966${digits.slice(1)}`
      : `966${digits}`;
  return `https://wa.me/${intl}?text=${encodeURIComponent(message)}`;
}

export function productInquiryMessage(productName: string, productUrl: string): string {
  return `مرحبًا، شاهدت منتج ${productName} على منصة قَرِّب وأرغب في الاستفسار عنه.\n\nرابط المنتج: ${productUrl}`;
}

export function shopInquiryMessage(projectName: string, shopUrl: string): string {
  return `مرحبًا، شاهدت متجر ${projectName} على منصة قَرِّب وأرغب في الاستفسار عن منتجاتكم.\n\nرابط المتجر: ${shopUrl}`;
}

export function reportFollowUpMessage(projectName: string): string {
  return `مرحبًا، معك فريق منصة قَرِّب بخصوص البلاغ الذي قدّمتيه عن "${projectName}".`;
}
