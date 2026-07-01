/**
 * Data Transfer Object for an incoming ticket.
 * Defines the shape and types the controller accepts.
 * Mirrors the TicketInput interface from the Express version,
 * now expressed as a NestJS DTO class.
 */
export class CreateTicketDto {
  id!: string;
  subject!: string;
  body!: string;
}
