export interface BookedSlotWindow {
  providerId: string;
  date: string; // YYYY-MM-DD
  startTime: string; // e.g. "10:00 AM"
  endTime?: string;
  durationMinutes: number;
  bufferMinutes?: number;
}

export function parseTimeToMinutes(label: string): number {
  const match = label.trim().match(/^(\d{1,2})(?::(\d{2}))?\s*(AM|PM)$/i);
  if (!match) return 0;
  let hours = parseInt(match[1], 10);
  const minutes = parseInt(match[2] || '0', 10);
  const period = match[3].toUpperCase();
  if (period === 'PM' && hours !== 12) hours += 12;
  if (period === 'AM' && hours === 12) hours = 0;
  return hours * 60 + minutes;
}

export function formatMinutesToTime(totalMinutes: number): string {
  const normalized = ((totalMinutes % (24 * 60)) + 24 * 60) % (24 * 60);
  const hours24 = Math.floor(normalized / 60);
  const mins = normalized % 60;
  const period = hours24 >= 12 ? 'PM' : 'AM';
  const hours12 = hours24 % 12 === 0 ? 12 : hours24 % 12;
  return `${String(hours12).padStart(2, '0')}:${String(mins).padStart(2, '0')} ${period}`;
}

export function computeEndTime(startTime: string, durationMinutes: number): string {
  const startMins = parseTimeToMinutes(startTime);
  return formatMinutesToTime(startMins + Math.max(15, durationMinutes));
}

/**
 * Checks whether a proposed booking [start, start + duration + buffer) overlaps
 * any existing active booking [existingStart, existingEnd + existingBuffer) for the
 * same provider on the same date.
 */
export function findConflictingSlot(
  candidate: {
    providerId: string;
    date: string;
    startTime: string;
    durationMinutes: number;
    bufferMinutes?: number;
  },
  existingSlots: BookedSlotWindow[]
): BookedSlotWindow | undefined {
  const candStart = parseTimeToMinutes(candidate.startTime);
  const candEnd = candStart + Math.max(15, candidate.durationMinutes) + (candidate.bufferMinutes || 0);

  return existingSlots.find((slot) => {
    if (slot.providerId !== candidate.providerId) return false;
    if (slot.date !== candidate.date) return false;

    const exStart = parseTimeToMinutes(slot.startTime);
    const exEnd =
      slot.endTime && parseTimeToMinutes(slot.endTime) > exStart
        ? parseTimeToMinutes(slot.endTime) + (slot.bufferMinutes || 0)
        : exStart + Math.max(15, slot.durationMinutes) + (slot.bufferMinutes || 0);

    // Classic half-open interval overlap: [candStart, candEnd) intersects [exStart, exEnd)
    return candStart < exEnd && exStart < candEnd;
  });
}
