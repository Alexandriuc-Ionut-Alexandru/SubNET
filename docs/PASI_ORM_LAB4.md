# Pasi urmati - Laboratorul 4 (ORM Code First - PostgreSQL + TypeScript + TypeORM)

Aplicatia: **SubNET** - platforma de gestionare a DNS-urilor (Node.js + TypeScript, PostgreSQL 18).
ORM folosit in locul Entity Framework: **TypeORM 1.1.4** (entitati cu decoratori, migrari generate din modele).
Baza de date noua, generata Code First: `dns_sub_db_codefirst`.

## Corespondenta cu structura din enunt

| Enunt (.NET / EF6)                             | SubNET (TypeORM)                                                             |
| ---------------------------------------------- | ---------------------------------------------------------------------------- |
| Solutia `DemoORM_CodeFirst`                    | proiectul `dns-platform`                                                     |
| Proiect `LibrarieModele`                       | `src/LibrarieModele/` - clasele entitatilor                                  |
| Proiect `Repository_CodeFirst`                 | `src/Repository_CodeFirst/` - context, migrari, seed                         |
| Clasa derivata din `DbContext`                 | `DnsCodeFirstContext` (derivata din `DataSource`)                            |
| `app.config` -> `connectionStrings`            | `.env` (`DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `CODEFIRST_DB_NAME`) |
| `Migrations/Configuration.cs` -> `Seed()`      | `Repository_CodeFirst/Configuration.ts` -> `seed()`                          |
| Tabelul `__MigrationHistory`                   | tabelul `__migrations_history`                                               |
| Proiect ConsoleApplication                     | `src/ConsoleApp/` (`Program.ts`, `LoadingDemo.ts`)                           |
| `NivelAccessDate_DBFirst` -> `NivelAccessDate` | accesorii din Lab3 mutati in `src/NivelAccessDate/`                          |

| Comanda Package Manager Console | Comanda echivalenta                                                                      |
| ------------------------------- | ---------------------------------------------------------------------------------------- |
| `Enable-Migrations`             | configurarea `migrations` + `migrationsTableName` in `DnsCodeFirstContext.ts`            |
| `Add-Migration nume`            | `npm run migration:add -- src/Repository_CodeFirst/migrations/Nume_AAAALLZZ`             |
| (migrare goala, scrisa manual)  | `npm run migration:create -- src/Repository_CodeFirst/migrations/Nume_AAAALLZZ`          |
| `Update-Database`               | `npm run update-database` (creeaza baza daca lipseste + aplica migrarile + ruleaza seed) |

## Exercitiul 1 - pregatirea codului Code First

1. `npm install typeorm reflect-metadata` si `npm install -D tsx`.
2. In `tsconfig.json`: `"experimentalDecorators": true` (necesar pentru `@Entity`, `@Column`, ...).
3. Am definit in `src/LibrarieModele/` cele 8 entitati (`User`, `Plan`, `Subscription`, `Invoice`,
   `DnsZone`, `DnsRecord`, `DnsAuditLog`, `DnsHealthCheck`), echivalente cu tabelele din Lab3:
   - chei primare: `@PrimaryGeneratedColumn` (SERIAL) si `@PrimaryColumn` pentru cheia naturala `plans.plan_code`;
   - chei straine: coloana explicita (`@Column({ name: 'zone_id' })`) + `@ManyToOne(...)` + `@JoinColumn`,
     cu `onDelete: 'CASCADE'` / `'SET NULL'` ca in schema originala;
   - constrangeri: `unique: true` (`users.email`, `dns_zones.domain_name`), valori implicite cu `default`.
4. Contextul `DnsCodeFirstContext` citeste setarile de conectare din `.env`; `synchronize: false`, deci
   schema se modifica doar prin migrari.

## Exercitiul 2 - migrarea initiala si crearea bazei noi

```bash
npm run db:create
npm run migration:add -- src/Repository_CodeFirst/migrations/InitialCreate_20261211
npm run update-database
```

- `migration:generate` compara modelele cu baza de date si scrie `1796978506394-InitialCreate_20261211.ts`:
  `CREATE TABLE` pentru cele 8 tabele, apoi `ALTER TABLE ... ADD CONSTRAINT ... FOREIGN KEY`; `down()` le sterge in ordine inversa.
- TypeORM nu creeaza baza de date la fel ca EF; `create-database.ts` ruleaza `CREATE DATABASE` daca baza lipseste.

## Exercitiul 3 - date de test: migrare vs. Seed

```bash
npm run migration:create -- src/Repository_CodeFirst/migrations/SeedTestData_20261211
npm run update-database
```

- Migrarea `SeedTestData` insereaza in `plans` (`starter`, `pro`) si `users` (2 utilizatori), cu numele marcate „(migrare)”.
- `Configuration.seed()` face upsert in aceleasi 2 tabele (nume fara „(migrare)”, plus planul `enterprise` si un utilizator nou).
  Tot din seed se adauga datele demonstrative pentru celelalte tabele (abonamente, facturi, zone, inregistrari).

**Care date sunt inserate prima data?** Cele din **migrare**. `update-database` aplica intai migrarile (o singura data,
inregistrate in `__migrations_history`), apoi ruleaza `seed()` (la fiecare executie). Rezultatul observat:

| id  | email                 | full_name            |
| --- | --------------------- | -------------------- |
| 1   | alex.dns@exemplu.ro   | Alex Popescu         |
| 2   | admin.dns@exemplu.ro  | Admin DNS            |
| 5   | maria.seed@exemplu.ro | Maria Ionescu (seed) |

- Utilizatorii 1-2 provin din migrare (id-uri si `created_at` mai mici). Seed-ul, rulat dupa, le-a suprascris numele (dispare „(migrare)”).
- Utilizatorul nou din seed are id 5, nu 3: `INSERT ... ON CONFLICT` consuma valori din secventa si pentru randurile existente.

## Exercitiile 4 si 5 - aplicatia consola si NivelAccessDate

```bash
npm run console
```

- **Ex. 4:** `Program.ts` afiseaza prin ORM planurile, utilizatorii si abonamentele (cu user si plan) din `dns_sub_db_codefirst`.
- **Ex. 5:** accesorii din Lab3 (`DbContext`, `DnsZonesAccessor`, `DnsRecordsAccessor`, `DnsModels`) au fost mutati
  in `src/NivelAccessDate/`. `DnsDbContext` primeste acum numele bazei, deci acelasi cod citeste fie `dns_sub_db` (Lab3, `npm run lab3`),
  fie baza Code First (Lab4).

## Exercitiul 5 (partea 2) - modificarea modelelor

Modificari in `LibrarieModele`:

| Tip modificare        | Detalii                                                                                                                |
| --------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| 2 proprietati noi     | `DnsZone.dnssecEnabled` (`boolean`, default `false`), `DnsZone.defaultTtl` (`int`, default `3600`)                     |
| tip de date modificat | `DnsRecord.recordValue`: `varchar(255)` -> `text` (cheile DKIM din inregistrarile TXT depasesc 255 de caractere)       |
| model nou             | `DnsNameserver` -> tabelul `dns_nameservers` (`zone_id` FK catre `dns_zones`, `host_name`, `ip_address`, `is_primary`) |

```bash
npm run migration:add -- src/Repository_CodeFirst/migrations/ZoneSettingsAndNameservers_20261211
npm run update-database
```

**Analiza migrarii generate:**

- `CREATE TABLE "dns_nameservers"` + `ADD CONSTRAINT ... FOREIGN KEY ("zone_id") ... ON DELETE CASCADE`: corect.
- `ALTER TABLE "dns_zones" ADD "dnssec_enabled" boolean NOT NULL DEFAULT false` si `ADD "default_ttl" integer NOT NULL DEFAULT '3600'`:
  corect; randurile existente primesc valoarea implicita.
- **Schimbarea de tip a fost generata gresit pentru o baza cu date:** TypeORM a scris
  `DROP COLUMN "record_value"` urmat de `ADD "record_value" text NOT NULL`. Pe un tabel cu date, aceasta ar sterge valorile
  inregistrarilor DNS, iar `ADD ... NOT NULL` fara valoare implicita ar esua. Am corectat manual migrarea:
  ```sql
  ALTER TABLE "dns_records" ALTER COLUMN "record_value" TYPE text;               -- up
  ALTER TABLE "dns_records" ALTER COLUMN "record_value" TYPE character varying(255); -- down
  ```
- Dupa aplicare: cele 5 inregistrari existente au ramas intacte, `\d dns_records` arata `record_value | text`, iar
  `migration:generate --check` raporteaza „No changes in database schema were found” (modelele si baza sunt sincronizate).

## Exercitiul 6 - codul adaptat la noile proprietati si noul model

- `Configuration.seed()`: activeaza DNSSEC si `defaultTtl = 1800` pentru `proiect-dns.ro`, adauga nameservere si o inregistrare
  TXT DKIM de 370 de caractere (posibila doar dupa trecerea la `text`).
- `NivelAccessDate`: interfetele `DnsZoneSettings` si `DnsNameserver`, metodele `getAllZonesWithSettings()` si
  `getNameserversByDomain()`. Metodele vechi raman neschimbate, ca aplicatia Lab3 sa functioneze pe `dns_sub_db`.
- `Program.ts`: afiseaza zonele cu `dnssec` / `defaultTtl` / nameservere (ORM si NivelAccessDate) si lungimea valorilor `record_value`.

## Exercitiul 7 - Eager loading vs. Lazy loading

Relatia testata: `DnsZone` (1) -> `DnsRecord` (N); cheia primara `dns_zones.id` este cheie straina in `dns_records.zone_id`.

```bash
npm run loading                    # toate modurile
npm run loading -- lazy
npm run loading -- eager
npm run loading -- eager-declarativ
```

Rezultat (numarul de interogari SQL, contorizate cu un logger TypeORM):

| Mod                                    | Interogari | Observatie                                                                                                 |
| -------------------------------------- | ---------- | ---------------------------------------------------------------------------------------------------------- |
| Lazy                                   | 3          | 1 pentru zone + cate 1 la fiecare `await zone.records` (problema N+1); al doilea acces nu mai interogheaza |
| Eager (`relations`)                    | 1          | un singur `SELECT ... LEFT JOIN "dns_records"`                                                             |
| Eager declarativ (`Subscription.plan`) | 1          | `INNER JOIN "plans"` adaugat automat la `find()`                                                           |
| QueryBuilder pe `Subscription`         | 1          | `eager: true` este ignorat; planul trebuie cerut cu `leftJoinAndSelect`                                    |

### Setarile pentru a comuta intre Eager loading si Lazy loading

In TypeORM, modul de incarcare se seteaza pe relatie (in model) sau pe interogare, nu global
(in EF6 se folosea `Configuration.LazyLoadingEnabled` + proprietati `virtual`).

**Lazy loading** - relatia se declara de tip `Promise<>` cu `lazy: true`:

```ts
@OneToMany(() => DnsRecord, (r) => r.zone, { lazy: true })
records: Promise<DnsRecord[]>;

const records = await zone.records;   // interogarea se executa aici
```

**Eager loading per interogare** (echivalentul `Include()` din EF):

```ts
repo.find({ relations: { records: true } });
// sau: createQueryBuilder('z').leftJoinAndSelect('z.records', 'r')
```

**Eager loading declarativ** - relatia este incarcata automat la orice `find()`:

```ts
@ManyToOne(() => Plan, (p) => p.subscriptions, { eager: true })
plan: Plan;
```

Pentru a comuta o relatie din lazy in eager declarativ: se inlocuieste `{ lazy: true }` cu `{ eager: true }` si tipul
`Promise<DnsRecord[]>` cu `DnsRecord[]`. O relatie nu poate fi simultan `lazy` si `eager`.
Pentru a dezactiva incarcarea (nici lazy, nici eager): se scot ambele optiuni; relatia ramane `undefined`
pana este ceruta explicit cu `relations`.

## Backup

```bash
pg_dump -U postgres -h localhost -p 5432 -d dns_sub_db_codefirst --inserts -f database/backup_logic_dns_sub_db_codefirst.sql
```
