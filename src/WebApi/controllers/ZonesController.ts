import { Router, type Request, type Response } from 'express';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import type { ZonesAccessor } from '../../NivelAccessDate/ZonesAccessor';
import { isUniqueViolation } from '../../NivelAccessDate/dbErrors';
import { toZoneDetailsDto, toZoneDtos } from '../mapping/ZoneMapper';
import { ZoneInputDto } from '../models/ZoneInputDto';

type Errors = Record<string, string[]>;

const DUPLICATE_DOMAIN = 'Exista deja o zona cu acest domeniu.';

// Lab7: controller-ul API pentru entitatea DnsZone (echivalentul ProduseController : ApiController).
// Raspunde cu JSON; datele vin din NivelAccessDate (ZonesAccessor), entitatile din LibrarieModele.
//   GET  /api/zones      -> Get()          lista zonelor            200
//   GET  /api/zones/:id  -> Get(int id)    detaliile unei zone      200 | 404
//   POST /api/zones      -> Post(zona)     adaugare                 201 | 400 | 409
//   PUT  /api/zones/:id  -> Put(id, zona)  actualizare              200 | 400 | 404 | 409
//   DELETE /api/zones/:id -> Delete(id)    stergere LOGICA (Lab9)   204 | 404
// Lab9: Get si GetAll nu mai intorc zonele sterse logic (filtrul este in ZonesAccessor).
export class ZonesController {
  constructor(private readonly accessor: ZonesAccessor) {}

  get router(): Router {
    const r = Router();
    r.get('/', this.getAll);
    r.get('/:id', this.getById);
    r.post('/', this.post);
    r.put('/:id', this.put);
    r.delete('/:id', this.delete);
    return r;
  }

  // DELETE /api/zones/5  -> Lab9: stergere LOGICA; un al doilea DELETE pe aceeasi zona da 404
  delete = async (req: Request, res: Response) => {
    const id = parseId(req);
    if (!id || !(await this.accessor.softDeleteZone(id))) return notFound(res, req.params.id);
    res.status(204).end();
  };

  // GET /api/zones
  getAll = async (_req: Request, res: Response) => {
    const zones = await this.accessor.getAllZones();
    res.json(toZoneDtos(zones));
  };

  // GET /api/zones/5
  getById = async (req: Request, res: Response) => {
    const id = parseId(req);
    const zone = id ? await this.accessor.getZoneById(id) : null;
    if (!zone) return notFound(res, req.params.id);
    res.json(await toZoneDetailsDto(zone));
  };

  // POST /api/zones   (Body: { domainName, ownerId, status?, defaultTtl?, dnssecEnabled? })
  post = async (req: Request, res: Response) => {
    if (!isJsonObject(req.body)) return badBody(res);

    const input = plainToInstance(ZoneInputDto, withoutNulls(req.body));
    const errors = await this.validate(input);
    if (errors) return validationProblem(res, errors);
    if (await this.isDuplicateDomain(input.domainName, null)) return conflict(res);

    try {
      const created = await this.accessor.addZone(input.toEntityData());
      const zone = await this.accessor.getZoneById(created.id);
      res.status(201).location(`/api/zones/${created.id}`).json(await toZoneDetailsDto(zone!));
    } catch (err) {
      if (!isUniqueViolation(err)) throw err;
      conflict(res);
    }
  };

  // PUT /api/zones/5   (Body: { domainName, ownerId, status?, defaultTtl?, dnssecEnabled? })
  // domainName si ownerId sunt obligatorii; campurile optionale lipsa isi pastreaza valoarea curenta.
  put = async (req: Request, res: Response) => {
    const id = parseId(req);
    const existing = id ? await this.accessor.getZoneByIdShallow(id) : null;
    if (!id || !existing) return notFound(res, req.params.id);
    if (!isJsonObject(req.body)) return badBody(res);

    const current = { status: existing.status, defaultTtl: existing.defaultTtl, dnssecEnabled: existing.dnssecEnabled };
    const input = plainToInstance(ZoneInputDto, { ...current, ...withoutNulls(req.body) });
    const errors = await this.validate(input);
    if (errors) return validationProblem(res, errors);
    if (await this.isDuplicateDomain(input.domainName, id)) return conflict(res);

    try {
      await this.accessor.updateZone(id, input.toEntityData());
      const zone = await this.accessor.getZoneById(id);
      res.json(await toZoneDetailsDto(zone!));
    } catch (err) {
      if (!isUniqueViolation(err)) throw err;
      conflict(res);
    }
  };

  // Validarea modelului (class-validator, ~ ModelState.IsValid) + reguli care au nevoie de baza de date.
  // Intoarce null daca totul este valid.
  private async validate(input: ZoneInputDto): Promise<Errors | null> {
    const errors: Errors = {};
    const result = await validate(input, { whitelist: true, forbidNonWhitelisted: true, stopAtFirstError: true });
    for (const e of result) {
      errors[e.property] = e.constraints?.whitelistValidation
        ? ['Camp necunoscut sau care nu poate fi modificat.']
        : Object.values(e.constraints ?? {});
    }

    if (!errors.ownerId && !(await this.accessor.userExists(input.ownerId))) {
      errors.ownerId = ['Utilizatorul cu acest ownerId nu exista.'];
    }
    return Object.keys(errors).length ? errors : null;
  }

  // Domeniul este deja folosit de alta zona? (-> 409 Conflict)
  private async isDuplicateDomain(domainName: string, currentId: number | null): Promise<boolean> {
    const sameDomain = await this.accessor.getZoneByDomain(domainName);
    return !!sameDomain && sameDomain.id !== currentId;
  }
}

function parseId(req: Request): number | null {
  const id = Number(req.params.id);
  return Number.isInteger(id) && id > 0 ? id : null;
}

function isJsonObject(body: unknown): body is Record<string, unknown> {
  return typeof body === 'object' && body !== null && !Array.isArray(body);
}

// null trimis explicit = camp netrimis (se aplica valoarea implicita / curenta)
function withoutNulls(body: Record<string, unknown>): Record<string, unknown> {
  return Object.fromEntries(Object.entries(body).filter(([, v]) => v !== null));
}

// Raspunsurile de eroare urmeaza formatul ProblemDetails (RFC 9457), ca in ASP.NET Web API
function notFound(res: Response, id: unknown) {
  res.status(404).json({ status: 404, title: 'Zona negasita', detail: `Nu exista nicio zona cu id-ul ${String(id)}.` });
}

function badBody(res: Response) {
  res.status(400).json({
    status: 400,
    title: 'Body invalid',
    detail: 'Trimite un obiect JSON, cu header-ul Content-Type: application/json.',
  });
}

function validationProblem(res: Response, errors: Errors) {
  res.status(400).json({ status: 400, title: 'Date invalide', errors });
}

function conflict(res: Response) {
  res.status(409).json({ status: 409, title: 'Conflict', errors: { domainName: [DUPLICATE_DOMAIN] } });
}
