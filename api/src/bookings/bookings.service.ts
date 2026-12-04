import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { BookingStatus, Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateBookingDto } from './dto/create-booking.dto.js';

@Injectable()
export class BookingsService {
  constructor(private readonly prisma: PrismaService) {}

  private parseSlot(dto: CreateBookingDto) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dto.bookingDate) || !/^([01]\d|2[0-3]):[0-5]\d$/.test(dto.startTime) || !/^([01]\d|2[0-3]):[0-5]\d$/.test(dto.endTime)) {
      throw new BadRequestException('bookingDate must be YYYY-MM-DD and times must be HH:mm');
    }
    const date = new Date(`${dto.bookingDate}T00:00:00.000Z`);
    if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== dto.bookingDate) {
      throw new BadRequestException('Invalid booking date');
    }
    const startMinutes = Number(dto.startTime.slice(0, 2)) * 60 + Number(dto.startTime.slice(3));
    const endMinutes = Number(dto.endTime.slice(0, 2)) * 60 + Number(dto.endTime.slice(3));
    if (endMinutes <= startMinutes) throw new BadRequestException('endTime must be later than startTime');
    const startTime = new Date(Date.UTC(1970, 0, 1, Math.floor(startMinutes / 60), startMinutes % 60));
    const endTime = new Date(Date.UTC(1970, 0, 1, Math.floor(endMinutes / 60), endMinutes % 60));
    const startAt = new Date(`${dto.bookingDate}T${dto.startTime}:00.000Z`);
    if (startAt.getTime() <= Date.now()) throw new BadRequestException('Bookings must be in the future');
    return { date, startTime, endTime, startMinutes, endMinutes };
  }

  async create(userId: number, dto: CreateBookingDto) {
    const slot = this.parseSlot(dto);
    try {
      return await this.prisma.$transaction(async (tx) => {
        const space = await tx.space.findUnique({ where: { id: dto.spaceId }, select: { id: true, isAvailable: true } });
        if (!space) throw new NotFoundException('Space not found');
        if (!space.isAvailable) throw new ConflictException('This space is not available for booking');

        const conflict = await tx.booking.findFirst({
          where: {
            spaceId: dto.spaceId,
            bookingDate: slot.date,
            status: { in: [BookingStatus.PENDING, BookingStatus.CONFIRMED] },
            startTime: { lt: slot.endTime },
            endTime: { gt: slot.startTime },
          },
          select: { id: true },
        });
        if (conflict) throw new ConflictException('The space is already booked for part of this time slot');

        return tx.booking.create({
          data: { userId, spaceId: dto.spaceId, bookingDate: slot.date, startTime: slot.startTime, endTime: slot.endTime },
          include: {
            space: true,
            user: { select: { id: true, name: true, email: true } },
          },
        });
      }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2034') {
        throw new ConflictException('A booking was created concurrently; please retry');
      }
      throw error;
    }
  }

  findMyBookings(userId: number) {
    return this.prisma.booking.findMany({
      where: { userId },
      orderBy: [
        { bookingDate: 'asc' },
        { startTime: 'asc' },
      ],
      include: {
        space: true,
      },
    });
  }

  findAll() {
    return this.prisma.booking.findMany({
      orderBy: [{ bookingDate: 'asc' }, { startTime: 'asc' }],
      include: { space: true, user: { select: { id: true, name: true, email: true, role: true } } },
    });
  }

  async findOne(id: number) {
    const booking = await this.prisma.booking.findUnique({
      where: { id },
      include: { space: true, user: { select: { id: true, name: true, email: true, role: true } } },
    });
    if (!booking) throw new NotFoundException('Booking not found');
    return booking;
  }

  async update(id: number, status: BookingStatus) {
    const booking = await this.findOne(id);
    const allowed: Record<BookingStatus, BookingStatus[]> = {
      PENDING: [BookingStatus.CONFIRMED, BookingStatus.CANCELLED],
      CONFIRMED: [BookingStatus.CANCELLED],
      CANCELLED: [],
    };
    if (!allowed[booking.status].includes(status)) {
      throw new BadRequestException(`Cannot change booking from ${booking.status} to ${status}`);
    }
    return this.prisma.booking.update({
      where: { id }, data: { status },
      include: { space: true, user: { select: { id: true, name: true, email: true, role: true } } },
    });
  }
}
