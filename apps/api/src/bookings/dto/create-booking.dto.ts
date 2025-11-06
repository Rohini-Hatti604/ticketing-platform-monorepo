import { IsString, IsNumber, IsEmail, Min } from 'class-validator';

export class CreateBookingDto {
  @IsNumber()
  eventId!: number;

  @IsEmail()
  userEmail!: string;

  @IsNumber()
  @Min(1)
  quantity!: number;
}