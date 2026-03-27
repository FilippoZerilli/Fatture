import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';

import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { RequestsModule } from './requests/requests.module';
import { AttachmentsModule } from './attachments/attachments.module';

import { UserEntity } from './users/user.entity';
import { InvoiceRequestEntity } from './requests/request.entity';
import { AttachmentEntity } from './attachments/attachment.entity';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),

    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (cfg: ConfigService) => {
        const dbType = cfg.get('DB_TYPE');

        if (dbType === 'sqlite') {
          return {
            type: 'sqlite',
            database: cfg.get('DB_SQLITE_PATH'),
            entities: [UserEntity, InvoiceRequestEntity, AttachmentEntity],
            synchronize: true,
          };
        }

        // pronto per produzione Postgres
        return {
          type: 'postgres',
          host: cfg.get('DB_HOST'),
          port: Number(cfg.get('DB_PORT')),
          username: cfg.get('DB_USER'),
          password: cfg.get('DB_PASSWORD'),
          database: cfg.get('DB_NAME'),
          entities: [UserEntity, InvoiceRequestEntity, AttachmentEntity],
          synchronize: true,
        };
      },
    }),

    AuthModule,
    UsersModule,
    RequestsModule,
    AttachmentsModule,
  ],
})
export class AppModule {}