import { Layout } from '../Shared/Layout';
import { ZoneForm, type ZoneFormProps } from './ZoneForm';

interface EditProps extends ZoneFormProps {
  originalDomain: string;
}

// View-ul pentru actiunea Edit (GET: formular completat; POST invalid: formular cu erori)
export function Edit({ originalDomain, ...props }: EditProps) {
  const { model } = props;
  return (
    <Layout title={`Editare ${originalDomain}`}>
      <p className="crumbs">
        <a href="/Zones">Zone DNS</a> / <a href={`/Zones/Details/${model.id}`}>{originalDomain}</a> / Editare
      </p>
      <h1>Editare zona</h1>
      <ZoneForm {...props} submitText="Salveaza" cancelUrl={`/Zones/Details/${model.id}`} />
      <p><a href="/Zones">Inapoi la lista</a></p>
    </Layout>
  );
}
