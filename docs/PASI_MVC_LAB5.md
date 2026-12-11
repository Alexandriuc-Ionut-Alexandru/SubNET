# Pasi urmati - Laboratorul 5 (MVC - Node.js + TypeScript + Express)

Aplicatia: **SubNET** - platforma de gestionare a DNS-urilor.
Framework MVC folosit in locul ASP.NET MVC: **Express 5** (rutare + controllere) cu **React 19** pentru view-uri,
randate pe server (`renderToStaticMarkup`). Controller-ul ramane MVC clasic: actiuni GET/POST care intorc view-uri.
Entitatea considerata: **zona DNS** (`DnsZone`), cu urmatoarele controale de introducere a datelor:

| Camp | Control |
|---|---|
| Domeniu | caseta text |
| TTL implicit (secunde) | caseta text |
| Proprietar (din tabelul `users`) | lista de selectie |
| Status (`active` / `pending` / `suspended`) | lista de selectie |
| DNSSEC activat | checkbox |

## Corespondenta cu structura din enunt

| Enunt (ASP.NET MVC) | SubNET |
|---|---|
| Proiect Web MVC | `src/WebApp/` (pornire: `server.tsx`) |
| `CompanyViewModel` | `src/WebApp/models/DnsZoneViewModel.ts` |
| `CompaniesController` | `src/WebApp/controllers/ZonesController.tsx` |
| View-uri `Index`, `Details`, `Create`, `Edit` | componente React `src/WebApp/views/Zones/*.tsx` (+ `ZoneForm.tsx` comun pentru Create/Edit) |
| `_Layout.cshtml` | componenta `src/WebApp/views/Shared/Layout.tsx` |
| `return View(model)` | `renderView(res, <Index model={model} />)` din `src/WebApp/views/render.tsx` |
| Referinta la `NivelAccesDate` si `LibrarieModele` | import din `src/NivelAccessDate/ZonesAccessor.ts` si `src/LibrarieModele/` |
| `web.config` -> `connectionStrings` | `.env` (`DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `CODEFIRST_DB_NAME`) |

## Exercitiul 1 - Index si Details

1. `npm install express react react-dom` si `npm install -D @types/express @types/react @types/react-dom`;
   in `tsconfig.json`: `"jsx": "react-jsx"`.
2. `DnsZoneViewModel`: campurile afisate/editate, maparea entitate -> ViewModel (`fromEntity`) si formular -> ViewModel (`fromForm`).
3. Accesorul `ZonesAccessor` (in `NivelAccessDate`) lucreaza prin ORM-ul din Lab4 cu entitatile din `LibrarieModele`:
   - `getAllZones()` - lista zonelor cu proprietarul;
   - `getZoneById(id)` - o zona cu proprietar, nameservere si inregistrari DNS.
4. `ZonesController`:
   - `GET /Zones` -> `Index`: tabel cu domeniu, proprietar, status, TTL, DNSSEC si linkuri Editare / Detalii;
   - `GET /Zones/Details/:id` -> `Details`: datele zonei + nameserverele si inregistrarile DNS; 404 daca zona nu exista.

## Exercitiul 2 - Create si Edit

| Actiune | Rol |
|---|---|
| `GET /Zones/Create` | formular gol (status implicit `active`, TTL `3600`) |
| `POST /Zones/Create` | valideaza, apeleaza `ZonesAccessor.addZone()` (AddEntity), redirect la Details |
| `GET /Zones/Edit/:id` | formular completat cu datele zonei |
| `POST /Zones/Edit/:id` | valideaza, apeleaza `ZonesAccessor.updateZone()` (UpdateEntity), redirect la Details |

- Dupa salvare se face redirect (Post/Redirect/Get), ca reincarcarea paginii sa nu retrimita formularul.
- Validare (echivalentul `ModelState`): domeniu valid si unic, proprietar existent, status din lista, TTL intreg intre 60 si 86400.
  La erori formularul este reafisat cu valorile introduse si mesajul langa camp (HTTP 400).
- Checkbox-ul nebifat nu este trimis de browser; `fromForm` il interpreteaza ca `false`.
- Valorile selectate sunt precompletate cu `defaultValue` (casete text, liste de selectie) si `defaultChecked` (checkbox).
- React escapeaza automat textul afisat, deci un text ca `<script>` nu se executa.

## Rulare si testare

```bash
npm run update-database   # baza Code First din Lab4 (daca nu exista deja)
npm run web               # http://localhost:3000  (alt port: WEB_PORT=3055 npm run web)
```

Testat pe o baza temporara construita cu migrarile si seed-ul din Lab4:

| Test | Rezultat |
|---|---|
| Index / Details pentru zonele existente | afisate corect, cu nameservere si inregistrari |
| Create cu date invalide | 400, cate un mesaj de eroare pentru fiecare camp |
| Create cu domeniu existent | mesaj „Exista deja o zona cu acest domeniu.” |
| Create valid (checkbox bifat) | 302 -> Details, zona salvata cu DNSSEC activat |
| Edit (alt proprietar, alt status, checkbox debifat) | 302 -> Details, modificarile salvate |
| Edit cu TTL invalid | 400, formularul pastreaza valoarea introdusa |
| Id inexistent la Details / Edit (GET si POST) | 404 |

## Fisiere de predat

1. Modelul: `src/WebApp/models/DnsZoneViewModel.ts`
2. Controller-ul: `src/WebApp/controllers/ZonesController.tsx`
3. Accesorul: `src/NivelAccessDate/ZonesAccessor.ts`
4. View-urile (React): `src/WebApp/views/Zones/` (`Index`, `Details`, `Create`, `Edit`, `ZoneForm`), `src/WebApp/views/Shared/` si `render.tsx`
