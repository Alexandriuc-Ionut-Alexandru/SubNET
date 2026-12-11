import { Layout } from '../Shared/Layout';
import { FieldError } from '../Shared/FieldError';
import type { DnsRecordViewModel } from '../../models/DnsRecordViewModel';
import type { SelectOption } from '../../models/DnsZoneViewModel';

export interface RecordFormProps {
  model: DnsRecordViewModel;
  errors: Record<string, string>;
  zones: SelectOption[];   // optiunile pentru cheia straina zone_id
  types: SelectOption[];
  ttlMin: number;
  ttlMax: number;
}

// Lab6 - view-ul pentru actiunea Create (GET: formular gol; POST invalid: formular cu erori)
export function Create({ model, errors, zones, types, ttlMin, ttlMax }: RecordFormProps) {
  const invalid = (field: string) => (errors[field] ? 'invalid' : undefined);

  return (
    <Layout title="Inregistrare noua" section="records">
      <p className="crumbs"><a href="/Records">Inregistrari DNS</a> / Inregistrare noua</p>
      <h1>Inregistrare noua</h1>

      <form method="post" className="form" noValidate>
        {/* lista de selectie pentru cheia straina: zona */}
        <div className="field">
          <label htmlFor="zoneId">Zona</label>
          <select id="zoneId" name="zoneId" required defaultValue={model.zoneId ? String(model.zoneId) : ''}
            className={invalid('zoneId')}>
            <option value="">Selecteaza zona</option>
            {zones.map((z) => <option key={z.value} value={z.value}>{z.text}</option>)}
          </select>
          <FieldError text={errors.zoneId} />
        </div>

        {/* lista de selectie: tipul inregistrarii */}
        <div className="field">
          <label htmlFor="recordType">Tip</label>
          <select id="recordType" name="recordType" defaultValue={model.recordType} className={invalid('recordType')}>
            {types.map((t) => <option key={t.value} value={t.value}>{t.text}</option>)}
          </select>
          <FieldError text={errors.recordType} />
        </div>

        {/* caseta text: host */}
        <div className="field">
          <label htmlFor="hostName">Host</label>
          <input type="text" id="hostName" name="hostName" defaultValue={model.hostName}
            maxLength={253} autoComplete="off" className={invalid('hostName')} />
          {errors.hostName
            ? <FieldError text={errors.hostName} />
            : <span className="hint">"@" pentru radacina zonei, altfel ex. "www" sau "mail".</span>}
        </div>

        {/* caseta text: valoare */}
        <div className="field">
          <label htmlFor="recordValue">Valoare</label>
          <input type="text" id="recordValue" name="recordValue" defaultValue={model.recordValue}
            autoComplete="off" required className={invalid('recordValue')} />
          {errors.recordValue
            ? <FieldError text={errors.recordValue} />
            : <span className="hint">A: adresa IPv4, AAAA: adresa IPv6, CNAME / MX / NS: nume de domeniu, TXT: text liber.</span>}
        </div>

        {/* caseta text: prioritate (doar MX) */}
        <div className="field">
          <label htmlFor="priority">Prioritate</label>
          <input type="text" id="priority" name="priority" defaultValue={model.priority}
            inputMode="numeric" className={invalid('priority')} />
          {errors.priority
            ? <FieldError text={errors.priority} />
            : <span className="hint">Folosita doar pentru MX; valoarea mai mica are prioritate mai mare.</span>}
        </div>

        {/* checkbox: TTL-ul preluat din zona (camp din alt tabel) */}
        <div className="field field-check">
          <input type="checkbox" id="useZoneTtl" name="useZoneTtl" defaultChecked={model.useZoneTtl} />
          <label htmlFor="useZoneTtl">Foloseste TTL-ul implicit al zonei</label>
        </div>

        {/* caseta text: TTL propriu */}
        <div className="field">
          <label htmlFor="ttl">TTL propriu (secunde)</label>
          <input type="text" id="ttl" name="ttl" defaultValue={model.ttl}
            inputMode="numeric" className={invalid('ttl')} />
          {errors.ttl
            ? <FieldError text={errors.ttl} />
            : <span className="hint">Intre {ttlMin} si {ttlMax}. Se ignora daca este bifata optiunea de mai sus.</span>}
        </div>

        <div className="form-actions">
          <button type="submit" className="btn btn-primary">Adauga inregistrarea</button>
          <a href="/Records">Renunta</a>
        </div>
      </form>

      <p><a href="/Records">Inapoi la lista</a></p>
    </Layout>
  );
}
