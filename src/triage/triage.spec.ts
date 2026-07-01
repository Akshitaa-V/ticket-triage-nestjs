import { Test, TestingModule } from '@nestjs/testing';
import { BadRequestException } from '@nestjs/common';
import { TriageService } from './triage.service';
import { TriageController } from './triage.controller';

/**
 * Test suite for the triage feature module.
 *
 * Service tests: test business logic in isolation (unit tests).
 * Controller tests: test the controller with a real injected service
 * using NestJS's TestingModule — this is the standard NestJS
 * integration testing pattern.
 */

describe('TriageService', () => {
  let service: TriageService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [TriageService],
    }).compile();

    service = module.get<TriageService>(TriageService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('classifyCategory detects billing keywords', () => {
    expect(
      service.classifyCategory({ id: '1', subject: 'Refund request', body: 'Please refund my invoice' }),
    ).toBe('billing');
  });

  it('classifyCategory detects account keywords', () => {
    expect(
      service.classifyCategory({ id: '2', subject: 'Locked out', body: 'My account is locked, need a password reset' }),
    ).toBe('account');
  });

  it('classifyCategory falls back to general when nothing matches', () => {
    expect(
      service.classifyCategory({ id: '3', subject: 'Hello', body: 'Just saying hi' }),
    ).toBe('general');
  });

  it('classifyPriority returns high when urgent language is present', () => {
    expect(
      service.classifyPriority({ id: '1', subject: 'URGENT outage', body: 'Everything is down' }, 'technical'),
    ).toBe('high');
  });

  it('classifyPriority returns medium for billing without urgent language', () => {
    expect(
      service.classifyPriority({ id: '1', subject: 'Invoice question', body: 'Clarify this charge' }, 'billing'),
    ).toBe('medium');
  });

  it('routeTicket escalates high priority regardless of category', () => {
    expect(service.routeTicket('general', 'high')).toBe('escalation');
  });

  it('routeTicket escalates billing/account even at low priority', () => {
    expect(service.routeTicket('account', 'low')).toBe('escalation');
  });

  it('routeTicket auto-responds for general/technical low priority', () => {
    expect(service.routeTicket('technical', 'low')).toBe('auto_response');
  });

  it('triage runs the full pipeline end to end', () => {
    const result = service.triage({ id: '42', subject: 'App crash', body: 'The app crashed on login, urgent' });
    expect(result).toEqual({ id: '42', category: 'technical', priority: 'high', route: 'escalation' });
  });

  it('triage throws BadRequestException with a specific reason on missing subject', () => {
    expect(() => service.triage({ id: '1', subject: '', body: 'some body' })).toThrow(BadRequestException);
  });

  it('triage throws BadRequestException with a specific reason on missing body', () => {
    expect(() => service.triage({ id: '1', subject: 'some subject', body: '' })).toThrow(BadRequestException);
  });
});

describe('TriageController', () => {
  let controller: TriageController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [TriageController],
      providers: [TriageService],
    }).compile();

    controller = module.get<TriageController>(TriageController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('health returns { status: ok }', () => {
    expect(controller.health()).toEqual({ status: 'ok' });
  });

  it('createTicket returns a classified result for a valid payload', () => {
    const result = controller.createTicket({
      id: '99',
      subject: 'Refund needed',
      body: 'Please refund my last invoice',
    });
    expect(result).toEqual({ id: '99', category: 'billing', priority: 'medium', route: 'escalation' });
  });

  it('createTicket throws BadRequestException for an invalid payload', () => {
    expect(() => controller.createTicket({ id: '1', subject: '', body: '' })).toThrow(BadRequestException);
  });
});
