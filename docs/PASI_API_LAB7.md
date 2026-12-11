# Lab7 - API (SubNET)

Stack: Node.js + TypeScript + Express (JSON) + TypeORM + PostgreSQL.
Entitatea: **DnsZone** (`dns_zones`). Baza: `dns_sub_db_codefirst`.

## Echivalente .NET -> SubNET

| Enunt (.NET Web API)                        | SubNET                                                        |
|---------------------------------------------|---------------------------------------------------------------|
| Proiect Web API separat                     | `src/WebApi/` (server propriu, port 5000, `npm run api`)      |
| Referinta catre NivelAccesDate              | `ZonesAccessor` din `src/NivelAccessDate/`                    |
| Referinta catre LibrarieModele              | entitatile din `src/LibrarieModele/`                          |
| connectionStrings din web.config            | `.env` (DB_*, CODEFIRST_DB_NAME), citit de DnsCodeFirstContext |
| ProduseController : ApiController           | `src/WebApi/controllers/ZonesController.ts`                   |
| AutoMapper                                  | `class-transformer` (`src/WebApi/mapping/ZoneMapper.ts`)      |
| [Required], [Range], ModelState.IsValid     | `class-validator` (`src/WebApi/models/ZoneInputDto.ts`)       |
| Postman                                     | `docs/SubNET_API.postman_collection.json`                     |

## Ex. 1 - Get si Get(int id)

| Endpoint              | Raspuns                                             |
|-----------------------|-----------------------------------------------------|
| GET /api/zones        | 200 - lista zonelor (`ZoneDto[]`)                   |
| GET /api/zones/:id    | 200 - zona cu nameservere si inregistrari (`ZoneDetailsDto`) |
|                       | 404 - zona nu exista                                 |

Datele vin din `ZonesAccessor.getAllZones()` / `getZoneById(id)` (aceleasi metode ca in MVC).

## Ex. 2 - Model diferit + mapper automat

`src/WebApi/models/ZoneDto.ts` - modelele returnate, diferite de entitati:
- `ZoneDto`: aplatizeaza proprietarul (`user.fullName` -> `ownerName`, `user.email` -> `ownerEmail`, `userId` -> `ownerId`)
- `ZoneDetailsDto`: + `nameservers`, `records`, `recordCount` (camp calculat)
- `RecordDto`: redenumeste coloanele (`recordType` -> `type`, `hostName` -> `host`, `recordValue` -> `value`);
  `priority` apare doar la MX

Maparea se face automat cu `plainToInstance(ZoneDto, entitate, { excludeExtraneousValues: true })`:
proprietatile cu acelasi nume se copiaza singure, iar decoratorii `@Expose` / `@Transform` / `@Type`
sunt configurarea (echivalentul `CreateMap<>().ForMember()`). Ce nu e marcat cu `@Expose` nu ajunge in JSON.

## Ex. 3 - Post si Put (obiect in Body)

Body JSON (header `Content-Type: application/json`):

```json
{
  "domainName": "exemplu.ro",
  "ownerId": 1,
  "status": "active",
  "defaultTtl": 3600,
  "dnssecEnabled": false
}
```

`domainName` si `ownerId` sunt obligatorii. Daca lipsesc campurile optionale, la POST se pun valorile implicite (`active`, `3600`, `false`), iar la PUT se pastreaza valorile curente.

| Endpoint            | Coduri                                                                 |
|---------------------|------------------------------------------------------------------------|
| POST /api/zones     | 201 + header `Location: /api/zones/{id}` + zona creata                 |
| PUT /api/zones/:id  | 200 + zona actualizata                                                 |
| ambele              | 400 date invalide (erori pe fiecare camp), 409 domeniu duplicat        |
| PUT                 | 404 zona inexistenta                                                   |

Validari: domeniu valid, ownerId existent, status din (active, pending, suspended),
TTL intre 60 si 86400, dnssecEnabled boolean. Campurile necunoscute (ex. `id`, `createdAt`) sunt respinse.
Erorile au formatul ProblemDetails, ca in ASP.NET:

```json
{ "status": 400, "title": "Date invalide", "errors": { "defaultTtl": ["defaultTtl trebuie sa fie cel putin 60."] } }
```

## Rulare si testare cu Postman

```
cd C:\PPAW\dns-platform
npm run update-database
npm run api
```

In Postman: **Import** -> fisierul `docs/SubNET_API.postman_collection.json`.
Ruleaza intai "Post - zona noua": id-ul zonei create se salveaza in variabila `newZoneId`, folosita de "Put".

## Fisiere

- `src/WebApi/server.ts`
- `src/WebApi/controllers/ZonesController.ts`
- `src/WebApi/models/ZoneDto.ts`, `src/WebApi/models/ZoneInputDto.ts`
- `src/WebApi/mapping/ZoneMapper.ts`
- `src/LibrarieModele/ZoneRules.ts` (reguli comune MVC + API)
- `src/NivelAccessDate/dbErrors.ts`
