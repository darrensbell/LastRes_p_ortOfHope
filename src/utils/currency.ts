
export const formatCurrency = (value: number | null | undefined): string => {
  if (value === null || value === undefined) return '£0';
  
  // FIX-012: Remove decimals for amounts >= 100
  const fractionDigits = Math.abs(value) >= 100 ? 0 : 2;

  return new Intl.NumberFormat('en-GB', {
    style: 'currency',
    currency: 'GBP',
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  }).format(value);
};

export const formatNumber = (value: number | null | undefined): string => {
  if (value === null || value === undefined) return '0';
  return new Intl.NumberFormat('en-GB').format(value);
};
