import type { DataSource, Repository } from 'typeorm';
import { DnsRecord, DnsZone } from '../LibrarieModele';

// Lab6: accesorul pentru entitatea DnsRecord (a doua entitate, cu cheie straina zone_id -> dns_zones).
// Folosit de RecordsController; lucreaza prin ORM pe baza Code First din Lab4.
export class RecordsAccessor {
  private readonly records: Repository<DnsRecord>;
  private readonly zones: Repository<DnsZone>;

  constructor(ctx: DataSource) {
    this.records = ctx.getRepository(DnsRecord);
    this.zones = ctx.getRepository(DnsZone);
  }

  // Index: toate inregistrarile, impreuna cu zona (FK) si proprietarul zonei
  // -> un singur SELECT cu LEFT JOIN pe dns_zones si users
  getAllRecords(): Promise<DnsRecord[]> {
    return this.records.find({
      relations: { zone: { user: true } },
      order: { zone: { domainName: 'ASC' }, recordType: 'ASC', hostName: 'ASC', id: 'ASC' },
    });
  }

  // AddEntity: insereaza o inregistrare noua si o intoarce cu id-ul generat
  async addRecord(
    data: Pick<DnsRecord, 'zoneId' | 'recordType' | 'hostName' | 'recordValue' | 'ttl' | 'priority'>,
  ): Promise<DnsRecord> {
    return this.records.save(this.records.create(data));
  }

  // Exista deja exact aceeasi inregistrare in zona?
  recordExists(zoneId: number, recordType: string, hostName: string, recordValue: string): Promise<boolean> {
    return this.records.existsBy({ zoneId, recordType, hostName, recordValue });
  }

  // Pentru lista de selectie "Zona" (cheia straina)
  getAllZones(): Promise<DnsZone[]> {
    return this.zones.find({ relations: { user: true }, order: { domainName: 'ASC' } });
  }

  getZoneById(id: number): Promise<DnsZone | null> {
    return this.zones.findOneBy({ id });
  }
}
