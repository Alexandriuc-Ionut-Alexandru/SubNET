import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { DnsZone } from './DnsZone';

// Lab4 - Ex. 5: model nou. Serverele de nume (NS) autoritative ale unei zone.
@Entity({ name: 'dns_nameservers' })
export class DnsNameserver {
  @PrimaryGeneratedColumn({ name: 'id' })
  id: number;

  // Cheie straina -> dns_zones(id)
  @Column({ name: 'zone_id', type: 'int' })
  zoneId: number;

  @ManyToOne(() => DnsZone, (z) => z.nameservers, { onDelete: 'CASCADE', nullable: false })
  @JoinColumn({ name: 'zone_id' })
  zone: DnsZone;

  @Column({ name: 'host_name', type: 'varchar', length: 255 })
  hostName: string;

  // IPv4 sau IPv6 (max 45 caractere)
  @Column({ name: 'ip_address', type: 'varchar', length: 45, nullable: true })
  ipAddress: string | null;

  @Column({ name: 'is_primary', type: 'boolean', default: false })
  isPrimary: boolean;
}
