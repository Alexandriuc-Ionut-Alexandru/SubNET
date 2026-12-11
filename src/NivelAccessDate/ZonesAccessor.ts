import type { DataSource, Repository } from 'typeorm';
import { DnsZone, User } from '../LibrarieModele';

// Lab5: accesorul pentru entitatea DnsZone, folosit de ZonesController.
// Lucreaza prin ORM (TypeORM) cu entitatile din LibrarieModele, pe baza Code First din Lab4.
// (Accesorii DnsZonesAccessor / DnsRecordsAccessor cu SQL direct raman pentru Lab3.)
export class ZonesAccessor {
  private readonly zones: Repository<DnsZone>;
  private readonly users: Repository<User>;

  constructor(ctx: DataSource) {
    this.zones = ctx.getRepository(DnsZone);
    this.users = ctx.getRepository(User);
  }

  // Lista tuturor zonelor, cu proprietarul (pentru Index)
  getAllZones(): Promise<DnsZone[]> {
    return this.zones.find({ relations: { user: true }, order: { id: 'ASC' } });
  }

  // O zona dupa id, cu proprietar, nameservere si inregistrari (pentru Details / Edit)
  getZoneById(id: number): Promise<DnsZone | null> {
    return this.zones.findOne({
      where: { id },
      relations: { user: true, nameservers: true, records: true },
      order: { nameservers: { isPrimary: 'DESC', id: 'ASC' } },
    });
  }

  // Doar zona (fara relatii), pentru verificari de existenta
  getZoneByIdShallow(id: number): Promise<DnsZone | null> {
    return this.zones.findOneBy({ id });
  }

  getZoneByDomain(domainName: string): Promise<DnsZone | null> {
    return this.zones.findOneBy({ domainName });
  }

  // AddEntity: insereaza o zona noua si o intoarce cu id-ul generat
  async addZone(data: Pick<DnsZone, 'userId' | 'domainName' | 'status' | 'defaultTtl' | 'dnssecEnabled'>): Promise<DnsZone> {
    return this.zones.save(this.zones.create(data));
  }

  // UpdateEntity: actualizeaza campurile editabile; intoarce false daca zona nu exista
  async updateZone(
    id: number,
    data: Pick<DnsZone, 'userId' | 'domainName' | 'status' | 'defaultTtl' | 'dnssecEnabled'>,
  ): Promise<boolean> {
    const result = await this.zones.update({ id }, data);
    return (result.affected ?? 0) > 0;
  }

  // Pentru lista de selectie "Proprietar"
  getAllUsers(): Promise<User[]> {
    return this.users.find({ order: { fullName: 'ASC' } });
  }

  userExists(id: number): Promise<boolean> {
    return this.users.existsBy({ id });
  }
}
