import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, Index } from 'typeorm';

export type RequestStatus = 'BOZZA' | 'INVIATA' | 'APPROVATA' | 'FATTURATA' | 'RESPINTA';

@Entity('invoice_requests')
export class InvoiceRequestEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Index()
  @Column({ type: 'int' })
  progressivo!: number;

  @Column({ type: 'varchar', default: 'BOZZA' })
  status!: RequestStatus;

  // Testata
  @Column({ nullable: true }) rifCommessa?: string;
  @Column({ nullable: true }) titolo?: string;
  @Column({ nullable: true }) rcPmRichiedente?: string;
  @Column({ type: 'date', nullable: true }) data?: string;

  // Cliente (minimo)
  @Column({ nullable: true }) clienteRagioneSociale?: string;
  @Column({ nullable: true }) clientePiva?: string;
  @Column({ nullable: true }) clienteCf?: string;
  @Column({ nullable: true }) clientePec?: string;
  @Column({ nullable: true }) clienteCodiceUnivocoSdi?: string;

  // Corpo
  @Column({ type: 'text', nullable: true }) descrizione?: string;
  @Column({ type: 'numeric', precision: 12, scale: 2, nullable: true }) imponibile?: string;

  @Column()
  createdBy!: string;

  @Column({ type: 'datetime', nullable: true }) submittedAt?: Date;
  @Column({ type: 'datetime', nullable: true }) approvedAt?: Date;

  @CreateDateColumn() createdAt!: Date;
  @UpdateDateColumn() updatedAt!: Date;
}