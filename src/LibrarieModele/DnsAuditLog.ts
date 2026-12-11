import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { User } from './User';
import { DnsZone } from './DnsZone';

@Entity({ name: 'dns_audit_logs' })
export class DnsAuditLog {
  @PrimaryGeneratedColumn({ name: 'id' })
  id: number;

  // Chei straine optionale: logul ramane si dupa stergerea userului / zonei
  @Column({ name: 'user_id', type: 'int', nullable: true })
  userId: number | null;

  @ManyToOne(() => User, { onDelete: 'SET NULL', nullable: true })
  @JoinColumn({ name: 'user_id' })
  user: User | null;

  @Column({ name: 'zone_id', type: 'int', nullable: true })
  zoneId: number | null;

  @ManyToOne(() => DnsZone, { onDelete: 'SET NULL', nullable: true })
  @JoinColumn({ name: 'zone_id' })
  zone: DnsZone | null;

  @Column({ name: 'action', type: 'varchar', length: 60 })
  action: string;

  @Column({ name: 'details', type: 'text', nullable: true })
  details: string | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;
}
