import { Layout } from './Layout';

export function ErrorPage() {
  return (
    <Layout title="Eroare">
      <section className="panel panel-empty">
        <p className="eyebrow eyebrow-magenta">ERR 500 // SYSTEM FAULT</p>
        <h1>A aparut o eroare</h1>
        <p className="muted">Cererea nu a putut fi procesata. Incearca din nou.</p>
        <p><a href="/Zones">Inapoi la lista de zone</a></p>
      </section>
    </Layout>
  );
}
