# Pasi urmati — Laboratorul 3 (ORM / Schema First — PostgreSQL + TypeScript)

## 1. Baza de date si modelele legate

- Am pornit de la baza de date `dns_sub_db` (PostgreSQL 18), continand tabelele proiectului de gestiune DNS (`users`, `plans`, `subscriptions`, `invoices`, `dns_zones`, `dns_records`, `dns_audit_logs`).
- Am definit modelele legate prin cheie straina (`zone_id` intre `DnsZone` si `DnsRecord`) si clasa de conexiune/context `DnsDbContext` in `src/models/`.

## 2. Clasele Accessor si aplicatia consola de test

- Am creat clasele `DnsZonesAccessor` si `DnsRecordsAccessor` in `src/accessors/` cu metode de interogare tipate.
- Am creat si rulat aplicatia consola `src/console/run-lab3.ts` (`npx tsx src/console/run-lab3.ts`) pentru a verifica preluarea zonelor si inregistrarilor DNS.

## 3. Modificari sn baza de date si actualizarea modelelor

- Am adaugat coloana `priority` (`INT NOT NULL DEFAULT 10`) in tabelul `dns_records`.
- Am creat tabelul `dns_health_checks` cu cheie straina `zone_id` catre `dns_zones(id)` si am inserat o inregistrare de test pentru `proiect-dns.ro`.
- Am actualizat `DnsModels.ts`, `DnsRecordsAccessor.ts` si `run-lab3.ts` pentru a include `priority` si verificarile din `dns_health_checks`.
