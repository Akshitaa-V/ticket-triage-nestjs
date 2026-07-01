import { Module } from '@nestjs/common';
import { TriageController } from './triage.controller';
import { TriageService } from './triage.service';

/**
 * TriageModule encapsulates the triage feature as a self-contained
 * NestJS module. Controller and service are declared here and
 * imported into AppModule. This is the standard NestJS feature
 * module pattern used in production NestJS applications.
 */
@Module({
  controllers: [TriageController],
  providers: [TriageService],
})
export class TriageModule {}
