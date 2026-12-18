import { useEffect, useState } from 'react';

// Rutare simpla pe baza fragmentului (#) din adresa: serverul nu trebuie sa stie de rutele front-end-ului.
//   #/zones           -> lista
//   #/zones/new       -> creare
//   #/zones/5         -> detalii
//   #/zones/5/edit    -> editare
export type Route =
  | { name: 'list' }
  | { name: 'create' }
  | { name: 'details'; id: number }
  | { name: 'edit'; id: number }
  | { name: 'notfound' };

export const href = {
  list: '#/zones',
  create: '#/zones/new',
  details: (id: number) => `#/zones/${id}`,
  edit: (id: number) => `#/zones/${id}/edit`,
};

export function parseHash(hash: string): Route {
  const path = hash.replace(/^#/, '').replace(/\/+$/, '') || '/zones';
  if (path === '/zones') return { name: 'list' };
  if (path === '/zones/new') return { name: 'create' };
  const m = /^\/zones\/(\d+)(\/edit)?$/.exec(path);
  if (m) {
    const id = Number(m[1]);
    return m[2] ? { name: 'edit', id } : { name: 'details', id };
  }
  return { name: 'notfound' };
}

export function navigate(to: string): void {
  window.location.hash = to;
}

export function useRoute(): { route: Route; hash: string } {
  const [hash, setHash] = useState(window.location.hash);
  useEffect(() => {
    const onChange = () => {
      setHash(window.location.hash);
      window.scrollTo(0, 0);
    };
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);
  return { route: parseHash(hash), hash: hash || href.list };
}
