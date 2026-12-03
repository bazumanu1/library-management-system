import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateSpaceDto } from './dto/create-space.dto.js';
import { UpdateSpaceDto } from './dto/update-space.dto.js';

@Injectable()
export class SpacesService {
  constructor(private readonly prisma: PrismaService) {}

  findAll() {
    return this.prisma.space.findMany({ where: { isAvailable: true }, orderBy: { name: 'asc' } });
  }

  async findOne(id: number) {
    const space = await this.prisma.space.findUnique({ where: { id } });
    if (!space) throw new NotFoundException('Space not found');
    return space;
  }

  create(dto: CreateSpaceDto) {
    return this.prisma.space.create({ data: dto });
  }

  async update(id: number, dto: UpdateSpaceDto) {
    await this.findOne(id);
    return this.prisma.space.update({ where: { id }, data: dto });
  }

  async remove(id: number) {
    await this.findOne(id);
    const bookingCount = await this.prisma.booking.count({ where: { spaceId: id } });
    if (bookingCount > 0) {
      throw new ConflictException('A space with existing bookings cannot be deleted; mark it unavailable instead');
    }

    try {
      return await this.prisma.space.delete({ where: { id } });
    } catch (error) {
      // A booking may have been created after the count; preserve it and turn
      // the FK constraint into a useful 409 rather than risking data loss.
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2003') {
        throw new ConflictException('A space with existing bookings cannot be deleted; mark it unavailable instead');
      }
      throw error;
    }
  }
}
