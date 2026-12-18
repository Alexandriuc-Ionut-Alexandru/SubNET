import { Layout, Alert } from '../Shared/Layout';
import { TypeTag } from '../Shared/Dns';
import type { DnsRecordViewModel } from '../../models/DnsRecordViewModel';

interface IndexProps {
  model: DnsRecordViewModel[];
  message: string | null;
}

const VALUE_PREVIEW = 60;

// Lab6 - view-ul pentru actiunea Index: toate inregistrarile DNS.
// Coloanele Zona si Proprietar vin din alte tabele (dns_zones, users), prin cheia straina zone_id.
export function Index({ model, message }: IndexProps) {
  return (
    <Layout title="Inregistrari DNS" section="records">
      <div className="page-head">
        <div>
          <h1>Inregistrari DNS</h1>
          <p className="muted">{model.length} {model.length === 1 ? 'inregistrare' : 'inregistrari'} in toate zonele</p>
        </div>
        <a className="btn btn-primary" href="/Records/Create">Inregistrare noua</a>
      </div>

      <Alert message={message} />

      {model.length === 0 ? (
        <p className="muted">Nu exista inca nicio inregistrare. <a href="/Records/Create">Adauga prima inregistrare.</a></p>
      ) : (
        <table className="table">
          <thead>
            <tr>
              <th>Zona</th>
              <th>Proprietar</th>
              <th>Tip</th>
              <th>Nume complet</th>
              <th>Valoare</th>
              <th className="num">TTL</th>
              <th className="num">Prioritate</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {model.map((r) => (
              <tr key={r.id}>
                <td className="mono"><a href={`/Zones/Details/${r.zoneId}`}>{r.domainName}</a></td>
                <td>{r.ownerName}</td>
                <td><TypeTag recordType={r.recordType} /></td>
                <td className="mono">{r.fqdn}</td>
                <td className="value" title={r.recordValue.length > VALUE_PREVIEW ? r.recordValue : undefined}>
                  {r.recordValue.length > VALUE_PREVIEW ? `${r.recordValue.slice(0, VALUE_PREVIEW)}...` : r.recordValue}
                </td>
                <td className="num">{r.ttl}</td>
                <td className="num">{r.hasPriority ? r.priority : '-'}</td>
                <td className="actions"><a className="link-danger" href={`/Records/Delete/${r.id}`}>Stergere</a></td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </Layout>
  );
}
