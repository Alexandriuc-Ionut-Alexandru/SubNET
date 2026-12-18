import { Column, CreateDateColumn, Entity, Index, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { User } from './User';
import { DnsRecord } from './DnsRecord';
import { DnsHealthCheck } from './DnsHealthCheck';
import { DnsNameserver } from './DnsNameserver';

// Conditia pentru zonele "vii" (nesterse logic), folosita de indexul unic si de upsert-ul din seed
export const ZONE_NOT_DELETED = '"is_deleted" = false';

// Lab9: domeniul este unic doar intre zonele nesterse (index unic PARTIAL),
// ca un domeniu sters logic sa poata fi adaugat din nou ca zona noua.
@Index('UQ_dns_zones_domain_name_active', ['domainName'], { unique: true, where: ZONE_NOT_DELETED })
@Entity({ name: 'dns_zones' })
export class DnsZone {
  @PrimaryGeneratedColumn({ name: 'id' })
  id: number;

  // Cheie straina -> users(id)
  @Column({ name: 'user_id', type: 'int' })
  userId: number;

  @ManyToOne(() => User, (u) => u.zones, { onDelete: 'CASCADE', nullable: false })
  @JoinColumn({ name: 'user_id' })
  user: User;

  @Column({ name: 'domain_name', type: 'varchar', length: 255 })
  domainName: string;

  @Column({ name: 'status', type: 'varchar', length: 30, default: 'active' })
  status: string;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  // Lab4 - Ex. 5: proprietati noi
  @Column({ name: 'dnssec_enabled', type: 'boolean', default: false })
  dnssecEnabled: boolean;

  @Column({ name: 'default_ttl', type: 'int', default: 3600 })
  defaultTtl: number;

  // Lab9 - stergere logica (soft delete): zona ramane in baza, doar marcata ca stearsa.
  // Id-ul ei este cheie straina in dns_records, dns_nameservers, dns_health_checks si
  // dns_audit_logs; o stergere fizica ar sterge (CASCADE) tot istoricul legat de ea.
  @Column({ name: 'is_deleted', type: 'boolean', default: false })
  isDeleted: boolean;

  @Column({ name: 'deleted_at', type: 'timestamptz', nullable: true })
  deletedAt: Date | null;

  // Relatie LAZY (tipul Promise<> + lazy: true): inregistrarile se incarca
  // abia cand se face `await zone.records` (o interogare separata).
  // Pot fi incarcate si EAGER, per interogare, cu find({ relations: { records: true } }).
  @OneToMany(() => DnsRecord, (r) => r.zone, { lazy: true })
  records: Promise<DnsRecord[]>;

  @OneToMany(() => DnsHealthCheck, (h) => h.zone)
  healthChecks: DnsHealthCheck[];

  @OneToMany(() => DnsNameserver, (n) => n.zone)
  nameservers: DnsNameserver[];
}
