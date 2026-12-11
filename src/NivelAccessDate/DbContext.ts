import { Pool } from 'pg';
import dotenv from 'dotenv';

dotenv.config({ quiet: true });

// Contextul nivelului de acces la date (din Lab3).
// Implicit foloseste baza DB_NAME (dns_sub_db - Database First);
// in Lab4 primeste numele bazei generate Code First (CODEFIRST_DB_NAME).
export class DnsDbContext {
  public readonly pool: Pool;

  constructor(database: string = process.env.DB_NAME || 'dns_sub_db') {
    this.pool = new Pool({
      host: process.env.DB_HOST || 'localhost',
      port: Number(process.env.DB_PORT || 5432),
      user: process.env.DB_USER || 'postgres',
      password: process.env.DB_PASSWORD || '',
      database,
    });
  }

  async close(): Promise<void> {
    await this.pool.end();
  }
}
