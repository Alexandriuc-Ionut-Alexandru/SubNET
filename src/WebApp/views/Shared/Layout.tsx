import type { ReactNode } from 'react';

interface LayoutProps {
  title: string;
  section?: 'zones' | 'records';   // sectiunea evidentiata in meniu
  query?: string;                  // valoarea afisata in bara SUBNET_CLI
  children: ReactNode;
}

const navClass = (on: boolean) => (on ? 'nav-link active' : 'nav-link');

// Echivalentul _Layout.cshtml: structura comuna a tuturor paginilor (tema "DNS Matrix")
export function Layout({ title, section = 'zones', query = '', children }: LayoutProps) {
  return (
    <html lang="ro">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="color-scheme" content="dark" />
        <title>{`${title} - SubNET`}</title>
        <link rel="stylesheet" href="/site.css" />
      </head>
      <body>
        <div className="frame">
          <header className="topbar">
            <a className="brand" href="/">SUBNET <span className="brand-sep">//</span> DNS MATRIX</a>
            <nav className="nav">
              <a className={navClass(section === 'zones')} href="/Zones">Zone DNS</a>
              <a className={navClass(section === 'records')} href="/Records">Inregistrari DNS</a>
            </nav>
          </header>

          <main className="content">{children}</main>

          {/* Bara CLI: cauta o zona dupa domeniu (GET /Zones/Query?z=...) */}
          <form className="cli" method="get" action="/Zones/Query" role="search">
            <label htmlFor="cli-z" className="cli-prompt">SUBNET_CLI&gt; query -z</label>
            <input id="cli-z" name="z" type="text" defaultValue={query} placeholder="proiect-dns.ro"
              autoComplete="off" spellCheck={false} aria-label="Domeniul zonei cautate" />
            <button type="submit" className="cli-run">ENTER</button>
          </form>
        </div>
        <footer className="footer">SubNET - platforma de gestionare a DNS-urilor</footer>
      </body>
    </html>
  );
}

export function Alert({ message }: { message: string | null }) {
  return message ? <p className="alert" role="status">{message}</p> : null;
}
