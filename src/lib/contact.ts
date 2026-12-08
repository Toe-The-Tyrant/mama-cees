/**
 * Turn any common way of writing a Ghana number into international digits, e.g. "233549194562".
 * Takes the first number if several are listed. Throws (failing the build) if it can't make sense of it,
 * so a typo never sends customers to the wrong number.
 */
export function normalizePhone(raw: string): string {
  const first = raw.split(/[/,;]|\sor\s/i)[0];
  let d = first.replace(/\(0\)/, '').replace(/\D/g, '');
  if (d.startsWith('00')) d = d.slice(2);
  if (d.startsWith('2330')) d = '233' + d.slice(4);
  else if (d.startsWith('0')) d = '233' + d.slice(1);
  else if (d.length === 9) d = '233' + d;
  if (!/^233\d{9}$/.test(d)) throw new Error(`Shop phone number "${raw}" is not a valid Ghana number (e.g. 054 919 4562)`);
  return d;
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
