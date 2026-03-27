import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AttachmentEntity, AttachmentType } from './attachment.entity';

@Injectable()
export class AttachmentsService {
  constructor(@InjectRepository(AttachmentEntity) private repo: Repository<AttachmentEntity>) {}

  create(data: {
    requestId: string;
    type: AttachmentType;
    originalName: string;
    storedName: string;
    mimeType: string;
    size: number;
    storagePath: string;
    uploadedBy: string;
  }) {
    return this.repo.save(this.repo.create(data));
  }

  async get(id: string) {
    const a = await this.repo.findOne({ where: { id } });
    if (!a) throw new NotFoundException();
    return a;
  }
}