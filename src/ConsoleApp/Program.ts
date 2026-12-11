import { DnsCodeFirstContext, connectionSettings } from '../Repository_CodeFirst/DnsCodeFirstContext';
import { Plan, User, Subscription, DnsZone, DnsRecord } from '../LibrarieModele';
import { DnsDbContext } from '../NivelAccessDate/DbContext';
import { DnsZonesAccessor } from '../NivelAccessDate/DnsZonesAccessor';
import { DnsRecordsAccessor } from '../NivelAccessDate/DnsRecordsAccessor';

// Exercitiul 4: afisarea datelor prin ORM (TypeORM, baza generata Code First)
async function showWithOrm(): Promise<void> {
  const ctx = new DnsCodeFirstContext();
  await ctx.initialize();
  try {
    console.log(`\n=== [Ex. 4] Date citite prin ORM din "${connectionSettings.database}" ===`);

    const plans = await ctx.getRepository(Plan).find({ order: { price: 'ASC' } });
    console.log('\nPlanuri (plans):');
    console.table(plans.map(({ planCode, name, maxZones, maxMonthlyChanges, price }) =>
      ({ planCode, name, maxZones, maxMonthlyChanges, price })));

    const users = await ctx.getRepository(User).find({ order: { id: 'ASC' } });
    console.log('Utilizatori (users):');
    console.table(users.map(({ id, email, fullName }) => ({ id, email, fullName })));

    // plan este eager: true in Subscription -> vine automat prin JOIN
    const subs = await ctx.getRepository(Subscription).find({
      relations: { user: true },
      order: { id: 'ASC' },
    });
    console.log('Abonamente (subscriptions + user + plan):');
    console.table(
      subs.map((s) => ({
        id: s.id,
        email: s.user.email,
        plan: s.plan.name,
        status: s.status,
        changes: `${s.monthlyChangesUsed}/${s.plan.maxMonthlyChanges}`,
      })),
    );

    // Exercitiul 6: proprietatile noi (dnssecEnabled, defaultTtl) si modelul nou (DnsNameserver)
    console.log('\n=== [Ex. 6] Proprietati noi + model nou, prin ORM ===');
    const zones = await ctx.getRepository(DnsZone).find({
      relations: { nameservers: true },
      order: { id: 'ASC', nameservers: { isPrimary: 'DESC' } },
    });
    console.table(
      zones.map((z) => ({
        domain: z.domainName,
        dnssec: z.dnssecEnabled,
        defaultTtl: z.defaultTtl,
        nameservers: z.nameservers.map((n) => `${n.hostName}${n.isPrimary ? ' (primar)' : ''}`).join(', '),
      })),
    );

    // record_value este acum TEXT: afisam lungimea valorilor (DKIM > 255 caractere)
    const records = await ctx.getRepository(DnsRecord).find({ order: { id: 'ASC' } });
    console.log('Inregistrari DNS (record_value TEXT):');
    console.table(
      records.map((r) => ({
        id: r.id, type: r.recordType, host: r.hostName,
        value: r.recordValue.length > 40 ? r.recordValue.slice(0, 37) + '...' : r.recordValue,
        length: r.recordValue.length,
      })),
    );
  } finally {
    await ctx.destroy();
  }
}

// Exercitiul 5: proiectul cu accesori din Lab3 (redenumit NivelAccessDate)
// folosit pe baza de date creata Code First
async function showWithNivelAccessDate(): Promise<void> {
  const db = new DnsDbContext(connectionSettings.database);
  try {
    console.log(`\n=== [Ex. 5] Date citite prin NivelAccessDate din "${connectionSettings.database}" ===`);

    const zonesAccessor = new DnsZonesAccessor(db);
    const zones = await zonesAccessor.getAllZones();
    console.log('\nZone DNS:');
    console.table(zones);

    const records = await new DnsRecordsAccessor(db).getRecordsWithZone('cloud-lab.ro');
    console.log('Inregistrari DNS pentru cloud-lab.ro:');
    console.table(records);

    // Exercitiul 6: NivelAccessDate adaptat la proprietatile noi si la modelul nou
    console.log('[Ex. 6] Zone cu setarile noi (NivelAccessDate):');
    console.table(await zonesAccessor.getAllZonesWithSettings());
    console.log('[Ex. 6] Nameservere pentru proiect-dns.ro (NivelAccessDate):');
    console.table(await zonesAccessor.getNameserversByDomain('proiect-dns.ro'));
  } finally {
    await db.close();
  }
}

async function main(): Promise<void> {
  await showWithOrm();
  await showWithNivelAccessDate();
}

main().catch((err) => { console.error(err); process.exit(1); });
