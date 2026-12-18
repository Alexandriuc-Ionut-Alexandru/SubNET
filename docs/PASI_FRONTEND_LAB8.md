# Lab8 - Front-end care foloseste API-ul (SubNET)

Partea 2 (publicarea pe IIS) este descrisa in `docs/Lab8_Publicare_SubNET.docx`.

## Ce este

Aplicatie React care ruleaza in browser (folderul `frontend/`, construita cu Vite).
Nu acceseaza baza de date direct: toate datele vin din API-ul din Lab7, prin `fetch`.

| Pagina (adresa)          | Operatia API folosita                     |
|--------------------------|-------------------------------------------|
| `#/zones`                | GET /api/zones (Get)                      |
| `#/zones/5`              | GET /api/zones/5 (Get(id))                |
| `#/zones/new`            | GET /api/users + POST /api/zones (Post)   |
| `#/zones/5/edit`         | GET /api/zones/5 + PUT /api/zones/5 (Put) |
| bara `SUBNET_CLI> query` | GET /api/zones, cautare dupa domeniu      |

Fiecare pagina afiseaza endpoint-ul folosit (ex. `GET /api/zones`).
Erorile API-ului (400 pe campuri, 409 domeniu duplicat, 404) apar in interfata.

## Fisiere

- `frontend/src/api.ts` - clientul API (tipuri + `getZones`, `getZone`, `createZone`, `updateZone`, `getUsers`)
- `frontend/src/pages/ZoneList.tsx`, `ZoneDetails.tsx`, `ZoneForm.tsx` - paginile
- `frontend/src/App.tsx`, `router.ts`, `useApi.ts`, `components.tsx`
- Refolosite din aplicatia MVC: tema `src/WebApp/public/site.css`, `Shared/Dns.tsx`, `Shared/FieldError.tsx`,
  regulile din `src/LibrarieModele/ZoneRules.ts`

## Modificari in API (pentru front-end)

- `GET /api/users` - lista de proprietari pentru formular (`UsersController`, `UserDto`)
- CORS: front-end-ul de pe `proiect-mvc-demo.com` poate apela API-ul de pe `proiect-api-demo.com`
  (originile permise: variabila `CORS_ORIGINS`)

## Rulare in dezvoltare

```
npm run api        (terminal 1 - API pe portul 5000)
npm run frontend   (terminal 2 - http://localhost:5173/app/)
```

Vite trimite cererile `/api` catre API (proxy), deci nu e nevoie de CORS in dezvoltare.

## Build de productie

```
npm run build
```

Front-end-ul ajunge in `dist/frontend` si este servit de aplicatia MVC la `/app/`.
Adresa API-ului de productie vine din `frontend/.env.production`.
