export interface DnsZone {
  id: number;
  userId: number;
  domainName: string;
  createdAt: Date;
}

// Lab4 - Ex. 6: zona cu proprietatile noi (doar in baza Code First)
export interface DnsZoneSettings extends DnsZone {
  status: string;
  dnssecEnabled: boolean;
  defaultTtl: number;
}

export interface DnsRecord {
  id: number;
  zoneId: number;
  recordType: string;
  hostName: string;
  recordValue: string; // varchar(255) in dns_sub_db, text in baza Code First
  ttl: number;
  priority: number;
}

export interface DnsHealthCheck {
  id: number;
  zoneId: number;
  checkStatus: string;
  responseMs: number;
  checkedAt: Date;
}

// Lab4 - Ex. 6: modelul nou
export interface DnsNameserver {
  id: number;
  zoneId: number;
  hostName: string;
  ipAddress: string | null;
  isPrimary: boolean;
}
