import type { DataSource, EntityManager } from 'typeorm';
import {
  User, Plan, Subscription, Invoice, DnsZone, DnsRecord, DnsAuditLog, DnsHealthCheck, DnsNameserver, ZONE_NOT_DELETED,
} from '../LibrarieModele';

const DAY = 24 * 60 * 60 * 1000;
const daysFromNow = (days: number) => new Date(Date.now() + days * DAY);

// Echivalentul clasei Configuration din EF6 (Migrations/Configuration.cs).
// seed() ruleaza DUPA aplicarea migrarilor, la fiecare "update-database",
// de aceea foloseste doar operatii idempotente (upsert / insert daca lipseste),
// la fel ca AddOrUpdate() din EF.
export class Configuration {
  async seed(ctx: DataSource): Promise<void> {
    await ctx.transaction(async (em) => {
      await this.seedPlansAndUsers(em);
      await this.seedDemoData(em);
    });
  }

  // Exercitiul 3: aceleasi 2 tabele ca migrarea SeedTestData (plans + users).
  // Randurile din migrare exista deja cand ruleaza seed-ul, deci upsert-ul
  // le actualizeaza (nu le dubleaza), iar randurile noi primesc id-uri mai mari.
  private async seedPlansAndUsers(em: EntityManager): Promise<void> {
    await em.getRepository(Plan).upsert(
      [
        { planCode: 'starter', name: 'Starter DNS', maxZones: 2, maxMonthlyChanges: 10, price: '9.99' },
        { planCode: 'pro', name: 'Pro DNS', maxZones: 20, maxMonthlyChanges: 200, price: '29.99' },
        { planCode: 'enterprise', name: 'Enterprise DNS', maxZones: 100, maxMonthlyChanges: 2000, price: '99.99' },
      ],
      ['planCode'],
    );

    await em.getRepository(User).upsert(
      [
        { email: 'alex.dns@exemplu.ro', fullName: 'Alex Popescu' },
        { email: 'admin.dns@exemplu.ro', fullName: 'Admin DNS' },
        { email: 'maria.seed@exemplu.ro', fullName: 'Maria Ionescu (seed)' },
      ],
      ['email'],
    );
  }

  // Date demonstrative pentru celelalte tabele (necesare la ex. 4-7).
  private async seedDemoData(em: EntityManager): Promise<void> {
    const users = em.getRepository(User);
    const alex = await users.findOneByOrFail({ email: 'alex.dns@exemplu.ro' });
    const admin = await users.findOneByOrFail({ email: 'admin.dns@exemplu.ro' });

    const subs = em.getRepository(Subscription);
    const ensureSubscription = async (user: User, data: Partial<Subscription>) =>
      (await subs.findOneBy({ userId: user.id })) ?? subs.save(subs.create({ userId: user.id, ...data }));

    const alexSub = await ensureSubscription(alex, {
      planCode: 'starter', status: 'active',
      dueDate: daysFromNow(20), expiresAt: daysFromNow(23), monthlyChangesUsed: 3,
    });
    const adminSub = await ensureSubscription(admin, {
      planCode: 'pro', status: 'past_due',
      dueDate: daysFromNow(-2), expiresAt: daysFromNow(1), monthlyChangesUsed: 12,
    });

    const invoices = em.getRepository(Invoice);
    if (!(await invoices.existsBy({ subscriptionId: alexSub.id }))) {
      await invoices.insert({ subscriptionId: alexSub.id, amount: '9.99', status: 'paid', paidAt: daysFromNow(-10) });
    }
    if (!(await invoices.existsBy({ subscriptionId: adminSub.id }))) {
      await invoices.insert({ subscriptionId: adminSub.id, amount: '29.99', status: 'unpaid', paidAt: null });
    }

    const zones = em.getRepository(DnsZone);
    await zones.upsert(
      [
        { userId: alex.id, domainName: 'proiect-dns.ro', status: 'active' },
        { userId: admin.id, domainName: 'cloud-lab.ro', status: 'active' },
      ],
      // Lab9: domain_name este unic doar intre zonele nesterse (index partial) -> ON CONFLICT ... WHERE
      { conflictPaths: ['domainName'], indexPredicate: ZONE_NOT_DELETED },
    );
    const proiect = await zones.findOneByOrFail({ domainName: 'proiect-dns.ro', isDeleted: false });
    const cloud = await zones.findOneByOrFail({ domainName: 'cloud-lab.ro', isDeleted: false });

    const records = em.getRepository(DnsRecord);
    const ensureRecord = async (zone: DnsZone, data: Partial<DnsRecord>) => {
      const exists = await records.existsBy({ zoneId: zone.id, recordType: data.recordType!, hostName: data.hostName! });
      if (!exists) await records.insert({ zoneId: zone.id, ...data });
    };
    await ensureRecord(proiect, { recordType: 'A', hostName: '@', recordValue: '93.184.216.34', ttl: 3600 });
    await ensureRecord(proiect, { recordType: 'A', hostName: 'www', recordValue: '93.184.216.34', ttl: 3600 });
    await ensureRecord(proiect, { recordType: 'CNAME', hostName: 'api', recordValue: 'gateway.proiect-dns.ro', ttl: 1800 });
    await ensureRecord(cloud, { recordType: 'A', hostName: '@', recordValue: '198.51.100.10', ttl: 3600 });
    await ensureRecord(cloud, { recordType: 'MX', hostName: '@', recordValue: 'mail.cloud-lab.ro', ttl: 3600, priority: 5 });

    const checks = em.getRepository(DnsHealthCheck);
    if (!(await checks.existsBy({ zoneId: proiect.id }))) {
      await checks.insert({ zoneId: proiect.id, checkStatus: 'ok', responseMs: 18 });
    }

    // Lab4 - Ex. 6: date pentru proprietatile noi si pentru modelul nou
    await zones.update({ id: proiect.id }, { dnssecEnabled: true, defaultTtl: 1800 });

    // record_value este acum TEXT: o cheie DKIM nu mai incape in varchar(255)
    const dkimKey = 'v=DKIM1; k=rsa; p=' + 'MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEA'.repeat(8);
    await ensureRecord(proiect, { recordType: 'TXT', hostName: 'mail._domainkey', recordValue: dkimKey, ttl: 3600 });

    const nameservers = em.getRepository(DnsNameserver);
    const ensureNameserver = async (zone: DnsZone, data: Partial<DnsNameserver>) => {
      if (!(await nameservers.existsBy({ zoneId: zone.id, hostName: data.hostName! }))) {
        await nameservers.insert({ zoneId: zone.id, ...data });
      }
    };
    await ensureNameserver(proiect, { hostName: 'ns1.subnet.ro', ipAddress: '192.0.2.53', isPrimary: true });
    await ensureNameserver(proiect, { hostName: 'ns2.subnet.ro', ipAddress: '192.0.2.54', isPrimary: false });
    await ensureNameserver(cloud, { hostName: 'ns1.subnet.ro', ipAddress: '192.0.2.53', isPrimary: true });

    const audit = em.getRepository(DnsAuditLog);
    if (!(await audit.existsBy({ action: 'INIT_ZONE' }))) {
      await audit.insert({ userId: alex.id, zoneId: proiect.id, action: 'INIT_ZONE', details: 'Zona DNS initiala creata (seed)' });
    }
  }
}
