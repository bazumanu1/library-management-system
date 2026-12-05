import { INestApplication } from '@nestjs/common';
import { vi } from 'vitest';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { JwtAuthGuard } from '../src/auth/jwt-auth.guard.js';
import { RolesGuard } from '../src/auth/roles.guard.js';
import { BookingsController } from '../src/bookings/bookings.controller.js';
import { BookingsService } from '../src/bookings/bookings.service.js';

describe('BookingsController (e2e)', () => {
  let app: INestApplication<App>;
  const bookingsService = {
    create: vi.fn().mockResolvedValue({ id: 21, status: 'PENDING' }),
    findMyBookings: vi.fn().mockResolvedValue([]),
    getWeeklyCalendar: vi.fn().mockResolvedValue([
      {
        id: 21,
        spaceId: 3,
        bookingDate: '2026-12-07T00:00:00.000Z',
        startTime: '1970-01-01T10:00:00.000Z',
        endTime: '1970-01-01T11:00:00.000Z',
        status: 'PENDING',
        space: { id: 3, name: 'Quiet Study Room', location: 'First floor' },
      },
    ]),
  };

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      controllers: [BookingsController],
      providers: [{ provide: BookingsService, useValue: bookingsService }],
    })
      .overrideGuard(JwtAuthGuard)
      .useValue({
        canActivate: (context: { switchToHttp: () => { getRequest: () => { user?: { id: number } } } }) => {
          context.switchToHttp().getRequest().user = { id: 5 };
          return true;
        },
      })
      .overrideGuard(RolesGuard)
      .useValue({ canActivate: () => true })
      .compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('returns the requested weekly calendar range to an authenticated patron', async () => {
    await request(app.getHttpServer())
      .get('/bookings/calendar?from=2026-12-07&to=2026-12-13')
      .expect(200)
      .expect((response) => {
        expect(response.body).toHaveLength(1);
        expect(response.body[0].space.name).toBe('Quiet Study Room');
      });

    expect(bookingsService.getWeeklyCalendar).toHaveBeenCalledWith('2026-12-07', '2026-12-13');
  });

  it('submits a booking request for the authenticated patron', async () => {
    await request(app.getHttpServer())
      .post('/bookings')
      .send({
        spaceId: 3,
        bookingDate: '2026-12-07',
        startTime: '10:00',
        endTime: '11:00',
      })
      .expect(201)
      .expect({ id: 21, status: 'PENDING' });

    expect(bookingsService.create).toHaveBeenCalledWith(5, expect.objectContaining({
      spaceId: 3,
      bookingDate: '2026-12-07',
    }));
  });
});
