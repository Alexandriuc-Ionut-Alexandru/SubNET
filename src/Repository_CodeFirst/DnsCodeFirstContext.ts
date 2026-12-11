import 'reflect-metadata';
import path from 'node:path';
import dotenv from 'dotenv';
import { DataSource, type DataSourceOptions } from 'typeorm';
import {
  User, Plan, Subscription, Invoice, DnsZone, DnsRecord, DnsAuditLog, DnsHealthCheck, DnsNameserver,
} from '../LibrarieModele';

// Echivalentul sectiunii <connectionStrings> din app.config: setarile vin din .env
dotenv.config({ quiet: true });

export const connectionSettings = {
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT || 5432),
  username: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || '',
  database: process.env.CODEFIRST_DB_NAME || 'dns_sub_db_codefirst',
};

// Glob cu '/' (si pe Windows) pentru fisierele de migrare
const migrationsGlob = path.join(__dirname, 'migrations', '*.{ts,js}').split(path.sep).join('/');

export function buildOptions(overrides: Partial<DataSourceOptions> = {}): DataSourceOptions {
  return {
    type: 'postgres',
    ...connectionSettings,
    entities: [User, Plan, Subscription, Invoice, DnsZone, DnsRecord, DnsAuditLog, DnsHealthCheck, DnsNameserver],
    migrations: [migrationsGlob],
    migrationsTableName: '__migrations_history', // echivalent __MigrationHistory din EF
    synchronize: false, // schema se modifica DOAR prin migrari
    logging: false,
    ...overrides,
  } as DataSourceOptions;
}

// Clasa "DbContext" a aplicatiei. Instanta exportata este folosita si de CLI-ul TypeORM (-d).
export class DnsCodeFirstContext extends DataSource {
  constructor(overrides: Partial<DataSourceOptions> = {}) {
    super(buildOptions(overrides));
  }
}

const dataSource = new DnsCodeFirstContext();
export default dataSource;
