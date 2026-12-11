import { Layout } from './Layout';

export function ErrorPage() {
  return (
    <Layout title="Eroare">
      <h1>A aparut o eroare</h1>
      <p className="muted">Cererea nu a putut fi procesata. Incearca din nou.</p>
      <p><a href="/Zones">Inapoi la lista de zone</a></p>
    </Layout>
  );
}
