import type { DnsZone } from '../../LibrarieModele';

export interface SelectOption {
  value: string;
  text: string;
}

// Valorile posibile pentru lista de selectie "Status"
export const ZONE_STATUSES: SelectOption[] = [
  { value: 'active', text: 'Activa' },
  { value: 'pending', text: 'In asteptare' },
  { value: 'suspended', text: 'Suspendata' },
];

const DOMAIN_REGEX = /^(?=.{1,253}$)(?!-)([a-z0-9-]{1,63}(?<!-)\.)+[a-z]{2,63}$/;
export const TTL_MIN = 60;
export const TTL_MAX = 86400;

// Lab5: modelul folosit de view-uri (echivalentul CompanyViewModel).
// Contine doar ce afiseaza/editeaza paginile, nu entitatea ORM.
export class DnsZoneViewModel {
  id = 0;
  domainName = '';            // caseta text
  ownerId = 0;                // lista de selectie (users)
  ownerName = '';
  ownerEmail = '';
  status = 'active';          // lista de selectie (ZONE_STATUSES)
  defaultTtl = '3600';        // caseta text (string, ca sa poata fi reafisat si cand e invalid)
  dnssecEnabled = false;      // checkbox
  createdAt: Date | null = null;
  nameservers: { hostName: string; ipAddress: string | null; isPrimary: boolean }[] = [];
  records: { recordType: string; hostName: string; recordValue: string; ttl: number }[] = [];

  get statusText(): string {
    return ZONE_STATUSES.find((s) => s.value === this.status)?.text ?? this.status;
  }

  // Entitate (LibrarieModele) -> ViewModel
  static async fromEntity(zone: DnsZone, withDetails = false): Promise<DnsZoneViewModel> {
    const vm = new DnsZoneViewModel();
    vm.id = zone.id;
    vm.domainName = zone.domainName;
    vm.ownerId = zone.userId;
    vm.ownerName = zone.user?.fullName ?? '';
    vm.ownerEmail = zone.user?.email ?? '';
    vm.status = zone.status;
    vm.defaultTtl = String(zone.defaultTtl);
    vm.dnssecEnabled = zone.dnssecEnabled;
    vm.createdAt = zone.createdAt;
    if (withDetails) {
      vm.nameservers = (zone.nameservers ?? []).map(({ hostName, ipAddress, isPrimary }) => ({ hostName, ipAddress, isPrimary }));
      vm.records = (await zone.records ?? []).map(({ recordType, hostName, recordValue, ttl }) => ({ recordType, hostName, recordValue, ttl }));
    }
    return vm;
  }

  // Datele trimise din formular (POST) -> ViewModel
  static fromForm(body: Record<string, unknown>, id = 0): DnsZoneViewModel {
    const vm = new DnsZoneViewModel();
    vm.id = id;
    vm.domainName = String(body.domainName ?? '').trim().toLowerCase();
    vm.ownerId = Number(body.ownerId) || 0;
    vm.status = String(body.status ?? '');
    vm.defaultTtl = String(body.defaultTtl ?? '').trim();
    // Un checkbox nebifat nu este trimis deloc in formular
    vm.dnssecEnabled = body.dnssecEnabled === 'on' || body.dnssecEnabled === 'true';
    return vm;
  }

  // Validare (echivalentul atributelor [Required], [Range], ... + ModelState)
  validate(): Record<string, string> {
    const errors: Record<string, string> = {};
    if (!this.domainName) errors.domainName = 'Numele domeniului este obligatoriu.';
    else if (!DOMAIN_REGEX.test(this.domainName)) errors.domainName = 'Nume de domeniu invalid (ex. exemplu.ro).';

    if (!this.ownerId) errors.ownerId = 'Selecteaza proprietarul zonei.';

    if (!ZONE_STATUSES.some((s) => s.value === this.status)) errors.status = 'Selecteaza un status valid.';

    const ttl = Number(this.defaultTtl);
    if (!/^\d+$/.test(this.defaultTtl) || ttl < TTL_MIN || ttl > TTL_MAX) {
      errors.defaultTtl = `TTL-ul trebuie sa fie un numar intreg intre ${TTL_MIN} si ${TTL_MAX} secunde.`;
    }
    return errors;
  }

  // ViewModel -> datele pentru accesor (AddEntity / UpdateEntity)
  toEntityData() {
    return {
      userId: this.ownerId,
      domainName: this.domainName,
      status: this.status,
      defaultTtl: Number(this.defaultTtl),
      dnssecEnabled: this.dnssecEnabled,
    };
  }
}
