import { Layout } from '../Shared/Layout';
import { StatusText } from '../Shared/Dns';
import type { DnsZoneViewModel } from '../../models/DnsZoneViewModel';

// Lab9 - view-ul pentru actiunea Delete (GET): confirmarea stergerii LOGICE a unei zone.
// Formularul trimite POST /Zones/Delete/:id (echivalentul DeleteConfirmed din ASP.NET MVC).
export function Delete({ model }: { model: DnsZoneViewModel }) {
  return (
    <Layout title={`Stergere ${model.domainName}`} query={model.domainName}>
      <p className="crumbs">
        <a href="/Zones">Zone DNS</a> / <a href={`/Zones/Details/${model.id}`}>{model.domainName}</a> / Stergere
      </p>
      <h1>Stergi zona?</h1>

      <section className="panel confirm">
        <p className="eyebrow eyebrow-magenta">STERGERE LOGICA</p>
        <dl className="kv">
          <dt>DOMENIU</dt><dd>{model.domainName}</dd>
          <dt>PROPRIETAR</dt><dd>{model.ownerName} <span className="dim">({model.ownerEmail})</span></dd>
          <dt>STATUS</dt><dd><StatusText status={model.status} dnssec={model.dnssecEnabled} /></dd>
          <dt>INREGISTRARI</dt><dd>{model.records.length}</dd>
          <dt>NAMESERVERE</dt><dd>{model.nameservers.length}</dd>
        </dl>
        <p className="confirm-note">
          Zona dispare din liste, din API si din formulare, dar <strong>ramane in baza de date</strong> marcata
          ca stearsa, impreuna cu inregistrarile, nameserverele si istoricul ei. Domeniul poate fi adaugat
          din nou ca zona noua.
        </p>
        <form method="post" action={`/Zones/Delete/${model.id}`} className="form-actions">
          <button type="submit" className="btn btn-danger-solid">Sterge zona</button>
          <a href={`/Zones/Details/${model.id}`}>Renunta</a>
        </form>
      </section>
    </Layout>
  );
}
