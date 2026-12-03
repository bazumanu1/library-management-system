import { IsDateString, IsInt, Matches, Min } from 'class-validator';

export class CreateBookingDto {
  @IsInt()
  @Min(1)
  spaceId!: number;

  // Date-only ISO form with calendar validation (including leap-day rules).
  @Matches(/^\d{4}-\d{2}-\d{2}$/)
  @IsDateString({ strict: true })
  bookingDate!: string;

  @Matches(/^([01]\d|2[0-3]):[0-5]\d$/)
  startTime!: string;

  @Matches(/^([01]\d|2[0-3]):[0-5]\d$/)
  endTime!: string;
}
