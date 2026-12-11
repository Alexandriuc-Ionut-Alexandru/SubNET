import { Layout, Alert } from '../Shared/Layout';
import type { DnsZoneViewModel } from '../../models/DnsZoneViewModel';

interface DetailsProps {
  model: DnsZoneViewModel;
  message: string | null;
}

// View-ul pentru actiunea Details: o zona, cu nameserverele si inregistrarile ei
export function Details({ model, message }: DetailsProps) {
  return (
    <Layout title={`Zona ${model.domainName}`}>
      <p className="crumbs"><a href="/Zones">Zone DNS</a> / {model.domainName}</p>
      <div className="page-head">
        <div>
          <h1>{model.domainName}</h1>
          <p className="muted">Detalii zona</p>
        </div>
        <a className="btn" href={`/Zones/Edit/${model.id}`}>Editare</a>
      </div>

      <Alert message={message} />

      <dl className="details">
        <dt>Domeniu</dt><dd>{model.domainName}</dd>
        <dt>Proprietar</dt><dd>{model.ownerName} <span className="muted">({model.ownerEmail})</span></dd>
        <dt>Status</dt><dd><span className={`badge badge-${model.status}`}>{model.statusText}</span></dd>
        <dt>TTL implicit</dt><dd>{model.defaultTtl} secunde</dd>
        <dt>DNSSEC</dt><dd>{model.dnssecEnabled ? 'Activat' : 'Dezactivat'}</dd>
        <dt>Creata la</dt><dd>{model.createdAt ? model.createdAt.toLocaleString('ro-RO') : '-'}</dd>
      </dl>

      <h2>Nameservere</h2>
      {model.nameservers.length === 0 ? (
        <p className="muted">Niciun nameserver configurat.</p>
      ) : (
        <table className="table">
          <thead><tr><th>Host</th><th>Adresa IP</th><th>Rol</th></tr></thead>
          <tbody>
            {model.nameservers.map((n) => (
              <tr key={n.hostName}>
                <td>{n.hostName}</td>
                <td>{n.ipAddress ?? '-'}</td>
                <td>{n.isPrimary ? 'Primar' : 'Secundar'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      <div className="section-head">
        <h2>Inregistrari DNS</h2>
        <a href={`/Records/Create?zoneId=${model.id}`}>Adauga inregistrare</a>
      </div>
      {model.records.length === 0 ? (
        <p className="muted">Zona nu are inca inregistrari.</p>
      ) : (
        <table className="table">
          <thead><tr><th>Tip</th><th>Host</th><th>Valoare</th><th className="num">TTL</th></tr></thead>
          <tbody>
            {model.records.map((r, i) => (
              <tr key={i}>
                <td><code>{r.recordType}</code></td>
                <td>{r.hostName}</td>
                <td className="value">{r.recordValue}</td>
                <td className="num">{r.ttl}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      <p><a href={`/Zones/Edit/${model.id}`}>Editare</a> | <a href="/Zones">Inapoi la lista</a></p>
    </Layout>
  );
}
