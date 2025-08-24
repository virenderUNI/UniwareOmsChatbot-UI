/**
 * Format currency values for display in INR
 */
export const formatCurrency = (amount: number): string => {
  if (amount >= 10000000) {
    return `₹${(amount / 10000000).toFixed(1)}Cr`;
  } else if (amount >= 100000) {
    return `₹${(amount / 100000).toFixed(1)}L`;
  } else if (amount >= 1000) {
    return `₹${(amount / 1000).toFixed(1)}K`;
  } else {
    return `₹${amount.toLocaleString('en-IN')}`;
  }
};

/**
 * Format number values for display in Indian format
 */
export const formatNumber = (num: number): string => {
  if (num >= 10000000) {
    return `${(num / 10000000).toFixed(1)}Cr`;
  } else if (num >= 100000) {
    return `${(num / 100000).toFixed(1)}L`;
  } else if (num >= 1000) {
    return `${(num / 1000).toFixed(1)}K`;
  } else {
    return num.toLocaleString('en-IN');
  }
};

/**
 * Calculate percentage change
 */
export const calculatePercentageChange = (current: number, previous: number): number => {
  if (previous === 0) return current > 0 ? 100 : 0;
  return ((current - previous) / previous) * 100;
};

/**
 * Format change text with percentage
 */
export const formatChangeText = (current: number, previous: number, label: string = 'from yesterday'): string => {
  const change = current - previous;
  const percentage = calculatePercentageChange(current, previous);
  
  const sign = change >= 0 ? '+' : '';
  const percentageText = percentage !== 0 ? ` (${sign}${percentage.toFixed(1)}%)` : '';
  
  return `${sign}${change} ${label}${percentageText}`;
};

/**
 * Format currency change for display in INR
 */
export const formatCurrencyChange = (change: number): string => {
  const absChange = Math.abs(change);
  if (absChange >= 10000000) {
    return `${change >= 0 ? '+' : '-'}₹${(absChange / 10000000).toFixed(1)}Cr`;
  } else if (absChange >= 100000) {
    return `${change >= 0 ? '+' : '-'}₹${(absChange / 100000).toFixed(1)}L`;
  } else if (absChange >= 1000) {
    return `${change >= 0 ? '+' : '-'}₹${(absChange / 1000).toFixed(1)}K`;
  } else {
    return `${change >= 0 ? '+' : '-'}₹${absChange.toLocaleString('en-IN')}`;
  }
};

/**
 * Get color class based on change value
 */
export const getChangeColor = (change: number): string => {
  if (change > 0) return 'text-green-600';
  if (change < 0) return 'text-red-600';
  return 'text-slate-500';
};
