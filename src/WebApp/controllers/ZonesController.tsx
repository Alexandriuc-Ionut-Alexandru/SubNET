import { Router, type Request, type Response } from 'express';
import type { ZonesAccessor } from '../../NivelAccessDate/ZonesAccessor';
import { isUniqueViolation } from '../../NivelAccessDate/dbErrors';
import { DnsZoneViewModel, ZONE_STATUSES, TTL_MIN, TTL_MAX } from '../models/DnsZoneViewModel';
import { renderView } from '../views/render';
import { Index } from '../views/Zones/Index';
import { Details } from '../views/Zones/Details';
import { Create } from '../views/Zones/Create';
import { Edit } from '../views/Zones/Edit';
import { Delete } from '../views/Zones/Delete';
import { NotFound } from '../views/Shared/NotFound';

const DUPLICATE_DOMAIN = 'Exista deja o zona cu acest domeniu.';

// Lab5: controller-ul MVC pentru entitatea DnsZone (echivalentul CompaniesController).
// View-urile sunt componente React randate pe server (renderView ~ return View(model)).
// Rute:  GET  /Zones               -> Index
//        GET  /Zones/Details/:id   -> Details
//        GET  /Zones/Create        -> Create (formular gol)
//        POST /Zones/Create        -> Create (salvare)
//        GET  /Zones/Edit/:id      -> Edit (formular completat)
//        POST /Zones/Edit/:id      -> Edit (salvare)
//        GET  /Zones/Delete/:id    -> Delete (confirmare)            Lab9
//        POST /Zones/Delete/:id    -> DeleteConfirmed (stergere LOGICA)
export class ZonesController {
  constructor(private readonly accessor: ZonesAccessor) {}

  get router(): Router {
    const r = Router();
    r.get('/', this.index);
    r.get('/Details/:id', this.details);
    r.get('/Create', this.createGet);
    r.post('/Create', this.createPost);
    r.get('/Edit/:id', this.editGet);
    r.post('/Edit/:id', this.editPost);
    r.get('/Delete/:id', this.deleteGet);
    r.post('/Delete/:id', this.deletePost);
    r.get('/Query', this.query);
    r.post('/Dnssec/:id', this.toggleDnssec);
    return r;
  }

  // GET /Zones/Query?z=proiect-dns.ro  (bara SUBNET_CLI din layout) -> detaliile zonei
  query = async (req: Request, res: Response) => {
    const domain = String(req.query.z ?? '').trim().toLowerCase().replace(/\.$/, '');
    const zone = domain ? await this.accessor.getZoneByDomain(domain) : null;
    if (!zone) {
      return renderView(res, <NotFound title="Zona negasita" detail={domain ? `Nicio zona pentru "${domain}".` : undefined} />, 404);
    }
    res.redirect(`/Zones/Details/${zone.id}`);
  };

  // POST /Zones/Dnssec/5  (comutatorul DNSSEC din Details) -> inverseaza dnssecEnabled
  toggleDnssec = async (req: Request, res: Response) => {
    const id = parseId(req);
    const zone = id ? await this.accessor.getZoneByIdShallow(id) : null;
    if (!id || !zone) return notFound(res);
    const { userId, domainName, status, defaultTtl } = zone;
    await this.accessor.updateZone(id, { userId, domainName, status, defaultTtl, dnssecEnabled: !zone.dnssecEnabled });
    res.redirect(`/Zones/Details/${id}?msg=${zone.dnssecEnabled ? 'dnssec-off' : 'dnssec-on'}`);
  };

  // GET /Zones
  index = async (req: Request, res: Response) => {
    const zones = await this.accessor.getAllZones();
    const model = await Promise.all(zones.map((z) => DnsZoneViewModel.fromEntity(z)));
    renderView(res, <Index model={model} message={messageFor(req.query.msg)} />);
  };

  // GET /Zones/Details/5
  details = async (req: Request, res: Response) => {
    const id = parseId(req);
    const zone = id ? await this.accessor.getZoneById(id) : null;
    if (!zone) return notFound(res);
    const model = await DnsZoneViewModel.fromEntity(zone, true);
    renderView(res, <Details model={model} message={messageFor(req.query.msg)} />);
  };

  // GET /Zones/Create
  createGet = async (_req: Request, res: Response) => {
    renderView(res, <Create {...await this.formProps(new DnsZoneViewModel(), {})} />);
  };

