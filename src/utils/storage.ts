const PREFIX = 'supplier_mgmt_';

export const setStorage = <T>(key: string, value: T): void => {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value));
  } catch (e) {
    console.error('Failed to save to localStorage:', e);
  }
};

export const getStorage = <T>(key: string, defaultValue: T): T => {
  try {
    const item = localStorage.getItem(PREFIX + key);
    if (item === null) return defaultValue;
    return JSON.parse(item) as T;
  } catch (e) {
    console.error('Failed to read from localStorage:', e);
    return defaultValue;
  }
};

export const removeStorage = (key: string): void => {
  localStorage.removeItem(PREFIX + key);
};
