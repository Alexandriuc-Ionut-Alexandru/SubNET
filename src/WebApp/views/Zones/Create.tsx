import { Layout } from '../Shared/Layout';
import { ZoneForm, type ZoneFormProps } from './ZoneForm';

// View-ul pentru actiunea Create (GET: formular gol; POST invalid: formular cu erori)
export function Create(props: ZoneFormProps) {
  return (
    <Layout title="Zona noua">
      <p className="crumbs"><a href="/Zones">Zone DNS</a> / Zona noua</p>
      <h1>Zona noua</h1>
      <ZoneForm {...props} submitText="Creeaza zona" cancelUrl="/Zones" />
      <p><a href="/Zones">Inapoi la lista</a></p>
    </Layout>
  );
}
