export function rupeesToPaise(value) {
  const num = Number(value);
  if (!Number.isFinite(num) || num <= 0) {
    throw new Error('Amount must be a positive number');
  }
  return Math.round(num * 100);
}

export function paiseToRupees(paise = 0) {
  return Number((paise / 100).toFixed(2));
}

export function getTodayIST() {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
}

export function isValidDateString(str) {
  return /^\d{4}-\d{2}-\d{2}$/.test(str);
}
