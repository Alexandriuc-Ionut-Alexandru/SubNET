# Lab9 - Stergere fizica si stergere logica (SubNET)

Enuntul este scris pentru ASP.NET MVC si Entity Framework. Aici e rezolvat pe proiectul SubNET:
Node.js, TypeORM, PostgreSQL si React randat pe server.

| Exercitiu | Entitate | De ce |
|---|---|---|
| 1. Stergere **fizica** | `DnsRecord` (`dns_records`) | Id-ul unei inregistrari nu este cheie straina in niciun alt tabel, deci `DELETE` nu sterge nimic in cascada. |
| 2. Stergere **logica** | `DnsZone` (`dns_zones`) | `dns_zones.id` este cheie straina in `dns_records`, `dns_nameservers`, `dns_health_checks` si `dns_audit_logs`. O stergere fizica ar sterge in cascada (`ON DELETE CASCADE`) inregistrarile si nameserverele zonei, deci istoricul s-ar pierde. |

## 1. Stergerea fizica a unei inregistrari DNS

- **Ce sterge:** `RecordsAccessor.deleteRecord(id)` sterge randul din baza cu `DELETE FROM dns_records WHERE id = ...`.
- **Pastrarea istoricului:** in aceeasi tranzactie, continutul inregistrarii (tip, host, valoare, TTL, prioritate) se salveaza in `dns_audit_logs`, cu actiunea `RECORD_DELETED`.
- **Pasii in MVC** (ca actiunile `Delete` / `DeleteConfirmed` generate de ASP.NET MVC):
  - `GET /Records/Delete/:id` afiseaza pagina de confirmare;
  - `POST /Records/Delete/:id` sterge inregistrarea si te intoarce la lista sau la pagina zonei (parametrul `returnTo`).
- **De unde pornesti:**
  - linkul **Stergere** din lista de inregistrari;
  - linkul **Sterge** de pe fiecare card din pagina zonei.

## 2. Stergerea logica a unei zone

### Modelul si migrarea
- **Proprietati noi** pe `DnsZone`:
  - `isDeleted` (coloana `is_deleted`, implicit `false`), echivalentul proprietatii `IsDeleted` din enunt;
  - `deletedAt` (coloana `deleted_at`), momentul stergerii.
- **Migrarea** `ZoneSoftDelete_20261218`:
  - adauga cele doua coloane;
  - inlocuieste `UNIQUE(domain_name)` cu un index unic **partial** (`WHERE is_deleted = false`). Astfel un domeniu sters logic poate fi creat din nou ca zona noua.

### Operatia de stergere
- `ZonesAccessor.softDeleteZone(id)` face un `UPDATE` (`is_deleted = true`, `deleted_at = now()`), nu un `DELETE`.
- In aceeasi tranzactie scrie in `dns_audit_logs` actiunea `ZONE_SOFT_DELETED`.
- Inregistrarile, nameserverele si logurile zonei raman in baza.

### Operatiile Get si GetAll actualizate
Toate filtreaza `isDeleted = false`:

| Metoda | Unde se foloseste |
|---|---|
| `ZonesAccessor.getAllZones` | GetAll: lista de zone din MVC si `GET /api/zones` |
| `ZonesAccessor.getZoneById` | Get: Details, Edit si `GET /api/zones/:id` |
| `ZonesAccessor.getZoneByIdShallow`, `getZoneByDomain`, `updateZone` | Edit, DNSSEC, cautarea din bara CLI, verificarea de domeniu duplicat |
| `RecordsAccessor.getAllRecords` | lista de inregistrari: nu le mai arata pe cele din zonele sterse |
| `RecordsAccessor.getAllZones`, `getZoneById` | lista de zone din formularul de inregistrare noua si validarea lui |

### Unde se poate sterge o zona
- **Aplicatia MVC:**
  - `GET /Zones/Delete/:id` afiseaza confirmarea: datele zonei si cate inregistrari si nameservere raman pastrate;
  - `POST /Zones/Delete/:id` face stergerea.
  - Linkurile sunt in lista de zone (**Stergere**) si in pagina zonei (butonul **Stergere**).
- **API-ul:** `DELETE /api/zones/:id` raspunde `204 No Content`. Daca zona nu exista sau e deja stearsa, raspunde `404`.
- **Aplicatia demo din Lab8:** butonul **Stergere** din pagina zonei apeleaza `DELETE /api/zones/:id`.
- **Postman:** colectia are doua cereri noi, `Delete - stergere logica (204)` si `Delete - zona deja stearsa (404)`.

## Pasi de rulare

```
npm run update-database     # aplica migrarea ZoneSoftDelete (o singura data)
npm run web                 # aplicatia MVC  -> http://localhost:3000
npm run api                 # API-ul         -> http://localhost:5000/api
```

Ca sa vezi in baza ce s-a sters logic si ce s-a sters fizic:

```sql
SELECT id, domain_name, is_deleted, deleted_at FROM dns_zones ORDER BY id;
SELECT action, zone_id, details, created_at FROM dns_audit_logs ORDER BY id DESC;
```

## Verificare

Am rulat 37 de verificari automate pe o baza temporara. Toate au trecut:

- **API:**
  - `DELETE` raspunde 204;
  - dupa stergere, `GET /:id` raspunde 404 si `GET` nu mai contine zona;
  - un `DELETE` sau un `PUT` repetat pe zona stearsa raspunde 404;
  - acelasi domeniu poate fi creat din nou;
  - un domeniu duplicat intre zonele active primeste in continuare 409;
  - CORS permite `DELETE` din aplicatia demo.
- **Stergere fizica:**
  - randul dispare din `dns_records`;
  - logul `RECORD_DELETED` contine valorile inregistrarii;
  - o a doua stergere raspunde 404;
  - un `returnTo` extern este ignorat.
- **Stergere logica:**
  - zona dispare din toate listele, din Details, Edit, DNSSEC, cautarea CLI si formularul de inregistrari;
  - in baza raman zona (cu `is_deleted = true`), inregistrarea si nameserverul ei.
- **Migrarea:**
  - `up`, `down` si din nou `up` merg;
  - schema bazei coincide cu entitatile (`migration:generate --check`: fara diferente);
  - seed-ul ruleaza corect si dupa ce o zona din seed a fost stearsa logic.
