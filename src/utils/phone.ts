/** Yalnızca rakamlar; başındaki 0 / +90 / 90 atılır, en fazla 10 hane (5XX XXX XX XX). */
export const phoneDigits = (text: string): string => {
  let digits = text.replace(/\D/g, '');
  if (digits.startsWith('90') && digits.length > 10) digits = digits.slice(2);
  if (digits.startsWith('0')) digits = digits.slice(1);
  return digits.slice(0, 10);
};

/** "5059880137" -> "505 988 01 37" (yazarken kısmi girişi de biçimler). */
export const formatPhone = (value?: string | null): string => {
  const d = phoneDigits(value || '');
  return [d.slice(0, 3), d.slice(3, 6), d.slice(6, 8), d.slice(8, 10)]
    .filter(Boolean)
    .join(' ');
};
