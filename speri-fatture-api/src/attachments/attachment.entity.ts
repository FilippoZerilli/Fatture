import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, Index } from 'typeorm';

export type AttachmentType = 'ODA';

@Entity('attachments')
export class AttachmentEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Index()
  @Column()
  requestId!: string;

  @Column({ type: 'varchar' })
  type!: AttachmentType;

  @Column()
  originalName!: string;

  @Column()
  storedName!: string;

  @Column()
  mimeType!: string;

  @Column({ type: 'int' })
  size!: number;

  @Column()
  storagePath!: string;

  @Column()
  uploadedBy!: string;

  @CreateDateColumn()
  uploadedAt!: Date;
}