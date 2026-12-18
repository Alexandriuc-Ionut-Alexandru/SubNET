import { useState, type FormEvent } from 'react';
import { api, ApiError, type UserDto, type ZoneDetailsDto, type ZoneInput } from '../api';
import { href } from '../router';
import { useApi } from '../useApi';
import { Endpoint, Loading, LoadError } from '../components';
import { FieldError } from '../../../src/WebApp/views/Shared/FieldError';
import { DOMAIN_REGEX, TTL_DEFAULT, TTL_MAX, TTL_MIN } from '../../../src/LibrarieModele/ZoneRules';

const STATUSES = [
  { value: 'active', text: 'Activa' },
  { value: 'pending', text: 'In asteptare' },
  { value: 'suspended', text: 'Suspendata' },
];

interface Props {
  id?: number;                                   // lipsa -> creare (POST), altfel editare (PUT)
  onSaved: (message: string, to: string) => void;
}

// Pagina de creare / editare: GET /api/users (+ GET /api/zones/:id la editare), apoi POST sau PUT
export function ZoneForm({ id, onSaved }: Props) {
  const { data, error, loading, reload } = useApi(
    (signal) => Promise.all([api.getUsers(signal), id ? api.getZone(id, signal) : Promise.resolve(null)]),
    [id],
  );

  if (loading && !data) return <Loading />;
  if (error || !data) return <LoadError error={error ?? new Error('Datele nu au putut fi incarcate.')} onRetry={reload} />;

  const [users, zone] = data;
  return <Editor users={users} zone={zone} onSaved={onSaved} />;
}

interface FormValues {
  domainName: string;
  ownerId: string;
  status: string;
  defaultTtl: string;
  dnssecEnabled: boolean;
}

function Editor({ users, zone, onSaved }: { users: UserDto[]; zone: ZoneDetailsDto | null; onSaved: Props['onSaved'] }) {
  const [values, setValues] = useState<FormValues>(() => ({
    domainName: zone?.domainName ?? '',
    ownerId: zone ? String(zone.ownerId) : '',
    status: zone?.status ?? 'active',
    defaultTtl: String(zone?.defaultTtl ?? TTL_DEFAULT),
    dnssecEnabled: zone?.dnssecEnabled ?? false,
  }));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const set = <K extends keyof FormValues>(key: K, value: FormValues[K]) => {
    setValues((v) => ({ ...v, [key]: value }));
    setErrors(({ [key]: _removed, ...rest }) => rest);
  };

  async function submit(e: FormEvent) {
    e.preventDefault();
    const input: ZoneInput = {
      domainName: values.domainName.trim().toLowerCase(),
      ownerId: Number(values.ownerId),
      status: values.status,
      defaultTtl: Number(values.defaultTtl),
      dnssecEnabled: values.dnssecEnabled,
    };

    // Validare in browser (aceleasi reguli ca pe server); serverul valideaza oricum din nou
    const clientErrors = validate(values);
    setErrors(clientErrors);
    setFormError(null);
    if (Object.keys(clientErrors).length) return;

    setSaving(true);
    try {
      const saved = zone ? await api.updateZone(zone.id, input) : await api.createZone(input);
      onSaved(zone ? 'Modificarile au fost salvate prin PUT.' : 'Zona a fost creata prin POST.', href.details(saved.id));
    } catch (err) {
      setSaving(false);
      const problem = err instanceof ApiError ? err.problem : null;
      if (problem?.errors) {
        setErrors(Object.fromEntries(Object.entries(problem.errors).map(([k, v]) => [k, v[0] ?? ''])));
        const unknown = Object.keys(problem.errors).filter((k) => !(k in values));
        if (unknown.length) setFormError(problem.title);
      } else {
        setFormError((err as Error).message);
      }
    }
  }

  const invalid = (field: string) => (errors[field] ? 'invalid' : undefined);
  const cancel = zone ? href.details(zone.id) : href.list;

  return (
    <>
      <p className="crumbs">
        <a href={href.list}>Zone DNS</a> /{' '}
        {zone ? <><a href={href.details(zone.id)}>{zone.domainName}</a> / Editare</> : 'Zona noua'}
      </p>
      <div className="page-head">
        <h1>{zone ? 'Editare zona' : 'Zona noua'}</h1>
        <Endpoint method={zone ? 'PUT' : 'POST'} path={zone ? `/api/zones/${zone.id}` : '/api/zones'} />
      </div>

      <form className="form" noValidate onSubmit={submit}>
        {formError ? <p className="form-error" role="alert">{formError}</p> : null}

        <div className="field">
          <label htmlFor="domainName">Domeniu</label>
          <input type="text" id="domainName" value={values.domainName} onChange={(e) => set('domainName', e.target.value)}
            placeholder="exemplu.ro" maxLength={253} autoComplete="off" spellCheck={false} className={invalid('domainName')}
            aria-invalid={!!errors.domainName} />
          <FieldError text={errors.domainName} />
        </div>

        <div className="field">
          <label htmlFor="ownerId">Proprietar</label>
          <select id="ownerId" value={values.ownerId} onChange={(e) => set('ownerId', e.target.value)}
            className={invalid('ownerId')} aria-invalid={!!errors.ownerId}>
            <option value="">Selecteaza proprietarul</option>
            {users.map((u) => <option key={u.id} value={u.id}>{u.fullName} ({u.email})</option>)}
          </select>
          <FieldError text={errors.ownerId} />
        </div>

        <div className="field">
          <label htmlFor="status">Status</label>
          <select id="status" value={values.status} onChange={(e) => set('status', e.target.value)} className={invalid('status')}>
            {STATUSES.map((s) => <option key={s.value} value={s.value}>{s.text}</option>)}
          </select>
          <FieldError text={errors.status} />
        </div>

        <div className="field">
          <label htmlFor="defaultTtl">TTL implicit (secunde)</label>
          <input type="text" id="defaultTtl" value={values.defaultTtl} onChange={(e) => set('defaultTtl', e.target.value)}
            inputMode="numeric" className={invalid('defaultTtl')} aria-invalid={!!errors.defaultTtl} />
          {errors.defaultTtl ? <FieldError text={errors.defaultTtl} /> : <span className="hint">Intre {TTL_MIN} si {TTL_MAX}.</span>}
        </div>

        <div className="field field-check">
          <input type="checkbox" id="dnssecEnabled" checked={values.dnssecEnabled}
            onChange={(e) => set('dnssecEnabled', e.target.checked)} />
          <label htmlFor="dnssecEnabled">DNSSEC activat</label>
        </div>

        <div className="form-actions">
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? 'Se salveaza...' : zone ? 'Salveaza' : 'Creeaza zona'}
          </button>
          <a href={cancel}>Renunta</a>
        </div>
      </form>
    </>
  );
}

function validate(v: FormValues): Record<string, string> {
  const errors: Record<string, string> = {};
  const domain = v.domainName.trim().toLowerCase();
  if (!domain) errors.domainName = 'Numele domeniului este obligatoriu.';
  else if (!DOMAIN_REGEX.test(domain)) errors.domainName = 'Nume de domeniu invalid (ex. exemplu.ro).';
  if (!v.ownerId) errors.ownerId = 'Selecteaza proprietarul zonei.';
  const ttl = Number(v.defaultTtl);
  if (!/^\d+$/.test(v.defaultTtl.trim()) || ttl < TTL_MIN || ttl > TTL_MAX) {
    errors.defaultTtl = `TTL-ul trebuie sa fie un numar intreg intre ${TTL_MIN} si ${TTL_MAX} secunde.`;
  }
  return errors;
}
