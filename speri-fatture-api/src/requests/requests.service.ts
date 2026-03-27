import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { InvoiceRequestEntity, RequestStatus } from './request.entity';
import { AttachmentEntity } from '../attachments/attachment.entity';

@Injectable()
export class RequestsService {
  constructor(
    @InjectRepository(InvoiceRequestEntity) private repo: Repository<InvoiceRequestEntity>,
    @InjectRepository(AttachmentEntity) private attRepo: Repository<AttachmentEntity>,
  ) {}

  private async nextProgressivo(): Promise<number> {
    const row = await this.repo
      .createQueryBuilder('r')
      .select('MAX(r.progressivo)', 'max')
      .getRawOne<{ max: string | null }>();
    const max = row?.max ? Number(row.max) : 0;
    return max + 1;
  }

  async createDraft(userId: string, data: Partial<InvoiceRequestEntity>) {
    const progressivo = await this.nextProgressivo();
    const entity = this.repo.create({
      ...data,
      progressivo,
      status: 'BOZZA',
      createdBy: userId,
    });
    return this.repo.save(entity);
  }

  async list(user: any) {
    const qb = this.repo.createQueryBuilder('r').orderBy('r.createdAt', 'DESC');
    if (user.role !== 'ADMIN') qb.where('r.createdBy = :id', { id: user.sub });
    return qb.getMany();
  }

  async getById(id: string, user: any) {
    const r = await this.repo.findOne({ where: { id } });
    if (!r) throw new NotFoundException();
    if (user.role !== 'ADMIN' && r.createdBy !== user.sub) throw new ForbiddenException();
    return r;
  }

  async updateDraft(id: string, user: any, patch: Partial<InvoiceRequestEntity>) {
    const r = await this.getById(id, user);
    if (r.status !== 'BOZZA') throw new BadRequestException('Modificabile solo in BOZZA');
    Object.assign(r, patch);
    return this.repo.save(r);
  }

  private async hasOdaAttachment(requestId: string): Promise<boolean> {
    const count = await this.attRepo.count({ where: { requestId, type: 'ODA' } });
    return count > 0;
  }

  async submit(id: string, user: any) {
    const r = await this.getById(id, user);
    if (r.status !== 'BOZZA') throw new BadRequestException('Stato non valido');

    const hasOda = await this.hasOdaAttachment(r.id);
    if (!hasOda) throw new BadRequestException('Impossibile inviare: manca allegato ODA');

    r.status = 'INVIATA';
    r.submittedAt = new Date();
    return this.repo.save(r);
  }

  async approve(id: string) {
    const r = await this.repo.findOne({ where: { id } });
    if (!r) throw new NotFoundException();
    if (r.status !== 'INVIATA') throw new BadRequestException('Si approva solo INVIATA');
    r.status = 'APPROVATA';
    r.approvedAt = new Date();
    return this.repo.save(r);
  }

  async setStatus(id: string, status: RequestStatus) {
    const r = await this.repo.findOne({ where: { id } });
    if (!r) throw new NotFoundException();
    r.status = status;
    return this.repo.save(r);
  }
}