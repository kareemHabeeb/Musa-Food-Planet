export function formatCurrency(amount) {
  const num = Number(amount) || 0;
  return `₦${num.toLocaleString('en-NG')}`;
}

export function formatDateTime(isoString) {
  if (!isoString) return '—';
  const date = new Date(isoString);
  return date.toLocaleString('en-NG', {
    timeZone: 'Africa/Lagos',
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatDateOnly(isoString) {
  if (!isoString) return '—';
  const date = new Date(isoString);
  return date.toLocaleDateString('en-NG', {
    timeZone: 'Africa/Lagos',
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function validateNigerianPhone(phone) {
  const cleaned = (phone || '').replace(/[\s-]/g, '');
  return /^(\+234|0)[789][01]\d{8}$/.test(cleaned);
}
