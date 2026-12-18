import { Layout, Alert } from '../Shared/Layout';
import { StatusText } from '../Shared/Dns';
import type { DnsZoneViewModel } from '../../models/DnsZoneViewModel';

interface IndexProps {
  model: DnsZoneViewModel[];
  message: string | null;
}

// View-ul pentru actiunea Index: lista tuturor zonelor
export function Index({ model, message }: IndexProps) {
  return (
    <Layout title="Zone DNS">
      <div className="page-head">
        <div>
          <h1>Zone DNS</h1>
          <p className="muted">{model.length} {model.length === 1 ? 'zona administrata' : 'zone administrate'}</p>
        </div>
        <a className="btn btn-primary" href="/Zones/Create">Zona noua</a>
      </div>

      <Alert message={message} />

      {model.length === 0 ? (
        <p className="muted">Nu exista inca nicio zona. <a href="/Zones/Create">Creeaza prima zona.</a></p>
      ) : (
        <table className="table">
          <thead>
            <tr>
              <th>Domeniu</th>
              <th>Proprietar</th>
              <th>Status</th>
              <th className="num">TTL implicit</th>
              <th>DNSSEC</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {model.map((z) => (
              <tr key={z.id}>
                <td className="mono"><a href={`/Zones/Details/${z.id}`}><strong>{z.domainName}</strong></a></td>
                <td>{z.ownerName}<br /><span className="muted small">{z.ownerEmail}</span></td>
                <td><StatusText status={z.status} /></td>
                <td className="num">{z.defaultTtl} s</td>
                <td>{z.dnssecEnabled ? <span className="tag tag-cyan">ON</span> : <span className="tag tag-off">OFF</span>}</td>
                <td className="actions">
                  <a href={`/Zones/Edit/${z.id}`}>Editare</a> | <a href={`/Zones/Details/${z.id}`}>Detalii</a> |{' '}
                  <a className="link-danger" href={`/Zones/Delete/${z.id}`}>Stergere</a>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </Layout>
  );
}
