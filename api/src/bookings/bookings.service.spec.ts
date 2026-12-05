import { describe, expect, it, vi } from 'vitest';
import { BookingStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service.js';
import { BookingsService } from './bookings.service.js';

describe('BookingsService booking validation and conflicts', () => {
  function setup(overrides: { available?: boolean; conflict?: boolean } = {}) {
    const tx = {
      space: { findUnique: vi.fn().mockResolvedValue({ id: 4, isAvailable: overrides.available ?? true }) },
      booking: {
        findFirst: vi.fn().mockResolvedValue(overrides.conflict ? { id: 12 } : null),
        create: vi.fn().mockResolvedValue({ id: 20 }),
      },
    };
    const prisma = {
      $transaction: vi.fn(async (callback: (client: typeof tx) => Promise<unknown>) => callback(tx)),
    } as unknown as PrismaService;
    return { service: new BookingsService(prisma), tx };
  }

  function futureBooking() {
    const when = new Date(Date.now() + 86_400_000);
    const date = when.toISOString().slice(0, 10);
    return { spaceId: 4, bookingDate: date, startTime: '10:00', endTime: '11:00' };
  }

  it('creates a future booking after server-side conflict check', async () => {
    const { service, tx } = setup();
    await expect(service.create(5, futureBooking())).resolves.toEqual({ id: 20 });
    expect(tx.booking.findFirst).toHaveBeenCalledWith(expect.objectContaining({
      where: expect.objectContaining({
        status: { in: [BookingStatus.PENDING, BookingStatus.CONFIRMED] },
      }),
    }));
  });

  it('rejects a conflicting booking', async () => {
    const { service } = setup({ conflict: true });
    await expect(service.create(5, futureBooking())).rejects.toMatchObject({ status: 409 });
  });

  it('rejects an unavailable space and invalid time ordering', async () => {
    const unavailable = setup({ available: false });
    await expect(unavailable.service.create(5, futureBooking())).rejects.toMatchObject({ status: 409 });
    const invalidTime = setup();
    await expect(invalidTime.service.create(5, { ...futureBooking(), startTime: '11:00', endTime: '10:00' })).rejects.toMatchObject({ status: 400 });
  });
});


describe('BookingsService weekly calendar', () => {
  it('returns only active bookings within a valid seven-day range', async () => {
    const findMany = vi.fn().mockResolvedValue([{ id: 9, status: BookingStatus.CONFIRMED }]);
    const prisma = { booking: { findMany } } as unknown as PrismaService;
    const service = new BookingsService(prisma);

    await expect(service.getWeeklyCalendar('2026-12-07', '2026-12-13')).resolves.toEqual([
      { id: 9, status: BookingStatus.CONFIRMED },
    ]);
    expect(findMany).toHaveBeenCalledWith(expect.objectContaining({
      where: expect.objectContaining({
        status: { in: [BookingStatus.PENDING, BookingStatus.CONFIRMED] },
      }),
      select: expect.objectContaining({ space: expect.any(Object) }),
    }));
  });

  it('rejects invalid dates and ranges longer than seven days', async () => {
    const prisma = { booking: { findMany: vi.fn() } } as unknown as PrismaService;
    const service = new BookingsService(prisma);

    await expect(service.getWeeklyCalendar('2026-02-30', '2026-03-01')).rejects.toMatchObject({ status: 400 });
    await expect(service.getWeeklyCalendar('2026-12-01', '2026-12-09')).rejects.toMatchObject({ status: 400 });
    expect(prisma.booking.findMany).not.toHaveBeenCalled();
  });
});
