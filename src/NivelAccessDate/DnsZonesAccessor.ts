import { DnsDbContext } from './DbContext';
import type { DnsZone, DnsZoneSettings, DnsNameserver } from './DnsModels';

export class DnsZonesAccessor {
  constructor(private readonly ctx: DnsDbContext) {}

  async getAllZones(): Promise<DnsZone[]> {
    const res = await this.ctx.pool.query(
      `SELECT id, user_id AS "userId", domain_name AS "domainName", created_at AS "createdAt"
       FROM dns_zones ORDER BY id`
    );
    return res.rows;
  }

  async getZoneByDomain(domainName: string): Promise<DnsZone | null> {
    const res = await this.ctx.pool.query(
      `SELECT id, user_id AS "userId", domain_name AS "domainName", created_at AS "createdAt"
       FROM dns_zones WHERE domain_name = $1`,
      [domainName]
    );
    return res.rows[0] ?? null;
  }

  // Lab4 - Ex. 6: metodele de mai jos folosesc coloanele/tabelul adaugate prin migrarea
  // ZoneSettingsAndNameservers, deci functioneaza doar pe baza Code First.
  async getAllZonesWithSettings(): Promise<DnsZoneSettings[]> {
    const res = await this.ctx.pool.query(
      `SELECT id, user_id AS "userId", domain_name AS "domainName", created_at AS "createdAt",
              status, dnssec_enabled AS "dnssecEnabled", default_ttl AS "defaultTtl"
       FROM dns_zones ORDER BY id`
    );
    return res.rows;
  }

  async getNameserversByDomain(domainName: string): Promise<DnsNameserver[]> {
    const res = await this.ctx.pool.query(
      `SELECT n.id, n.zone_id AS "zoneId", n.host_name AS "hostName",
              n.ip_address AS "ipAddress", n.is_primary AS "isPrimary"
       FROM dns_nameservers n
       JOIN dns_zones z ON z.id = n.zone_id
       WHERE z.domain_name = $1
       ORDER BY n.is_primary DESC, n.id`,
      [domainName]
    );
    return res.rows;
  }
}
