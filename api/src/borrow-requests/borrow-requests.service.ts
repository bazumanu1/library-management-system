import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { BorrowStatus, Prisma } from '@prisma/client';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateBorrowRequestDto } from './dto/create-borrow-request.dto.js';
import { calculateFine } from './fine-calculator.js';

const activeUserStatuses: BorrowStatus[] = [BorrowStatus.PENDING, BorrowStatus.APPROVED, BorrowStatus.BORROWED];
const inventoryStatuses: BorrowStatus[] = [BorrowStatus.APPROVED, BorrowStatus.BORROWED];

@Injectable()
export class BorrowRequestsService {
  constructor(private readonly prisma: PrismaService, private readonly config: ConfigService) {}

  async create(userId: number, dto: CreateBorrowRequestDto) {
    const periodDays = Number(this.config.get('BORROW_PERIOD_DAYS', '14'));
    if (!Number.isInteger(periodDays) || periodDays < 1) {
      throw new BadRequestException('BORROW_PERIOD_DAYS must be a positive integer');
    }

    try {
      return await this.prisma.$transaction(async (tx) => {
        const book = await tx.book.findUnique({ where: { id: dto.bookId }, select: { id: true, title: true, author: true, totalCopies: true } });
        if (!book) throw new NotFoundException('Book not found');

        const existing = await tx.borrowRequest.findFirst({
          where: { userId, bookId: book.id, status: { in: activeUserStatuses } },
          select: { id: true },
        });
        if (existing) throw new ConflictException('You already have an active request for this book');

        const unavailable = await tx.borrowRequest.count({ where: { bookId: book.id, status: { in: inventoryStatuses } } });
        if (unavailable >= book.totalCopies) throw new ConflictException('No copies of this book are currently available');

        const dueDate = new Date();
        dueDate.setUTCDate(dueDate.getUTCDate() + periodDays);
        return tx.borrowRequest.create({
          data: { userId, bookId: book.id, dueDate },
          include: { book: { select: { id: true, title: true, author: true, isbn: true } } },
        });
      }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2034') {
        throw new ConflictException('Availability changed while processing; please retry');
      }
      throw error;
    }
  }

  findAll(status?: BorrowStatus) {
    return this.prisma.borrowRequest.findMany({
      where: status ? { status } : undefined,
      orderBy: { requestDate: 'desc' },
      include: {
        user: { select: { id: true, name: true, email: true, role: true } },
        book: { select: { id: true, title: true, author: true, isbn: true } },
      },
    });
  }

  async findOne(id: number) {
    const request = await this.prisma.borrowRequest.findUnique({
      where: { id },
      include: {
        user: { select: { id: true, name: true, email: true, role: true } },
        book: { select: { id: true, title: true, author: true, isbn: true } },
      },
    });
    if (!request) throw new NotFoundException('Borrow request not found');
    return request;
  }

  async update(id: number, status: BorrowStatus) {
    const current = await this.findOne(id);
    const allowed: Record<BorrowStatus, BorrowStatus[]> = {
      PENDING: [BorrowStatus.APPROVED, BorrowStatus.REJECTED],
      APPROVED: [BorrowStatus.BORROWED, BorrowStatus.REJECTED],
      BORROWED: [BorrowStatus.RETURNED],
      REJECTED: [],
      RETURNED: [],
    };
    if (!allowed[current.status].includes(status)) {
      throw new BadRequestException(`Cannot change borrow request from ${current.status} to ${status}`);
    }

    const data: Prisma.BorrowRequestUpdateInput = { status };
    const now = new Date();
    if (status === BorrowStatus.APPROVED) data.approvedAt = now;
    if (status === BorrowStatus.BORROWED) data.borrowedAt = now;
    if (status === BorrowStatus.RETURNED) {
      const rate = Number(this.config.get('BORROW_FINE_RATE_PER_DAY', '20'));
      try {
        data.returnedAt = now;
        data.fineAmount = calculateFine(current.dueDate, now, rate);
      } catch (error) {
        if (error instanceof RangeError) throw new BadRequestException(error.message);
        throw error;
      }
    }
    return this.prisma.borrowRequest.update({
      where: { id },
      data,
      include: {
        user: { select: { id: true, name: true, email: true, role: true } },
        book: { select: { id: true, title: true, author: true, isbn: true } },
      },
    });
  }
}
