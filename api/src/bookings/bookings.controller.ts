import { BadRequestException, Body, Controller, Get, Param, ParseIntPipe, Patch, Post, Query, Req, UseGuards } from '@nestjs/common';
import { BookingStatus, Role } from '@prisma/client';
import { Request } from 'express';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { Roles } from '../auth/roles.decorator.js';
import { CreateBookingDto } from './dto/create-booking.dto.js';
import { BookingsService } from './bookings.service.js';

type AuthenticatedRequest = Request & { user: { id: number } };

@Controller('bookings')
export class BookingsController {
  constructor(private readonly service: BookingsService) {}

  @Post()
  @UseGuards(JwtAuthGuardGuard)
  create(@Req() req: AuthenticatedRequest, @Body() dto: CreateBookingDto) {
    return this.service.create(req.user.id, dto);
  }

  @Get('my-bookings')
  @UseGuards(JwtAuthGuard)
  findMyBookings(@Req() req: AuthenticatedRequest) {
    return this.service.findMyBookings(req.user.id);
  }

  // Authenticated patrons can see occupied time slots, but not other patrons' identities.
  @Get('calendar')
  @UseGuards(JwtAuthGuard)
  getWeeklyCalendar(@Query('from') from: string, @Query('to') to: string) {
    if (!from || !to) throw new BadRequestException('Both from and to query parameters are required');
    return this.service.getWeeklyCalendar(from, to);
  }

  @Get()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.LIBRARIAN)
  findAll() { return this.service.findAll(); }

  @Get(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.LIBRARIAN)
  findOne(@Param('id', ParseIntPipe) id: number) { return this.service.findOne(id); }

  @Patch(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.LIBRARIAN)
  update(@Param('id', ParseIntPipe) id: number, @Body() body: { status: BookingStatus }) {
    if (!body || !Object.values(BookingStatus).includes(body.status)) throw new BadRequestException('A valid status is required');
    return this.service.update(id, body.status);
  }
}
