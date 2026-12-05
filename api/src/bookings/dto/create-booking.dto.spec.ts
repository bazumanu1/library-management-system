import { describe, expect, it } from 'vitest';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { CreateBookingDto } from './create-booking.dto.js';

const valid = { spaceId: 1, bookingDate: '2027-01-15', startTime: '09:30', endTime: '10:30' };

async function errorsFor(value: Record<string, unknown>) {
  const dto = plainToInstance(CreateBookingDto, value);
  return validate(dto, { whitelist: true, forbidNonWhitelisted: true });
}

describe('CreateBookingDto', () => {
  it('accepts a valid booking payload including every whitelisted field', async () => {
    expect(await errorsFor(valid)).toHaveLength(0);
  });

  it('rejects invalid or impossible calendar dates', async () => {
    expect(await errorsFor({ ...valid, bookingDate: '2027-02-30' })).not.toHaveLength(0);
  });

  it('rejects invalid 24-hour times', async () => {
    expect(await errorsFor({ ...valid, startTime: '24:00' })).not.toHaveLength(0);
    expect(await errorsFor({ ...valid, endTime: '9:30' })).not.toHaveLength(0);
  });

  it('rejects missing required fields', async () => {
    expect(await errorsFor({ spaceId: 1, bookingDate: valid.bookingDate })).not.toHaveLength(0);
  });

  it('rejects non-positive or non-integer space IDs', async () => {
    expect(await errorsFor({ ...valid, spaceId: 0 })).not.toHaveLength(0);
    expect(await errorsFor({ ...valid, spaceId: '1' })).not.toHaveLength(0);
  });
});
