import { IsInt, Min } from 'class-validator';

export class CreateBookingDto {
  @IsInt()
  @Min(1)
  spaceId!: number;

  bookingDate!: string;
  startTime!: string;
  endTime!: string;
}