  // POST /Zones/Create
  createPost = async (req: Request, res: Response) => {
    const model = DnsZoneViewModel.fromForm(req.body ?? {});
    const errors = await this.validate(model);
    if (Object.keys(errors).length) {
      return renderView(res, <Create {...await this.formProps(model, errors)} />, 400);
    }

    try {
      const zone = await this.accessor.addZone(model.toEntityData());
      res.redirect(`/Zones/Details/${zone.id}?msg=created`);
    } catch (err) {
      if (!isUniqueViolation(err)) throw err;
      renderView(res, <Create {...await this.formProps(model, { domainName: DUPLICATE_DOMAIN })} />, 409);
    }
  };

  // GET /Zones/Edit/5
  editGet = async (req: Request, res: Response) => {
    const id = parseId(req);
    const zone = id ? await this.accessor.getZoneById(id) : null;
    if (!zone) return notFound(res);
    const model = await DnsZoneViewModel.fromEntity(zone);
    renderView(res, <Edit originalDomain={zone.domainName} {...await this.formProps(model, {})} />);
  };

  // POST /Zones/Edit/5
  editPost = async (req: Request, res: Response) => {
    const id = parseId(req);
    const existing = id ? await this.accessor.getZoneByIdShallow(id) : null;
    if (!id || !existing) return notFound(res);

    const model = DnsZoneViewModel.fromForm(req.body ?? {}, id);
    const errors = await this.validate(model);
    if (Object.keys(errors).length) {
      return renderView(res, <Edit originalDomain={existing.domainName} {...await this.formProps(model, errors)} />, 400);
    }

    try {
      await this.accessor.updateZone(id, model.toEntityData());
      res.redirect(`/Zones/Details/${id}?msg=updated`);
    } catch (err) {
      if (!isUniqueViolation(err)) throw err;
      renderView(res,
        <Edit originalDomain={existing.domainName} {...await this.formProps(model, { domainName: DUPLICATE_DOMAIN })} />, 409);
    }
  };

  // GET /Zones/Delete/5  -> pagina de confirmare
  deleteGet = async (req: Request, res: Response) => {
    const id = parseId(req);
    const zone = id ? await this.accessor.getZoneById(id) : null;
    if (!zone) return notFound(res);
    renderView(res, <Delete model={await DnsZoneViewModel.fromEntity(zone, true)} />);
  };

  // POST /Zones/Delete/5  -> Lab9: stergere LOGICA (zona ramane in baza cu is_deleted = true)
  deletePost = async (req: Request, res: Response) => {
    const id = parseId(req);
    if (!id || !(await this.accessor.softDeleteZone(id))) return notFound(res);
    res.redirect('/Zones?msg=deleted');
  };

  // Validarea din ViewModel + reguli care au nevoie de baza de date
  private async validate(model: DnsZoneViewModel): Promise<Record<string, string>> {
    const errors = model.validate();
    if (!errors.ownerId && !(await this.accessor.userExists(model.ownerId))) {
      errors.ownerId = 'Proprietarul selectat nu exista.';
    }
    if (!errors.domainName) {
      const existing = await this.accessor.getZoneByDomain(model.domainName);
      if (existing && existing.id !== model.id) errors.domainName = DUPLICATE_DOMAIN;
    }
    return errors;
  }

  // Datele comune pentru formularul Create / Edit (inclusiv optiunile listelor de selectie)
  private async formProps(model: DnsZoneViewModel, errors: Record<string, string>) {
    const users = await this.accessor.getAllUsers();
    return {
      model,
      errors,
      owners: users.map((u) => ({ value: String(u.id), text: `${u.fullName} (${u.email})` })),
      statuses: ZONE_STATUSES,
      ttlMin: TTL_MIN,
      ttlMax: TTL_MAX,
    };
  }
}

function parseId(req: Request): number | null {
  const id = Number(req.params.id);
  return Number.isInteger(id) && id > 0 ? id : null;
}

function notFound(res: Response) {
  renderView(res, <NotFound title="Zona negasita" />, 404);
}

function messageFor(msg: unknown): string | null {
  if (msg === 'created') return 'Zona a fost creata.';
  if (msg === 'updated') return 'Modificarile au fost salvate.';
  if (msg === 'deleted') return 'Zona a fost stearsa (logic): nu mai apare in aplicatie, dar istoricul ei ramane in baza.';
  if (msg === 'record-deleted') return 'Inregistrarea a fost stearsa definitiv.';
  if (msg === 'dnssec-on') return 'DNSSEC a fost activat.';
  if (msg === 'dnssec-off') return 'DNSSEC a fost dezactivat.';
  return null;
}
