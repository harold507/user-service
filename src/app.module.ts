import { AttachmentsModule } from "./attachments/attachments.module.js";
import { ProfileModule } from "./profile/profile.module.js";
import { ApplicationsModule } from './applications/applications.module.js';
import { OffersModule } from './offers/offers.module.js';
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { envSchema } from './config/env.js';
import { DatabaseModule } from './database/database.module.js';
import { HealthModule } from './health/health.module.js';
import { AuthModule } from './auth/auth.module.js';
import { UsersModule } from './users/users.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      validate: (config) => envSchema.parse(config),
    }),
    DatabaseModule,
    HealthModule,
    AuthModule,
    UsersModule,
    OffersModule,
    ApplicationsModule,
    ProfileModule,
    AttachmentsModule,
  ],
})
export class AppModule {}
