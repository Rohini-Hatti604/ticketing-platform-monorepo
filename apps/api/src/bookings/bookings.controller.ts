import { Controller, Get, Post, Body, Param, ParseIntPipe, Query } from '@nestjs/common';
import { BookingsService } from './bookings.service';
import { CreateBookingDto } from './dto/create-booking.dto';

@Controller('bookings')
export class BookingsController {
  constructor(private readonly bookingsService: BookingsService) {}

  @Post()
  async create(@Body() createBookingDto: CreateBookingDto) {
    return this.bookingsService.create(createBookingDto);
  }

  @Get()
  async findAll(
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('eventId') eventId?: string,
    @Query('userEmail') userEmail?: string,
  ) {
    return this.bookingsService.findAll({
      page: page ? parseInt(page) : 1,
      limit: limit ? parseInt(limit) : 10,
      eventId: eventId ? parseInt(eventId) : undefined,
      userEmail: userEmail,
    });
  }

  @Get(':id')
  async findOne(@Param('id', ParseIntPipe) id: number) {
    return this.bookingsService.findOne(id);
  }

  @Get('event/:eventId')
  async findByEvent(@Param('eventId', ParseIntPipe) eventId: number) {
    return this.bookingsService.findByEvent(eventId);
  }
}