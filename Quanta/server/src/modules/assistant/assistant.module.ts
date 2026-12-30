/**
 * assistant.module.ts
 *
 * AssistantModule: wires the assistant's controller, service and repository
 * together so Nest can serve the assistant routes.
 */

import { Module } from '@nestjs/common';
import { AuthModule } from '@/auth/auth.module';
import { AssistantController } from '@/modules/assistant/assistant.controller';
import { AssistantService } from '@/modules/assistant/assistant.service';
import { AssistantRepository } from '@/modules/assistant/assistant.repository';

@Module({
  imports: [AuthModule],
  controllers: [AssistantController],
  providers: [AssistantService, AssistantRepository],
})
export class AssistantModule {}