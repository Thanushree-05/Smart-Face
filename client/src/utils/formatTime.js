/**
 * Format time consistently across the application (e.g. '09:32 AM')
 * @param {string | Date} timeInput
 * @returns {string}
 */
export function formatTime(timeInput) {
  if (!timeInput) return '—';
  try {
    const date = new Date(timeInput);
    if (isNaN(date.getTime())) return '—';

    return new Intl.DateTimeFormat('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    }).format(date);
  } catch {
    return '—';
  }
}

export default formatTime;
