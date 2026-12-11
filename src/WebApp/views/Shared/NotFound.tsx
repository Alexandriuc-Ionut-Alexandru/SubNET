import { Layout } from './Layout';

export function NotFound({ title = 'Pagina negasita' }: { title?: string }) {
  return (
    <Layout title={title}>
      <h1>Nu am gasit pagina</h1>
      <p className="muted">Zona sau pagina ceruta nu exista.</p>
      <p><a href="/Zones">Inapoi la lista de zone</a></p>
    </Layout>
  );
}
