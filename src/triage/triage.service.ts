import { Injectable, BadRequestException } from '@nestjs/common';
import { CreateTicketDto } from './dto/create-ticket.dto';

/**
 * TriageService contains all business logic for ticket classification
 * and routing. Migrated from the Express version's triage.ts module
 * into a NestJS Injectable service, making it independently testable
 * and injectable into any controller or other service.
 *
 * The decision pipeline is unchanged: validate → classify → prioritize → route.
 */

export type Priority = 'low' | 'medium' | 'high';
export type Category = 'billing' | 'technical' | 'account' | 'general';
export type RouteDecision = 'auto_response' | 'escalation';

export interface TriageResult {
  id: string;
  category: Category;
  priority: Priority;
  route: RouteDecision;
}

const KEYWORDS: Record<Category, string[]> = {
  billing: ['invoice', 'payment', 'charge', 'refund', 'subscription', 'price'],
  technical: ['error', 'bug', 'crash', 'not working', 'broken', 'failed'],
  account: ['password', 'login', 'account', 'access', 'locked', 'reset'],
  general: [],
};

const URGENT_WORDS = ['urgent', 'asap', 'immediately', 'critical', 'down', 'outage'];

@Injectable()
export class TriageService {
  /**
   * Guard: validates the payload before any classification runs.
   * Throws BadRequestException (maps to HTTP 400) with a specific reason
   * instead of letting malformed requests silently proceed.
   */
  private validate(dto: CreateTicketDto): void {
    if (!dto.id || dto.id.trim() === '') {
      throw new BadRequestException("Field 'id' is required and must be a non-empty string.");
    }
    if (!dto.subject || dto.subject.trim() === '') {
      throw new BadRequestException("Field 'subject' is required and must be a non-empty string.");
    }
    if (!dto.body || dto.body.trim() === '') {
      throw new BadRequestException("Field 'body' is required and must be a non-empty string.");
    }
  }

  classifyCategory(dto: CreateTicketDto): Category {
    const text = `${dto.subject} ${dto.body}`.toLowerCase();
    for (const category of Object.keys(KEYWORDS) as Category[]) {
      if (category === 'general') continue;
      if (KEYWORDS[category].some((kw) => text.includes(kw))) {
        return category;
      }
    }
    return 'general';
  }

  classifyPriority(dto: CreateTicketDto, category: Category): Priority {
    const text = `${dto.subject} ${dto.body}`.toLowerCase();
    if (URGENT_WORDS.some((w) => text.includes(w))) return 'high';
    if (category === 'billing' || category === 'account') return 'medium';
    return 'low';
  }

  routeTicket(category: Category, priority: Priority): RouteDecision {
    if (priority === 'high') return 'escalation';
    if (category === 'billing' || category === 'account') return 'escalation';
    return 'auto_response';
  }

  /**
   * Full pipeline entry point called by the controller.
   */
  triage(dto: CreateTicketDto): TriageResult {
    this.validate(dto);
    const category = this.classifyCategory(dto);
    const priority = this.classifyPriority(dto, category);
    const route = this.routeTicket(category, priority);
    return { id: dto.id, category, priority, route };
  }
}
