import type { DnsZoneViewModel, SelectOption } from '../../models/DnsZoneViewModel';
import { FieldError } from '../Shared/FieldError';

export interface ZoneFormProps {
  model: DnsZoneViewModel;
  errors: Record<string, string>;
  owners: SelectOption[];
  statuses: SelectOption[];
  ttlMin: number;
  ttlMax: number;
}

interface Props extends ZoneFormProps {
  submitText: string;
  cancelUrl: string;
}

// Formularul comun pentru Create si Edit (POST clasic catre aceeasi ruta)
export function ZoneForm({ model, errors, owners, statuses, ttlMin, ttlMax, submitText, cancelUrl }: Props) {
  const invalid = (field: string) => (errors[field] ? 'invalid' : undefined);

  return (
    <form method="post" className="form" noValidate>
      {/* caseta text */}
      <div className="field">
        <label htmlFor="domainName">Domeniu</label>
        <input type="text" id="domainName" name="domainName" defaultValue={model.domainName}
          placeholder="exemplu.ro" maxLength={253} autoComplete="off" required className={invalid('domainName')} />
        <FieldError text={errors.domainName} />
      </div>

      {/* lista de selectie: proprietar */}
      <div className="field">
        <label htmlFor="ownerId">Proprietar</label>
        <select id="ownerId" name="ownerId" required defaultValue={model.ownerId ? String(model.ownerId) : ''}
          className={invalid('ownerId')}>
          <option value="">Selecteaza proprietarul</option>
          {owners.map((o) => <option key={o.value} value={o.value}>{o.text}</option>)}
        </select>
        <FieldError text={errors.ownerId} />
      </div>

      {/* lista de selectie: status */}
      <div className="field">
        <label htmlFor="status">Status</label>
        <select id="status" name="status" defaultValue={model.status} className={invalid('status')}>
          {statuses.map((s) => <option key={s.value} value={s.value}>{s.text}</option>)}
        </select>
        <FieldError text={errors.status} />
      </div>

      {/* caseta text numerica */}
      <div className="field">
        <label htmlFor="defaultTtl">TTL implicit (secunde)</label>
        <input type="text" id="defaultTtl" name="defaultTtl" defaultValue={model.defaultTtl}
          inputMode="numeric" className={invalid('defaultTtl')} />
        {errors.defaultTtl
          ? <FieldError text={errors.defaultTtl} />
          : <span className="hint">Intre {ttlMin} si {ttlMax}.</span>}
      </div>

      {/* checkbox */}
      <div className="field field-check">
        <input type="checkbox" id="dnssecEnabled" name="dnssecEnabled" defaultChecked={model.dnssecEnabled} />
        <label htmlFor="dnssecEnabled">DNSSEC activat</label>
      </div>

      <div className="form-actions">
        <button type="submit" className="btn btn-primary">{submitText}</button>
        <a href={cancelUrl}>Renunta</a>
      </div>
    </form>
  );
}
