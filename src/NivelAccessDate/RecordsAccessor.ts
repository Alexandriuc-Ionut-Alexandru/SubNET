import type { DataSource, Repository } from 'typeorm';
import { DnsAuditLog, DnsRecord, DnsZone } from '../LibrarieModele';

// Lab6: accesorul pentru entitatea DnsRecord (a doua entitate, cu cheie straina zone_id -> dns_zones).
// Folosit de RecordsController; lucreaza prin ORM pe baza Code First din Lab4.
//
// Lab9: inregistrarile zonelor sterse logic nu se mai afiseaza (filtrul zone.isDeleted = false),
// iar o inregistrare se poate sterge FIZIC (id-ul ei nu este cheie straina in alt tabel).
export class RecordsAccessor {
  private readonly records: Repository<DnsRecord>;
  private readonly zones: Repository<DnsZone>;

  constructor(private readonly ctx: DataSource) {
    this.records = ctx.getRepository(DnsRecord);
    this.zones = ctx.getRepository(DnsZone);
  }

  // Index: inregistrarile zonelor nesterse, impreuna cu zona (FK) si proprietarul zonei
  // -> un singur SELECT cu JOIN pe dns_zones si users
  getAllRecords(): Promise<DnsRecord[]> {
    return this.records.find({
      where: { zone: { isDeleted: false } },
      relations: { zone: { user: true } },
      order: { zone: { domainName: 'ASC' }, recordType: 'ASC', hostName: 'ASC', id: 'ASC' },
    });
  }

  // O inregistrare (dintr-o zona nestearsa), cu zona si proprietarul (pentru pagina de confirmare Delete)
  getRecordById(id: number): Promise<DnsRecord | null> {
    return this.records.findOne({ where: { id, zone: { isDeleted: false } }, relations: { zone: { user: true } } });
  }

  // AddEntity: insereaza o inregistrare noua si o intoarce cu id-ul generat
  async addRecord(
    data: Pick<DnsRecord, 'zoneId' | 'recordType' | 'hostName' | 'recordValue' | 'ttl' | 'priority'>,
  ): Promise<DnsRecord> {
    return this.records.save(this.records.create(data));
  }

  // Lab9 - DeleteEntity (stergere FIZICA): DELETE FROM dns_records.
  // Nicio alta entitate nu are cheie straina spre dns_records, deci nu se sterge nimic in cascada.
  // Ca istoricul aplicatiei sa nu se piarda, continutul inregistrarii se pastreaza in dns_audit_logs
  // (in aceeasi tranzactie). Intoarce inregistrarea stearsa sau null daca nu exista.
  async deleteRecord(id: number): Promise<DnsRecord | null> {
    return this.ctx.transaction(async (em) => {
      const record = await em.findOne(DnsRecord, { where: { id, zone: { isDeleted: false } }, relations: { zone: true } });
      if (!record) return null;

      const result = await em.delete(DnsRecord, { id });
      if (!result.affected) return null;   // stearsa intre timp de alta cerere

      await em.insert(DnsAuditLog, {
        userId: record.zone.userId,
        zoneId: record.zoneId,
        action: 'RECORD_DELETED',
        details: JSON.stringify({
          id: record.id,
          type: record.recordType,
          host: record.hostName,
          value: record.recordValue,
          ttl: record.ttl,
          priority: record.priority,
        }),
      });
      return record;
    });
  }

  // Exista deja exact aceeasi inregistrare in zona?
  recordExists(zoneId: number, recordType: string, hostName: string, recordValue: string): Promise<boolean> {
    return this.records.existsBy({ zoneId, recordType, hostName, recordValue });
  }

  // Pentru lista de selectie "Zona" (cheia straina): doar zonele nesterse
  getAllZones(): Promise<DnsZone[]> {
    return this.zones.find({ where: { isDeleted: false }, relations: { user: true }, order: { domainName: 'ASC' } });
  }

  getZoneById(id: number): Promise<DnsZone | null> {
    return this.zones.findOneBy({ id, isDeleted: false });
  }
}
