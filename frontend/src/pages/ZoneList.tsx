import { api } from '../api';
import { href } from '../router';
import { useApi } from '../useApi';
import { Endpoint, Loading, LoadError } from '../components';
import { StatusText } from '../../../src/WebApp/views/Shared/Dns';

// Lista zonelor: GET /api/zones
export function ZoneList({ message }: { message: string | null }) {
  const { data: zones, error, loading, reload } = useApi((signal) => api.getZones(signal), []);

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Zone DNS</h1>
          <p className="muted">
            {zones ? `${zones.length} ${zones.length === 1 ? 'zona administrata' : 'zone administrate'}` : ' '}
          </p>
        </div>
        <div className="head-actions">
          <Endpoint method="GET" path="/api/zones" />
          <a className="btn btn-primary" href={href.create}>Zona noua</a>
        </div>
      </div>

      {message ? <p className="alert" role="status">{message}</p> : null}

      {loading && !zones ? <Loading /> : error ? <LoadError error={error} onRetry={reload} /> : zones && zones.length === 0 ? (
        <p className="panel panel-empty muted">Nu exista inca nicio zona. <a href={href.create}>Creeaza prima zona.</a></p>
      ) : zones ? (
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
            {zones.map((z) => (
              <tr key={z.id}>
                <td className="mono"><a href={href.details(z.id)}><strong>{z.domainName}</strong></a></td>
                <td>{z.ownerName}<br /><span className="muted small">{z.ownerEmail}</span></td>
                <td><StatusText status={z.status} /></td>
                <td className="num">{z.defaultTtl} s</td>
                <td>{z.dnssecEnabled ? <span className="tag tag-cyan">ON</span> : <span className="tag tag-off">OFF</span>}</td>
                <td className="actions">
                  <a href={href.edit(z.id)}>Editare</a> | <a href={href.details(z.id)}>Detalii</a>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : null}
    </>
  );
}
