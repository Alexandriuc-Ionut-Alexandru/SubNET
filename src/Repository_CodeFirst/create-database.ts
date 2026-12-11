import { Client } from 'pg';
import { connectionSettings } from './DnsCodeFirstContext';

// EF creeaza automat baza de date la Update-Database; TypeORM nu,
// asa ca o cream aici daca nu exista (conectare la baza de sistem 'postgres').
export async function ensureDatabaseExists(): Promise<boolean> {
  const { host, port, username, password, database } = connectionSettings;
  const client = new Client({ host, port, user: username, password, database: 'postgres' });
  await client.connect();
  try {
    const exists = await client.query('SELECT 1 FROM pg_database WHERE datname = $1', [database]);
    if (exists.rowCount) return false;
    await client.query(`CREATE DATABASE "${database.replace(/"/g, '""')}"`);
    return true;
  } finally {
    await client.end();
  }
}

if (require.main === module) {
  ensureDatabaseExists()
    .then((created) => console.log(created ? 'Baza de date a fost creata.' : 'Baza de date exista deja.'))
    .catch((err) => { console.error(err); process.exit(1); });
}
