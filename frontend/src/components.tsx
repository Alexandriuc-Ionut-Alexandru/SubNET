import { ApiError } from './api';

// Ce endpoint al API-ului foloseste pagina (afisat discret, pentru demonstratia din laborator)
export function Endpoint({ method, path }: { method: string; path: string }) {
  return <span className="endpoint"><b>{method}</b> {path}</span>;
}

export function Loading({ text = 'Se incarca datele din API...' }: { text?: string }) {
  return <p className="panel panel-empty loading" role="status">{text}</p>;
}

// Eroare la incarcare: 404 are mesaj propriu; altfel buton de reincercare
export function LoadError({ error, onRetry }: { error: Error; onRetry?: () => void }) {
  const notFound = error instanceof ApiError && error.status === 404;
  return (
    <section className="panel panel-empty" role="alert">
      <p className="eyebrow eyebrow-magenta">{notFound ? 'ERR 404 // NOT FOUND' : 'ERR // API'}</p>
      <p className="muted">{error.message}</p>
      <p className="row-actions">
        {!notFound && onRetry ? <button type="button" className="btn" onClick={onRetry}>Reincearca</button> : null}
        <a href="#/zones">Inapoi la lista de zone</a>
      </p>
    </section>
  );
}
