/**
 * Safely calculate attendance percentage
 * Formula: (present / totalClasses) * 100
 * Handles zero division gracefully.
 * @param {number} present
 * @param {number} totalClasses
 * @returns {number} Rounded to 2 decimal places
 */
export function calculatePercentage(present = 0, totalClasses = 0) {
  const p = Number(present) || 0;
  const t = Number(totalClasses) || 0;

  if (t <= 0) return 0.0;
  const percentage = (p / t) * 100;
  return Number(Math.min(100, Math.max(0, percentage)).toFixed(2));
}

export const ATTENDANCE_THRESHOLD = 75.0; // Institutional eligibility minimum

export default calculatePercentage;
