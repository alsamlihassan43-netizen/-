const HINDI_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];

export function toHindiDigits(value: number | string): string {
  return String(value).replace(/\d/g, (d) => HINDI_DIGITS[Number(d)]);
}
