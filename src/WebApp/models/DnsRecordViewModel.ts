import { isIPv4, isIPv6 } from 'node:net';
import type { DnsRecord } from '../../LibrarieModele';
import { TTL_MIN, TTL_MAX, type SelectOption } from './DnsZoneViewModel';

// Tipurile de inregistrari acceptate (lista de selectie "Tip")
export const RECORD_TYPES: SelectOption[] = [
  { value: 'A', text: 'A - adresa IPv4' },
  { value: 'AAAA', text: 'AAAA - adresa IPv6' },
  { value: 'CNAME', text: 'CNAME - alias' },
  { value: 'MX', text: 'MX - server de mail' },
  { value: 'TXT', text: 'TXT - text (SPF, DKIM, verificari)' },
  { value: 'NS', text: 'NS - nameserver' },
];

export const PRIORITY_DEFAULT = 10;
const TXT_MAX = 4000;

// Host relativ la zona: "@" (radacina), "www", "mail._domainkey", "*.dev" ...
const LABEL = '[a-z0-9_](?:[a-z0-9_-]{0,61}[a-z0-9_])?';
const HOST_REGEX = new RegExp(`^(?:\\*\\.)?${LABEL}(?:\\.${LABEL})*$`);
// Tinta unui CNAME / MX / NS: nume complet de domeniu, punctul final este optional
const TARGET_REGEX = /^(?=.{1,254}$)(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}\.?$/;

// Lab6: modelul pentru a doua entitate (echivalentul CarViewModel).
// Combina campuri din tabele diferite:
//   dns_records -> recordType, hostName, recordValue, ttl, priority
//   dns_zones   -> zoneId (cheia straina), domainName, zoneDefaultTtl
//   users       -> ownerName (proprietarul zonei)
export class DnsRecordViewModel {
  id = 0;
  zoneId = 0;                 // lista de selectie (cheia straina -> dns_zones)
  domainName = '';            // din dns_zones
  zoneDefaultTtl = 0;         // din dns_zones
  ownerName = '';             // din users (prin dns_zones.user_id)
  recordType = 'A';           // lista de selectie (RECORD_TYPES)
  hostName = '@';             // caseta text
  recordValue = '';           // caseta text
  ttl = '3600';               // caseta text (string, ca sa poata fi reafisat si cand e invalid)
  priority = String(PRIORITY_DEFAULT); // caseta text, folosita doar la MX
  useZoneTtl = true;          // checkbox: preia TTL-ul implicit al zonei

  // Numele complet: "www" + "proiect-dns.ro" -> "www.proiect-dns.ro"
  get fqdn(): string {
    if (!this.domainName) return this.hostName;
    return this.hostName === '@' ? this.domainName : `${this.hostName}.${this.domainName}`;
  }

  get hasPriority(): boolean {
    return this.recordType === 'MX';
  }

  // Entitate (cu relatiile zone si zone.user incarcate) -> ViewModel
  static fromEntity(record: DnsRecord): DnsRecordViewModel {
    const vm = new DnsRecordViewModel();
    vm.id = record.id;
    vm.zoneId = record.zoneId;
    vm.domainName = record.zone?.domainName ?? '';
    vm.zoneDefaultTtl = record.zone?.defaultTtl ?? 0;
    vm.ownerName = record.zone?.user?.fullName ?? '';
    vm.recordType = record.recordType;
    vm.hostName = record.hostName;
    vm.recordValue = record.recordValue;
    vm.ttl = String(record.ttl);
    vm.priority = String(record.priority ?? PRIORITY_DEFAULT);
    vm.useZoneTtl = record.zone ? record.ttl === record.zone.defaultTtl : false;
    return vm;
  }

  // Datele trimise din formular (POST) -> ViewModel
  static fromForm(body: Record<string, unknown>): DnsRecordViewModel {
    const vm = new DnsRecordViewModel();
    vm.zoneId = Number(body.zoneId) || 0;
    vm.recordType = String(body.recordType ?? '').toUpperCase();
    vm.hostName = String(body.hostName ?? '').trim().toLowerCase() || '@';
    vm.recordValue = String(body.recordValue ?? '').trim();
    vm.ttl = String(body.ttl ?? '').trim();
    vm.priority = String(body.priority ?? '').trim();
    // Un checkbox nebifat nu este trimis deloc in formular
    vm.useZoneTtl = body.useZoneTtl === 'on' || body.useZoneTtl === 'true';
    // Numele de domenii nu tin cont de majuscule; TXT se pastreaza exact cum a fost scris
    if (vm.recordType !== 'TXT') vm.recordValue = vm.recordValue.toLowerCase();
    return vm;
  }

  // Validare (echivalentul atributelor [Required], [Range], ... + ModelState)
  validate(): Record<string, string> {
    const errors: Record<string, string> = {};

    if (!this.zoneId) errors.zoneId = 'Selecteaza zona.';

    const typeOk = RECORD_TYPES.some((t) => t.value === this.recordType);
    if (!typeOk) errors.recordType = 'Selecteaza un tip valid.';

    if (this.hostName !== '@' && (this.hostName.length > 253 || !HOST_REGEX.test(this.hostName))) {
      errors.hostName = 'Host invalid. Foloseste "@" pentru radacina zonei sau ex. "www", "mail".';
    } else if (this.recordType === 'CNAME' && this.hostName === '@') {
      errors.hostName = 'Un CNAME nu poate fi pus pe radacina zonei (@).';
    }

    const valueError = typeOk ? this.validateValue() : null;
    if (valueError) errors.recordValue = valueError;

    if (!this.useZoneTtl) {
      const ttl = Number(this.ttl);
      if (!/^\d+$/.test(this.ttl) || ttl < TTL_MIN || ttl > TTL_MAX) {
        errors.ttl = `TTL-ul trebuie sa fie un numar intreg intre ${TTL_MIN} si ${TTL_MAX} secunde.`;
      }
    }

    if (this.hasPriority) {
      const p = Number(this.priority);
      if (!/^\d+$/.test(this.priority) || p > 65535) errors.priority = 'Prioritatea trebuie sa fie intre 0 si 65535.';
    }
    return errors;
  }

  private validateValue(): string | null {
    const v = this.recordValue;
    if (!v) return 'Valoarea este obligatorie.';
    switch (this.recordType) {
      case 'A':
        return isIPv4(v) ? null : 'Adresa IPv4 invalida (ex. 93.184.216.34).';
      case 'AAAA':
        return isIPv6(v) ? null : 'Adresa IPv6 invalida (ex. 2001:db8::1).';
      case 'CNAME':
      case 'MX':
      case 'NS':
        if (isIPv4(v) || isIPv6(v)) return 'Aici se scrie un nume de domeniu, nu o adresa IP.';
        return TARGET_REGEX.test(v) ? null : 'Nume de domeniu invalid (ex. mail.exemplu.ro).';
      case 'TXT':
        return v.length <= TXT_MAX ? null : `Textul poate avea cel mult ${TXT_MAX} caractere.`;
      default:
        return null;
    }
  }

  // ViewModel -> datele pentru accesor (AddEntity).
  // TTL-ul zonei vine din baza de date, de aceea il primeste controller-ul ca parametru.
  toEntityData(zoneDefaultTtl: number) {
    return {
      zoneId: this.zoneId,
      recordType: this.recordType,
      hostName: this.hostName,
      recordValue: this.recordValue.replace(/\.$/, ''),
      ttl: this.useZoneTtl ? zoneDefaultTtl : Number(this.ttl),
      priority: this.hasPriority ? Number(this.priority) : PRIORITY_DEFAULT,
    };
  }
}
