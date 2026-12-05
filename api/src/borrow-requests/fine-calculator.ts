export function calculateFine(dueDate: Date, returnDate: Date, ratePerDay: number): number {
  if (!(dueDate instanceof Date) || Number.isNaN(dueDate.getTime())) {
    throw new RangeError('dueDate must be a valid Date');
  }
  if (!(returnDate instanceof Date) || Number.isNaN(returnDate.getTime())) {
    throw new RangeError('returnDate must be a valid Date');
  }
  if (!Number.isFinite(ratePerDay) || ratePerDay < 0) {
    throw new RangeError('ratePerDay must be a finite non-negative number');
  }

  // Fines are based on UTC calendar dates, avoiding local-time/DST differences.
  const dueDay = Date.UTC(dueDate.getUTCFullYear(), dueDate.getUTCMonth(), dueDate.getUTCDate());
  const returnDay = Date.UTC(returnDate.getUTCFullYear(), returnDate.getUTCMonth(), returnDate.getUTCDate());
  const overdueDays = Math.max(0, Math.floor((returnDay - dueDay) / 86_400_000));
  return overdueDays * ratePerDay;
}
