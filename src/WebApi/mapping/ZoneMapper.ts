import { plainToInstance, type ClassTransformOptions } from 'class-transformer';
import type { DnsZone } from '../../LibrarieModele';
import { ZoneDto, ZoneDetailsDto } from '../models/ZoneDto';

// Lab7 - Ex. 2: mapper-ul automat (class-transformer, echivalentul AutoMapper din .NET).
// Copiaza automat proprietatile cu acelasi nume si aplica regulile din ZoneDto
// (redenumiri, aplatizare, campuri calculate). Tot ce nu e marcat cu @Expose este ignorat.
const options: ClassTransformOptions = { excludeExtraneousValues: true };

// DnsZone (cu relatia user incarcata) -> ZoneDto
export function toZoneDto(zone: DnsZone): ZoneDto {
  return plainToInstance(ZoneDto, zone, options);
}

export function toZoneDtos(zones: DnsZone[]): ZoneDto[] {
  return plainToInstance(ZoneDto, zones, options);
}

// DnsZone (cu user, nameservers, records) -> ZoneDetailsDto.
// records este o relatie lazy (Promise), de aceea este asteptata inainte de mapare.
export async function toZoneDetailsDto(zone: DnsZone): Promise<ZoneDetailsDto> {
  const source = {
    ...zone,
    nameservers: zone.nameservers ?? [],
    records: (await zone.records) ?? [],
  };
  return plainToInstance(ZoneDetailsDto, source, options);
}
