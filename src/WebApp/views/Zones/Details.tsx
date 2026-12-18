import { Layout, Alert } from '../Shared/Layout';
import { TypeTag, StatusText, toneOf } from '../Shared/Dns';
import type { DnsZoneViewModel } from '../../models/DnsZoneViewModel';

interface DetailsProps {
  model: DnsZoneViewModel;
  message: string | null;
}

const VALUE_PREVIEW = 46;
const MAP_MAX_NODES = 14;

// View-ul pentru actiunea Details: "panoul de control" al unei zone (tema DNS Matrix)
export function Details({ model, message }: DetailsProps) {
  const primary = model.nameservers.find((n) => n.isPrimary);

  return (
    <Layout title={`Zona ${model.domainName}`} query={model.domainName}>
      <p className="crumbs"><a href="/Zones">Zone DNS</a> / {model.domainName}</p>
      <div className="page-head">
        <div>
          <h1>{model.domainName}</h1>
          <p className="muted">
            Proprietar: {model.ownerName} <span className="dim">({model.ownerEmail})</span>
            {model.createdAt ? <> · creata la {model.createdAt.toLocaleDateString('ro-RO')}</> : null}
          </p>
        </div>
        <div className="head-actions">
          <a className="btn" href={`/Zones/Edit/${model.id}`}>Editare</a>
          <a className="btn btn-danger" href={`/Zones/Delete/${model.id}`}>Stergere</a>
        </div>
      </div>

      <Alert message={message} />

      {/* Chip-urile de stare (ZONE / TTL / NAMESERVERE) */}
      <div className="chips">
        <div className="chip chip-cyan">
          <span className="chip-label">ZONA: {model.domainName}</span>
          <span className="chip-value"><StatusText status={model.status} dnssec={model.dnssecEnabled} /></span>
        </div>
        <div className="chip chip-magenta">
          <span className="chip-label">TTL IMPLICIT</span>
          <span className="chip-value">{model.defaultTtl}s</span>
        </div>
        <div className="chip chip-yellow">
          <span className="chip-label">NAMESERVERE</span>
          <span className="chip-value">
            {model.nameservers.length} {primary ? <span className="dim">// primar {primary.hostName}</span> : null}
          </span>
        </div>
      </div>

      <ZoneMap model={model} />

      {/* Record management */}
      <div className="section-head">
        <h2>Record management <span className="dim">// {model.records.length}</span></h2>
        <a href={`/Records/Create?zoneId=${model.id}`}>+ Adauga inregistrare</a>
      </div>
      {model.records.length === 0 ? (
        <p className="panel panel-empty muted">Zona nu are inca inregistrari.</p>
      ) : (
        <div className="cards">
          {model.records.map((r) => (
            <article key={r.id} className={`card card-${toneOf(r.recordType)}`}>
              <header className="card-head">
                <span className="card-type">{r.recordType}</span>
                <TypeTag recordType={r.recordType} hostName={r.hostName} />
              </header>
              <dl className="kv">
                <dt>HOST</dt><dd>{r.hostName}</dd>
                <dt>VALOARE</dt>
                <dd className="kv-value" title={r.recordValue.length > VALUE_PREVIEW ? r.recordValue : undefined}>
                  {r.recordValue.length > VALUE_PREVIEW ? `${r.recordValue.slice(0, VALUE_PREVIEW)}...` : r.recordValue}
                </dd>
                <dt>TTL</dt>
                <dd>{r.ttl}s <span className="dim">// {String(r.ttl) === model.defaultTtl ? 'ZONA' : 'PROPRIU'}</span></dd>
                <dt>PRIORITATE</dt><dd>{r.recordType === 'MX' ? r.priority : '-'}</dd>
                <dt>STATUS</dt><dd><StatusText status={model.status} dnssec={model.dnssecEnabled} /></dd>
              </dl>
              <p className="card-foot">
                <a className="link-danger" href={`/Records/Delete/${r.id}?returnTo=/Zones/Details/${model.id}`}>Sterge</a>
              </p>
            </article>
          ))}
        </div>
      )}

      {/* Comutatoare */}
      <div className="controls">
        <form method="post" action={`/Zones/Dnssec/${model.id}`} className="control">
          <span className="control-label">
            <span className="control-icon" aria-hidden="true">&#x26BF;</span>
            DNSSEC (semnarea zonei)
          </span>
          <button type="submit" className="switch" role="switch" aria-checked={model.dnssecEnabled}
            aria-label={model.dnssecEnabled ? 'Dezactiveaza DNSSEC' : 'Activeaza DNSSEC'}>
            <span className="switch-knob" />
          </button>
        </form>
        <div className="control">
          <span className="control-label">
            <span className="control-icon" aria-hidden="true">&#x21C4;</span>
            Status zona
          </span>
          <span><StatusText status={model.status} /> <a className="small" href={`/Zones/Edit/${model.id}`}>modifica</a></span>
        </div>
      </div>

      {/* Nameservere */}
      <h2>Nameservere</h2>
      {model.nameservers.length === 0 ? (
        <p className="panel panel-empty muted">Niciun nameserver configurat.</p>
      ) : (
        <table className="table">
          <thead><tr><th>Host</th><th>Adresa IP</th><th>Rol</th></tr></thead>
          <tbody>
            {model.nameservers.map((n) => (
              <tr key={n.hostName}>
                <td className="mono">{n.hostName}</td>
                <td className="mono">{n.ipAddress ?? '-'}</td>
                <td>{n.isPrimary ? <span className="tag tag-cyan">PRIMAR</span> : <span className="tag tag-magenta">SECUNDAR</span>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      <p className="back"><a href={`/Zones/Edit/${model.id}`}>Editare</a> | <a href="/Zones">Inapoi la lista</a></p>
    </Layout>
  );
}

// Harta zonei: domeniul in centru, legat de inregistrari si de nameservere.
// Inlocuieste harta lumii din model cu date reale din baza (fara latente sau noduri inventate).
function ZoneMap({ model }: { model: DnsZoneViewModel }) {
  const W = 800, H = 320, cx = W / 2, cy = H / 2;
  const nodes = [
    ...model.records.map((r) => ({
      key: `r${r.id}`, label: `${r.recordType} ${r.hostName}`, tone: toneOf(r.recordType), ns: false,
    })),
    ...model.nameservers.map((n) => ({ key: `n${n.hostName}`, label: n.hostName, tone: 'magenta' as const, ns: true })),
  ];
  const shown = nodes.slice(0, MAP_MAX_NODES);
  const hidden = nodes.length - shown.length;

  const placed = shown.map((n, i) => {
    const angle = -Math.PI / 2 + (i * 2 * Math.PI) / Math.max(shown.length, 1);
    const x = cx + Math.cos(angle) * 300;
    const y = cy + Math.sin(angle) * 118;
    const anchor: 'start' | 'middle' | 'end' = Math.abs(x - cx) < 20 ? 'middle' : x > cx ? 'start' : 'end';
    return { ...n, x, y, anchor };
  });

  return (
    <figure className="panel map">
      <svg viewBox={`0 0 ${W} ${H}`} role="img"
        aria-label={`Harta zonei ${model.domainName}: ${model.records.length} inregistrari, ${model.nameservers.length} nameservere`}>
        <defs>
          <pattern id="grid" width="32" height="32" patternUnits="userSpaceOnUse">
            <path d="M32 0H0V32" fill="none" className="map-grid" />
          </pattern>
          <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="3" result="b" />
            <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
        </defs>
        <rect width={W} height={H} fill="url(#grid)" />

        {/* plasa dintre nodurile vecine */}
        {placed.map((p, i) => {
          const q = placed[(i + 1) % placed.length]!;
          return placed.length > 2 ? <line key={`m${p.key}`} x1={p.x} y1={p.y} x2={q.x} y2={q.y} className="map-mesh" /> : null;
        })}
        {/* legaturile domeniu -> nod */}
        {placed.map((p) => (
          <line key={`l${p.key}`} x1={cx} y1={cy} x2={p.x} y2={p.y} className={`map-link map-${p.tone}`} />
        ))}

        {placed.map((p, i) => (
          <g key={p.key}>
            {p.ns
              ? <rect x={p.x - 5} y={p.y - 5} width="10" height="10" className={`map-node map-${p.tone}`} filter="url(#glow)" />
              : <circle cx={p.x} cy={p.y} r="5" className={`map-node map-${p.tone}`} filter="url(#glow)"
                  style={{ animationDelay: `${(i % 5) * 0.4}s` }} />}
            <text x={p.x + (p.anchor === 'start' ? 10 : p.anchor === 'end' ? -10 : 0)}
              y={p.y + (p.anchor === 'middle' ? (p.y < cy ? -12 : 20) : 4)}
              textAnchor={p.anchor} className="map-label">{p.label}</text>
          </g>
        ))}

        <circle cx={cx} cy={cy} r="11" className="map-core" filter="url(#glow)" />
        <text x={cx} y={cy + 30} textAnchor="middle" className="map-title">{model.domainName}</text>
        {hidden > 0 ? <text x={W - 12} y={H - 12} textAnchor="end" className="map-label">+{hidden} noduri</text> : null}
      </svg>
      <figcaption className="map-legend">
        <span><i className="dot dot-cyan" /> A / AAAA</span>
        <span><i className="dot dot-yellow" /> CNAME / TXT</span>
        <span><i className="dot dot-magenta" /> MX / NS</span>
        <span><i className="dot dot-square" /> nameserver</span>
      </figcaption>
    </figure>
  );
}
