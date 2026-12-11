import { ensureDatabaseExists } from './create-database';
import { DnsCodeFirstContext, connectionSettings } from './DnsCodeFirstContext';
import { Configuration } from './Configuration';

// Echivalentul comenzii Update-Database din EF6:
//   1. creeaza baza de date daca nu exista
//   2. aplica migrarile neaplicate (metodele up(), in ordinea timestamp-ului)
//   3. ruleaza Configuration.seed() - DUPA migrari, la fiecare rulare
async function updateDatabase(): Promise<void> {
  const created = await ensureDatabaseExists();
  console.log(`[1] Baza de date "${connectionSettings.database}" ${created ? 'a fost creata' : 'exista deja'}.`);

  const ctx = new DnsCodeFirstContext({ logging: ['error', 'migration'] });
  await ctx.initialize();
  try {
    const applied = await ctx.runMigrations({ transaction: 'each' });
    console.log(
      applied.length
        ? `[2] Migrari aplicate: ${applied.map((m) => m.name).join(', ')}`
        : '[2] Nicio migrare noua de aplicat.',
    );

    await new Configuration().seed(ctx);
    console.log('[3] Seed executat.');
  } finally {
    await ctx.destroy();
  }
}

updateDatabase().catch((err) => { console.error(err); process.exit(1); });
