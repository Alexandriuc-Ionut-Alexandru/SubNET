import { Router, type Request, type Response } from 'express';
import type { RecordsAccessor } from '../../NivelAccessDate/RecordsAccessor';
import { DnsRecordViewModel, RECORD_TYPES } from '../models/DnsRecordViewModel';
import { TTL_MIN, TTL_MAX } from '../models/DnsZoneViewModel';
import { renderView } from '../views/render';
import { Index } from '../views/Records/Index';
import { Create, type RecordFormProps } from '../views/Records/Create';

// Lab6: controller-ul MVC pentru a doua entitate, DnsRecord (echivalentul CarsController).
// Pornit ca un controller "empty", cu actiunile Index si Create adaugate manual.
// Rute:  GET  /Records                 -> Index
//        GET  /Records/Create[?zoneId] -> Create (formular gol; zona poate fi preselectata)
//        POST /Records/Create          -> Create (salvare)
export class RecordsController {
  constructor(private readonly accessor: RecordsAccessor) {}

  get router(): Router {
    const r = Router();
    r.get('/', this.index);
    r.get('/Create', this.createGet);
    r.post('/Create', this.createPost);
    return r;
  }

  // GET /Records
  index = async (req: Request, res: Response) => {
    const records = await this.accessor.getAllRecords();
    const model = records.map((r) => DnsRecordViewModel.fromEntity(r));
    renderView(res, <Index model={model} message={req.query.msg === 'created' ? 'Inregistrarea a fost adaugata.' : null} />);
  };

  // GET /Records/Create
  createGet = async (req: Request, res: Response) => {
    const model = new DnsRecordViewModel();
    const zoneId = Number(req.query.zoneId);
    if (Number.isInteger(zoneId) && zoneId > 0) model.zoneId = zoneId;
    renderView(res, <Create {...await this.formProps(model, {})} />);
  };

  // POST /Records/Create
  createPost = async (req: Request, res: Response) => {
    const model = DnsRecordViewModel.fromForm(req.body ?? {});
    const errors = model.validate();

    // Reguli care au nevoie de baza de date: zona (cheia straina) exista si este activa
    const zone = model.zoneId ? await this.accessor.getZoneById(model.zoneId) : null;
    if (!errors.zoneId) {
      if (!zone) errors.zoneId = 'Zona selectata nu exista.';
      else if (zone.status !== 'active') errors.zoneId = 'Inregistrarile se pot adauga doar in zone active.';
    }
    if (Object.keys(errors).length || !zone) {
      return renderView(res, <Create {...await this.formProps(model, errors)} />, 400);
    }

    const data = model.toEntityData(zone.defaultTtl);
    if (await this.accessor.recordExists(data.zoneId, data.recordType, data.hostName, data.recordValue)) {
      const duplicate = { recordValue: 'Exista deja o inregistrare identica in aceasta zona.' };
      return renderView(res, <Create {...await this.formProps(model, duplicate)} />, 409);
    }

    await this.accessor.addRecord(data);
    res.redirect('/Records?msg=created');
  };

  // Datele pentru formular, inclusiv optiunile listelor de selectie
  private async formProps(model: DnsRecordViewModel, errors: Record<string, string>): Promise<RecordFormProps> {
    const zones = await this.accessor.getAllZones();
    return {
      model,
      errors,
      zones: zones.map((z) => ({
        value: String(z.id),
        text: `${z.domainName} - ${z.user?.fullName ?? ''} (TTL ${z.defaultTtl} s)${z.status === 'active' ? '' : ' [inactiva]'}`,
      })),
      types: RECORD_TYPES,
      ttlMin: TTL_MIN,
      ttlMax: TTL_MAX,
    };
  }
}
