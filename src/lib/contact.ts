/** Turn any common way of writing a Ghana number into international digits, e.g. "233549194562". */
export function normalizePhone(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  return digits.startsWith('0') ? '233' + digits.slice(1) : digits;
}

export function whatsappUrl(phone: string, shopName: string, item?: string): string {
  const text = item
    ? `Hi ${shopName}, I'm interested in ${item}`
    : `Hi ${shopName}, I'd like to ask about your products`;
  return `https://wa.me/${normalizePhone(phone)}?text=${encodeURIComponent(text)}`;
}

export function telUrl(phone: string): string {
  return `tel:+${normalizePhone(phone)}`;
}

/** Human-friendly display, e.g. "054 919 4562". */
export function displayPhone(phone: string): string {
  const local = '0' + normalizePhone(phone).replace(/^233/, '');
  return local.replace(/^(\d{3})(\d{3})(\d+)$/, '$1 $2 $3');
}
