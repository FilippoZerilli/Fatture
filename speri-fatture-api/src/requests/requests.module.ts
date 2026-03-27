import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { InvoiceRequestEntity } from './request.entity';
import { AttachmentEntity } from '../attachments/attachment.entity';
import { RequestsService } from './requests.service';
import { RequestsController } from './requests.controller';

@Module({
  imports: [TypeOrmModule.forFeature([InvoiceRequestEntity, AttachmentEntity])],
  providers: [RequestsService],
  controllers: [RequestsController],
})
export class RequestsModule {}