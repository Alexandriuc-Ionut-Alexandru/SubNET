import { Layout } from '../Shared/Layout';
import { TypeTag } from '../Shared/Dns';
import type { DnsRecordViewModel } from '../../models/DnsRecordViewModel';

// Lab9 - view-ul pentru actiunea Delete (GET): confirmarea stergerii FIZICE a unei inregistrari.
// Formularul trimite POST /Records/Delete/:id; `returnTo` intoarce utilizatorul de unde a venit.
export function Delete({ model, returnTo }: { model: DnsRecordViewModel; returnTo: string }) {
  return (
    <Layout title={`Stergere ${model.recordType} ${model.fqdn}`} section="records">
      <p className="crumbs">
        <a href="/Records">Inregistrari DNS</a> / <a href={`/Zones/Details/${model.zoneId}`}>{model.domainName}</a> / Stergere
      </p>
      <h1>Stergi inregistrarea?</h1>

      <section className="panel confirm">
        <p className="eyebrow eyebrow-magenta">STERGERE FIZICA</p>
        <dl className="kv">
          <dt>TIP</dt><dd><TypeTag recordType={model.recordType} /></dd>
          <dt>NUME COMPLET</dt><dd>{model.fqdn}</dd>
          <dt>VALOARE</dt><dd className="kv-value">{model.recordValue}</dd>
          <dt>TTL</dt><dd>{model.ttl}s</dd>
          {model.hasPriority ? <><dt>PRIORITATE</dt><dd>{model.priority}</dd></> : null}
          <dt>ZONA</dt><dd>{model.domainName} <span className="dim">({model.ownerName})</span></dd>
        </dl>
        <p className="confirm-note">
          Inregistrarea se sterge <strong>definitiv</strong> din tabelul dns_records. Nicio alta entitate nu
          depinde de ea, iar continutul ei se pastreaza in jurnalul de audit (dns_audit_logs).
        </p>
        <form method="post" action={`/Records/Delete/${model.id}`} className="form-actions">
          <input type="hidden" name="returnTo" value={returnTo} />
          <button type="submit" className="btn btn-danger-solid">Sterge definitiv</button>
          <a href={returnTo}>Renunta</a>
        </form>
      </section>
    </Layout>
  );
}
