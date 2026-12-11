import { Expose, Transform, Type } from 'class-transformer';

// Lab7 - Ex. 2: modelele returnate de API, diferite de entitatile din baza de date.
// Decoratorii @Expose / @Transform / @Type sunt "configurarea mapper-ului"
// (echivalentul CreateMap<DnsZone, ZoneDto>().ForMember(...) din AutoMapper).
// Doar campurile marcate cu @Expose ajung in raspuns: entitatea nu este expusa direct.

// O inregistrare DNS, cu nume mai scurte decat coloanele din tabel
export class RecordDto {
  @Expose() id: number;
  @Expose({ name: 'recordType' }) type: string;      // dns_records.record_type
  @Expose({ name: 'hostName' }) host: string;        // dns_records.host_name
  @Expose({ name: 'recordValue' }) value: string;    // dns_records.record_value
  @Expose() ttl: number;
  // Prioritatea are sens doar pentru MX; pentru restul se intoarce null
  @Expose() @Transform(({ obj }) => (obj.recordType === 'MX' ? obj.priority : null)) priority: number | null;
}

export class NameserverDto {
  @Expose() hostName: string;
  @Expose() ipAddress: string | null;
  @Expose() isPrimary: boolean;
}

// Folosit de GET /api/zones (lista): zona "aplatizata" cu datele proprietarului
export class ZoneDto {
  @Expose() id: number;
  @Expose() domainName: string;
  @Expose() status: string;
  @Expose() defaultTtl: number;
  @Expose() dnssecEnabled: boolean;
  @Expose() createdAt: Date;

  // Flattening: users.id / full_name / email -> ownerId / ownerName / ownerEmail
  @Expose({ name: 'userId' }) ownerId: number;
  @Expose() @Transform(({ obj }) => obj.user?.fullName ?? null) ownerName: string | null;
  @Expose() @Transform(({ obj }) => obj.user?.email ?? null) ownerEmail: string | null;
}

// Folosit de GET /api/zones/:id, POST si PUT: zona + nameservere + inregistrari
export class ZoneDetailsDto extends ZoneDto {
  @Expose() @Type(() => NameserverDto) nameservers: NameserverDto[];
  @Expose() @Type(() => RecordDto) records: RecordDto[];
  @Expose() @Transform(({ obj }) => (Array.isArray(obj.records) ? obj.records.length : 0)) recordCount: number;
}
