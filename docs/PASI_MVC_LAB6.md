# Lab6 - MVC complex (SubNET)

Stack: Node.js + TypeScript + Express + React (randat pe server) + TypeORM + PostgreSQL.
Baza folosita: `dns_sub_db_codefirst` (Code First din Lab4).

## Entitatea aleasa: DnsRecord

A doua entitate a proiectului (dupa DnsZone din Lab5) este **DnsRecord** (`dns_records`).
Contine cheia straina `zone_id -> dns_zones(id)`, iar zona are la randul ei `user_id -> users(id)`.

Echivalente cu aplicatia de la curs:

| Curs (.NET)            | SubNET                                             |
|------------------------|----------------------------------------------------|
| Car                    | DnsRecord                                          |
| Company (cheie straina)| DnsZone (`zone_id`)                                |
| CarViewModel           | `src/WebApp/models/DnsRecordViewModel.ts`          |
| CarsController         | `src/WebApp/controllers/RecordsController.tsx`     |
| Views/Cars/Index       | `src/WebApp/views/Records/Index.tsx`               |
| Views/Cars/Create      | `src/WebApp/views/Records/Create.tsx`              |
| CompanyName (select)   | lista de selectie "Zona" (domeniu + proprietar)    |
| Sold (checkbox)        | "Foloseste TTL-ul implicit al zonei"               |

## Pasul 1 - Modelul (DnsRecordViewModel)

Modelul contine campuri din trei tabele:

- `dns_records`: recordType, hostName, recordValue, ttl, priority
- `dns_zones`: zoneId (cheia straina), domainName, zoneDefaultTtl
- `users`: ownerName (proprietarul zonei)

Metode:
- `fromEntity(record)` - entitate (cu `zone` si `zone.user` incarcate) -> model
- `fromForm(body)` - datele din POST -> model
- `validate()` - echivalentul atributelor de validare + ModelState:
  - A = IPv4, AAAA = IPv6, CNAME / MX / NS = nume de domeniu, TXT = max 4000 caractere
  - host valid ("@", "www", "mail._domainkey"); CNAME nu poate fi pe "@"
  - TTL intre 60 si 86400 (doar daca nu se foloseste TTL-ul zonei)
  - prioritate 0 - 65535 (doar pentru MX)
- `toEntityData(zoneDefaultTtl)` - model -> date pentru accesor
- `fqdn` - numele complet afisat in Index (ex. `www.proiect-dns.ro`)

## Pasul 2 - Accesorul (NivelAccessDate/RecordsAccessor.ts)

- `getAllRecords()` - `find` cu `relations: { zone: { user: true } }`
  -> un singur SELECT cu LEFT JOIN pe `dns_zones` si `users`
- `addRecord(data)` - AddEntity
- `recordExists(...)` - verificare de duplicat
- `getAllZones()` - optiunile listei de selectie pentru cheia straina
- `getZoneById(id)` - verificare ca zona exista si este activa

## Pasul 3 - Controller-ul (pornit "empty")

`RecordsController` are doar actiunile cerute:

| Ruta                          | Actiune                                             |
|-------------------------------|-----------------------------------------------------|
| GET  /Records                 | Index - lista tuturor inregistrarilor               |
| GET  /Records/Create          | Create - formular gol                               |
| GET  /Records/Create?zoneId=1 | Create cu zona preselectata (link din Zone/Details) |
| POST /Records/Create          | Create - validare + salvare, apoi redirect la Index |

La POST:

1. `fromForm` + `validate()` -> daca exista erori, formularul se reafiseaza cu mesaje (400)
2. zona din cheia straina trebuie sa existe si sa fie `active` (regula din fluxul SubNET)
3. inregistrare identica deja existenta -> 409
4. `addRecord` -> redirect `/Records?msg=created` (Post/Redirect/Get)

## Pasul 4 - View-urile

- `Records/Index.tsx`: coloanele Zona si Proprietar vin din alte tabele; valorile lungi (DKIM) sunt scurtate.
- `Records/Create.tsx`: 2 liste de selectie (zona, tip), 4 casete text (host, valoare, prioritate, TTL), 1 checkbox.
- `Shared/Layout.tsx`: meniul are acum si "Inregistrari DNS".
- `Zones/Details.tsx`: link "Adauga inregistrare" catre Create cu zona preselectata.

## Rulare

```
cd C:\PPAW\dns-platform
npm run update-database
npm run web
```

Apoi deschide http://localhost:3000/Records

## Fisiere de trimis

1. Modelul: `src/WebApp/models/DnsRecordViewModel.ts`
2. Controller-ul: `src/WebApp/controllers/RecordsController.tsx`
3. View-urile: `src/WebApp/views/Records/Index.tsx`, `src/WebApp/views/Records/Create.tsx`
