# Ticket Triage API — NestJS

A NestJS REST API implementing a ticket classification and routing pipeline,
migrated from an earlier Express + TypeScript implementation
([ticket-triage-ts](https://github.com/Akshitaa-V/ticket-triage-ts)).

## Why this exists

The Express version proved the decision logic worked in TypeScript. This
version migrates that same logic into the NestJS controller/service/module
pattern — the production architecture used in real NestJS applications —
to get hands-on experience with the framework's dependency injection,
module system, and testing utilities.

## Structure

```
src/
  triage/
    dto/
      create-ticket.dto.ts   # Typed input shape
    triage.service.ts        # All business logic (Injectable)
    triage.controller.ts     # HTTP layer only — delegates to service
    triage.module.ts         # Feature module wiring controller + service
    triage.spec.ts           # Jest tests: service unit + controller integration
  app.module.ts              # Root module importing TriageModule
  main.ts                    # Bootstrap
```

## Decision pipeline

POST /tickets → validate → classify → prioritize → route

- Validation guard: rejects malformed payloads (NestJS BadRequestException → HTTP 400)
- Classification: keyword rules → billing / technical / account / general
- Prioritization: urgent-language detection → high / medium / low
- Routing: high priority or billing/account → escalation; otherwise → auto_response

## Running it

```bash
npm install
npm run start
```

```bash
curl http://localhost:3000/health
curl -X POST http://localhost:3000/tickets \
  -H "Content-Type: application/json" \
  -d '{"id":"1","subject":"URGENT outage","body":"site is down"}'
```

## Testing

```bash
npm test
```

16 tests (Jest + NestJS TestingModule): service unit tests and controller
integration tests. All 16 pass.

## Stack

NestJS, TypeScript, Jest, Node.js. Fully offline, no external dependencies.
