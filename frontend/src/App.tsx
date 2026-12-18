import { useState, type FormEvent } from 'react';
import { api, API_URL } from './api';
import { href, navigate, useRoute } from './router';
import { ZoneList } from './pages/ZoneList';
import { ZoneDetails } from './pages/ZoneDetails';
import { ZoneForm } from './pages/ZoneForm';

export interface Notice {
  text: string;
  hash: string;   // pagina pe care se afiseaza mesajul
}

// Lab8: aplicatia front-end. Structura (antet, continut, bara CLI) urmeaza Layout-ul aplicatiei MVC.
export function App() {
  const { route, hash } = useRoute();
  const [notice, setNotice] = useState<Notice | null>(null);

  // Dupa salvare: mesaj de confirmare pe pagina de destinatie
  const done = (text: string, to: string) => {
    setNotice({ text, hash: to });
    navigate(to);
  };
  const message = notice && notice.hash === hash ? notice.text : null;

  let page;
  switch (route.name) {
    case 'list': page = <ZoneList message={message} />; break;
    case 'details': page = <ZoneDetails key={route.id} id={route.id} message={message} onDeleted={done} />; break;
    case 'create': page = <ZoneForm key="create" onSaved={done} />; break;
    case 'edit': page = <ZoneForm key={`edit-${route.id}`} id={route.id} onSaved={done} />; break;
    default:
      page = (
        <section className="panel panel-empty">
          <p className="eyebrow eyebrow-magenta">ERR 404 // NOT FOUND</p>
          <h1>Pagina nu exista</h1>
          <p><a href={href.list}>Inapoi la lista de zone</a></p>
        </section>
      );
  }

  return (
    <>
      <div className="frame">
        <header className="topbar">
          <a className="brand" href={href.list}>SUBNET <span className="brand-sep">//</span> DNS MATRIX</a>
          <nav className="nav">
            <a className={route.name === 'list' || route.name === 'details' ? 'nav-link active' : 'nav-link'} href={href.list}>
              Zone DNS
            </a>
            <a className={route.name === 'create' ? 'nav-link active' : 'nav-link'} href={href.create}>Zona noua</a>
          </nav>
        </header>
        <main className="content">{page}</main>
        <CliBar />
      </div>
      <footer className="footer">
        SubNET front-end (React) // date prin API: <span className="api-url">{API_URL}</span>
      </footer>
    </>
  );
}

// Bara SUBNET_CLI: cauta zona dupa domeniu in lista intoarsa de GET /api/zones
function CliBar() {
  const [value, setValue] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    const domain = value.trim().toLowerCase().replace(/\.$/, '');
    if (!domain) return;
    setBusy(true);
    setError(null);
    try {
      const zone = (await api.getZones()).find((z) => z.domainName === domain);
      if (zone) navigate(href.details(zone.id));
      else setError(`Nicio zona pentru "${domain}".`);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <form className="cli" role="search" onSubmit={submit}>
        <label htmlFor="cli-z" className="cli-prompt">SUBNET_CLI&gt; query -z</label>
        <input id="cli-z" type="text" value={value} onChange={(e) => setValue(e.target.value)}
          placeholder="proiect-dns.ro" autoComplete="off" spellCheck={false} />
        <button type="submit" className="cli-run" disabled={busy}>{busy ? '...' : 'ENTER'}</button>
      </form>
      {error ? <p className="cli-error" role="alert">{error}</p> : null}
    </>
  );
}
