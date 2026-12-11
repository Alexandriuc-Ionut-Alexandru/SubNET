import type { ReactNode } from 'react';

interface LayoutProps {
  title: string;
  section?: 'zones' | 'records';   // sectiunea evidentiata in meniu
  children: ReactNode;
}

const navClass = (on: boolean) => (on ? 'nav-link active' : 'nav-link');

// Echivalentul _Layout.cshtml: structura comuna a tuturor paginilor
export function Layout({ title, section = 'zones', children }: LayoutProps) {
  return (
    <html lang="ro">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>{`${title} - SubNET`}</title>
        <link rel="stylesheet" href="/site.css" />
      </head>
      <body>
        <header className="topbar">
          <nav className="container nav">
            <a className="brand" href="/">SubNET</a>
            <a className={navClass(section === 'zones')} href="/Zones">Zone DNS</a>
            <a className={navClass(section === 'records')} href="/Records">Inregistrari DNS</a>
          </nav>
        </header>
        <main className="container">{children}</main>
        <footer className="container footer">SubNET - platforma de gestionare a DNS-urilor</footer>
      </body>
    </html>
  );
}

export function Alert({ message }: { message: string | null }) {
  return message ? <p className="alert">{message}</p> : null;
}
