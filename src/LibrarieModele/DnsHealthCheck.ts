import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { DnsZone } from './DnsZone';

@Entity({ name: 'dns_health_checks' })
export class DnsHealthCheck {
  @PrimaryGeneratedColumn({ name: 'id' })
  id: number;

  // Cheie straina -> dns_zones(id)
  @Column({ name: 'zone_id', type: 'int' })
  zoneId: number;

  @ManyToOne(() => DnsZone, (z) => z.healthChecks, { onDelete: 'CASCADE', nullable: false })
  @JoinColumn({ name: 'zone_id' })
  zone: DnsZone;

  @Column({ name: 'check_status', type: 'varchar', length: 30, default: 'ok' })
  checkStatus: string;

  @Column({ name: 'response_ms', type: 'int', default: 15 })
  responseMs: number;

  @CreateDateColumn({ name: 'checked_at', type: 'timestamptz' })
  checkedAt: Date;
}
