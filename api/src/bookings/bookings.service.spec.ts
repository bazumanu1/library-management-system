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
