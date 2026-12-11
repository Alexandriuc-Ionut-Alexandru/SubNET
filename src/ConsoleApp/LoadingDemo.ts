import type { Logger } from 'typeorm';
import { DnsCodeFirstContext } from '../Repository_CodeFirst/DnsCodeFirstContext';
import { DnsZone, Subscription } from '../LibrarieModele';

// Exercitiul 7: Eager loading vs Lazy loading pe relatia DnsZone (1) -> DnsRecord (N).
// Cheia primara dns_zones.id este folosita ca cheie straina dns_records.zone_id.
//
// Rulare:  npm run loading            (toate modurile)
//          npm run loading -- lazy
//          npm run loading -- eager
//          npm run loading -- eager-declarativ

// Logger care numara si afiseaza fiecare interogare SQL trimisa la PostgreSQL
class QueryCounter implements Logger {
  count = 0;
  logQuery(query: string): void {
    if (/^(START TRANSACTION|COMMIT|ROLLBACK|SELECT version\(\)|SELECT \* FROM current_schema)/i.test(query)) return;
    this.count++;
    const short = query.replace(/\s+/g, ' ').replace(/SELECT .*? FROM/, 'SELECT ... FROM');
    console.log(`   SQL #${this.count}: ${short.length > 150 ? short.slice(0, 147) + '...' : short}`);
  }
  logQueryError(): void {}
  logQuerySlow(): void {}
  logSchemaBuild(): void {}
  logMigration(): void {}
  log(): void {}
}

const counter = new QueryCounter();
const ctx = new DnsCodeFirstContext({ logging: ['query'], logger: counter });

function section(title: string): void {
  counter.count = 0;
  console.log(`\n=== ${title} ===`);
}

// LAZY: DnsZone.records este declarat `lazy: true` (tip Promise<DnsRecord[]>).
// find() aduce doar zonele; inregistrarile se incarca abia la `await zone.records`,
// cate o interogare pentru fiecare zona (problema "N+1").
async function lazyLoading(): Promise<void> {
  section('LAZY LOADING: find() fara relations, apoi await zone.records');
  const zones = await ctx.getRepository(DnsZone).find({ order: { id: 'ASC' } });
  console.log(`-> ${zones.length} zone incarcate; inregistrarile NU sunt inca incarcate.`);

  for (const zone of zones) {
    console.log(`-> acces la ${zone.domainName}.records ...`);
    const records = await zone.records; // aici se executa interogarea
    console.log(`   ${records.length} inregistrari: ${records.map((r) => r.recordType + ' ' + r.hostName).join(', ')}`);
  }

  console.log('-> al doilea acces la zones[0].records (rezultatul este pastrat in entitate):');
  await zones[0]!.records;
  console.log(`TOTAL interogari LAZY: ${counter.count} (1 pentru zone + ${zones.length} pentru inregistrari)`);
}

// EAGER explicit (echivalentul Include() din EF): relatia este ceruta in interogare
// prin `relations`, deci zonele si inregistrarile vin intr-o singura interogare (LEFT JOIN).
async function eagerLoading(): Promise<void> {
  section('EAGER LOADING: find({ relations: { records: true } })');
  const zones = await ctx.getRepository(DnsZone).find({
    relations: { records: true },
    order: { id: 'ASC' },
  });
  console.log(`-> ${zones.length} zone incarcate impreuna cu inregistrarile.`);

  for (const zone of zones) {
    const records = await zone.records; // deja incarcate: nicio interogare noua
    console.log(`   ${zone.domainName}: ${records.length} inregistrari (fara SQL suplimentar)`);
  }
  console.log(`TOTAL interogari EAGER: ${counter.count}`);
}

// EAGER declarativ: Subscription.plan are `eager: true` in model,
// deci orice find() pe subscriptions aduce automat si planul (JOIN), fara `relations`.
async function eagerDeclarative(): Promise<void> {
  section('EAGER declarativ: Subscription.plan { eager: true }');
  const subs = await ctx.getRepository(Subscription).find({ order: { id: 'ASC' } });
  for (const s of subs) console.log(`   abonament #${s.id}: plan ${s.plan.name} (incarcat automat)`);
  console.log(`TOTAL interogari: ${counter.count}`);

  section('Atentie: QueryBuilder NU aplica eager: true');
  const viaQb = await ctx.getRepository(Subscription).createQueryBuilder('s').orderBy('s.id').getMany();
  console.log(`   plan incarcat? ${viaQb[0]?.plan !== undefined} -> trebuie .leftJoinAndSelect('s.plan', 'p')`);
}

async function main(): Promise<void> {
  const mode = process.argv[2] ?? 'toate';
  await ctx.initialize();
  try {
    if (mode === 'lazy' || mode === 'toate') await lazyLoading();
    if (mode === 'eager' || mode === 'toate') await eagerLoading();
    if (mode === 'eager-declarativ' || mode === 'toate') await eagerDeclarative();
  } finally {
    await ctx.destroy();
  }
}

main().catch((err) => { console.error(err); process.exit(1); });
