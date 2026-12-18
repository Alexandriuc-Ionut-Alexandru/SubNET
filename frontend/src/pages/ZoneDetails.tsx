import { useState } from 'react';
import { api } from '../api';
import { href } from '../router';
import { useApi } from '../useApi';
import { Endpoint, Loading, LoadError } from '../components';
import { StatusText, TypeTag, toneOf } from '../../../src/WebApp/views/Shared/Dns';

const VALUE_PREVIEW = 46;

interface ZoneDetailsProps {
  id: number;
  message: string | null;
  onDeleted: (text: string, to: string) => void;
}

// Detaliile unei zone: GET /api/zones/:id; butonul Stergere apeleaza DELETE /api/zones/:id (Lab9)
export function ZoneDetails({ id, message, onDeleted }: ZoneDetailsProps) {
  const { data: zone, error, loading, reload } = useApi((signal) => api.getZone(id, signal), [id]);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  if (loading && !zone) return <Loading />;
  if (error || !zone) return <LoadError error={error ?? new Error('Zona nu a putut fi incarcata.')} onRetry={reload} />;

  const primary = zone.nameservers.find((n) => n.isPrimary);

  async function remove() {
    if (!zone || !window.confirm(`Stergi zona ${zone.domainName}? Ea ramane in baza, marcata ca stearsa.`)) return;
    setDeleting(true);
    setDeleteError(null);
    try {
      await api.deleteZone(zone.id);
      onDeleted(`Zona ${zone.domainName} a fost stearsa (logic).`, href.list);
    } catch (err) {
      setDeleteError((err as Error).message);
      setDeleting(false);
    }
  }

  return (
    <>
      <p className="crumbs"><a href={href.list}>Zone DNS</a> / {zone.domainName}</p>
      <div className="page-head">
        <div>
          <h1>{zone.domainName}</h1>
          <p className="muted">
            Proprietar: {zone.ownerName} <span className="dim">({zone.ownerEmail})</span>
            {' '}· creata la {new Date(zone.createdAt).toLocaleDateString('ro-RO')}
          </p>
        </div>
        <div className="head-actions">
          <Endpoint method="GET" path={`/api/zones/${zone.id}`} />
          <a className="btn" href={href.edit(zone.id)}>Editare</a>
          <button type="button" className="btn btn-danger" onClick={remove} disabled={deleting}>
            {deleting ? 'Se sterge...' : 'Stergere'}
          </button>
        </div>
      </div>

      {message ? <p className="alert" role="status">{message}</p> : null}
      {deleteError ? <p className="alert alert-error" role="alert">{deleteError}</p> : null}

      <div className="chips">
        <div className="chip chip-cyan">
          <span className="chip-label">ZONA: {zone.domainName}</span>
          <span className="chip-value"><StatusText status={zone.status} dnssec={zone.dnssecEnabled} /></span>
        </div>
        <div className="chip chip-magenta">
          <span className="chip-label">TTL IMPLICIT</span>
          <span className="chip-value">{zone.defaultTtl}s</span>
        </div>
        <div className="chip chip-yellow">
          <span className="chip-label">NAMESERVERE</span>
          <span className="chip-value">
            {zone.nameservers.length} {primary ? <span className="dim">// primar {primary.hostName}</span> : null}
          </span>
        </div>
      </div>

      <h2>Record management <span className="dim">// {zone.recordCount}</span></h2>
      {zone.records.length === 0 ? (
        <p className="panel panel-empty muted">Zona nu are inca inregistrari.</p>
      ) : (
        <div className="cards">
          {zone.records.map((r) => (
            <article key={r.id} className={`card card-${toneOf(r.type)}`}>
              <header className="card-head">
                <span className="card-type">{r.type}</span>
                <TypeTag recordType={r.type} hostName={r.host} />
              </header>
              <dl className="kv">
                <dt>HOST</dt><dd>{r.host}</dd>
                <dt>VALOARE</dt>
                <dd className="kv-value" title={r.value.length > VALUE_PREVIEW ? r.value : undefined}>
                  {r.value.length > VALUE_PREVIEW ? `${r.value.slice(0, VALUE_PREVIEW)}...` : r.value}
                </dd>
                <dt>TTL</dt>
                <dd>{r.ttl}s <span className="dim">// {r.ttl === zone.defaultTtl ? 'ZONA' : 'PROPRIU'}</span></dd>
                <dt>PRIORITATE</dt><dd>{r.priority ?? '-'}</dd>
                <dt>STATUS</dt><dd><StatusText status={zone.status} dnssec={zone.dnssecEnabled} /></dd>
              </dl>
            </article>
          ))}
        </div>
      )}

      <h2>Nameservere</h2>
      {zone.nameservers.length === 0 ? (
        <p className="panel panel-empty muted">Niciun nameserver configurat.</p>
      ) : (
        <table className="table">
          <thead><tr><th>Host</th><th>Adresa IP</th><th>Rol</th></tr></thead>
          <tbody>
            {zone.nameservers.map((n) => (
              <tr key={n.hostName}>
                <td className="mono">{n.hostName}</td>
                <td className="mono">{n.ipAddress ?? '-'}</td>
                <td>{n.isPrimary ? <span className="tag tag-cyan">PRIMAR</span> : <span className="tag tag-magenta">SECUNDAR</span>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      <p className="back"><a href={href.edit(zone.id)}>Editare</a> | <a href={href.list}>Inapoi la lista</a></p>
    </>
  );
}
