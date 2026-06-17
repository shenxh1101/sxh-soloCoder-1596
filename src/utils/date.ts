export const formatDate = (dateStr: string): string => {
  if (!dateStr) return '-';
  const date = new Date(dateStr);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export const getDaysRemaining = (expiryDate: string): number => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const expiry = new Date(expiryDate);
  expiry.setHours(0, 0, 0, 0);
  const diffTime = expiry.getTime() - today.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return diffDays;
};

export const getExpiryLevel = (daysRemaining: number, warningDays: number): 'normal' | 'warning' | 'urgent' | 'expired' => {
  if (daysRemaining < 0) return 'expired';
  if (daysRemaining <= 7) return 'urgent';
  if (daysRemaining <= warningDays) return 'warning';
  return 'normal';
};

export const isExpiringSoon = (expiryDate: string, warningDays: number): boolean => {
  const daysRemaining = getDaysRemaining(expiryDate);
  return daysRemaining >= 0 && daysRemaining <= warningDays;
};

export const isExpired = (expiryDate: string): boolean => {
  return getDaysRemaining(expiryDate) < 0;
};

export const getTodayStr = (): string => {
  return formatDate(new Date().toISOString());
};

export const addDays = (dateStr: string, days: number): string => {
  const date = new Date(dateStr);
  date.setDate(date.getDate() + days);
  return formatDate(date.toISOString());
};
