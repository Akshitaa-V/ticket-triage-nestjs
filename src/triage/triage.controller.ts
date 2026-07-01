import { Controller, Post, Body, Get, HttpCode } from '@nestjs/common';
import { TriageService } from './triage.service';
import { CreateTicketDto } from './dto/create-ticket.dto';

/**
 * TriageController handles HTTP routing only.
 * All business logic lives in TriageService — the controller's
 * sole responsibility is to accept a request, pass it to the
 * service, and return the result. This is the NestJS
 * controller/service separation pattern.
 */
@Controller()
export class TriageController {
  constructor(private readonly triageService: TriageService) {}

  @Get('health')
  @HttpCode(200)
  health(): { status: string } {
    return { status: 'ok' };
  }

  @Post('tickets')
  @HttpCode(200)
  createTicket(@Body() dto: CreateTicketDto) {
    return this.triageService.triage(dto);
  }
}
