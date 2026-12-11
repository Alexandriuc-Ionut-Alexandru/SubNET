import { DnsDbContext } from '../NivelAccessDate/DbContext';
import { DnsZonesAccessor } from '../NivelAccessDate/DnsZonesAccessor';
import { DnsRecordsAccessor } from '../NivelAccessDate/DnsRecordsAccessor';

async function main(): Promise<void> {
  const ctx = new DnsDbContext();
  const zonesAccessor = new DnsZonesAccessor(ctx);
  const recordsAccessor = new DnsRecordsAccessor(ctx);

  try {
    const zones = await zonesAccessor.getAllZones();
    console.log('Zone DNS:');
    console.table(zones);

    const records = await recordsAccessor.getRecordsWithZone('proiect-dns.ro');
    console.log('Inregistrari DNS pentru proiect-dns.ro (cu priority):');
    console.table(records);

    const checks = await recordsAccessor.getHealthChecksByDomain('proiect-dns.ro');
    console.log('Health checks DNS pentru proiect-dns.ro:');
    console.table(checks);
  } finally {
    await ctx.close();
  }
}

main();
