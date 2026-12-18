import { Layout } from './Layout';

interface NotFoundProps {
  title?: string;
  detail?: string;
}

export function NotFound({ title = 'Pagina negasita', detail = 'Zona sau pagina ceruta nu exista.' }: NotFoundProps) {
  return (
    <Layout title={title}>
      <section className="panel panel-empty">
        <p className="eyebrow eyebrow-magenta">ERR 404 // NOT FOUND</p>
        <h1>Nu am gasit pagina</h1>
        <p className="muted">{detail}</p>
        <p><a href="/Zones">Inapoi la lista de zone</a></p>
      </section>
    </Layout>
  );
}
