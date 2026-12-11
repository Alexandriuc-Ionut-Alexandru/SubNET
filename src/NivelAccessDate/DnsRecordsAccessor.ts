import { DnsDbContext } from './DbContext';
import type { DnsRecord, DnsHealthCheck } from './DnsModels';

export class DnsRecordsAccessor {
  constructor(private readonly ctx: DnsDbContext) {}

  async getRecordsByZoneId(zoneId: number): Promise<DnsRecord[]> {
    const res = await this.ctx.pool.query(
      `SELECT id, zone_id AS "zoneId", record_type AS "recordType",
              host_name AS "hostName", record_value AS "recordValue", ttl, priority
       FROM dns_records WHERE zone_id = $1 ORDER BY id`,
      [zoneId]
    );
    return res.rows;
  }

  async getRecordsWithZone(
    domainName: string
  ): Promise<Array<DnsRecord & { domainName: string }>> {
    const res = await this.ctx.pool.query(
      `SELECT r.id, r.zone_id AS "zoneId", r.record_type AS "recordType",
              r.host_name AS "hostName", r.record_value AS "recordValue",
              r.ttl, r.priority, z.domain_name AS "domainName"
       FROM dns_records r
       JOIN dns_zones z ON z.id = r.zone_id
       WHERE z.domain_name = $1
       ORDER BY r.id`,
      [domainName]
    );
    return res.rows;
  }

  async getHealthChecksByDomain(
    domainName: string
  ): Promise<Array<DnsHealthCheck & { domainName: string }>> {
    const res = await this.ctx.pool.query(
      `SELECT h.id, h.zone_id AS "zoneId", h.check_status AS "checkStatus",
              h.response_ms AS "responseMs", h.checked_at AS "checkedAt",
              z.domain_name AS "domainName"
       FROM dns_health_checks h
       JOIN dns_zones z ON z.id = h.zone_id
       WHERE z.domain_name = $1
       ORDER BY h.id`,
      [domainName]
    );
    return res.rows;
  }
}
