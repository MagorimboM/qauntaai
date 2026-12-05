import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_FILTER, APP_GUARD } from '@nestjs/core';
import { ThrottlerModule, ThrottlerGuard } from '@nestjs/throttler';
import { SentryModule, SentryGlobalFilter } from '@sentry/nestjs/setup';
import {ProxyAwareThrottlerGuard} from"@/common/guards/proxyAwareThrottlerGuard"
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AssistantModule } from '@/modules/assistant/assistant.module';
import { FilesModule } from '@/modules/documents/documents.module';
import { AuthModule } from './auth/auth.module';
import { SettingsModule } from '@/modules/settings/settings.module';
import { DashBoardModule } from '@/modules/dashboard/dashboard.module';
import { ProjectsModule } from '@/modules/projects/projects.module';
import { QuantityTakeOffsModule } from '@/modules/quantityTakeOffs/qto.module';
import { RecipeLibraryModule } from '@/modules/recipeLibrary/recipeLibrary.module';
import { WorkspaceModule } from '@/modules/workspace/workspace.module';
import { RecipeBuilderModule } from '@/modules/recipeBuilder/recipe.builder.module';
import { ClerkAuthGuard } from '@/auth/services/clerk.guard';

// NOTE :: [auth] ClerkAuthGuard is registered globally via APP_GUARD --
// every route in every module above is protected by default. The one
// exception is the Clerk webhook (auth.controller.ts's handleClerkWebhook),
// marked with @Public() since it authenticates via its own Svix signature,
// not a user's session token.
//
// NOTE :: [rate limiting] ThrottlerGuard is also global: 100 requests per
// minute per client on every route. Expensive routes (AI, uploads) override
// it with @Throttle({ default: { ttl: 60_000, limit: 10 } }). The webhook
// is also marked @SkipThrottle().

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    ThrottlerModule.forRoot([{ ttl: 60_000, limit: 100 }]),
    SentryModule.forRoot(),
    AssistantModule,
    FilesModule,
    AuthModule,
    SettingsModule,
    DashBoardModule,
    ProjectsModule,
    QuantityTakeOffsModule,
    RecipeLibraryModule,
    WorkspaceModule,
    RecipeBuilderModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    // Reports unhandled backend errors to Sentry.
    { provide: APP_FILTER, useClass: SentryGlobalFilter },
    // Guards run in registration order. Throttler first, so floods and
    // brute-force attempts are rejected before Clerk token verification.
    { provide: APP_GUARD, useClass: ProxyAwareThrottlerGuard },
    { provide: APP_GUARD, useClass: ClerkAuthGuard },
  ],
})
export class AppModule {}