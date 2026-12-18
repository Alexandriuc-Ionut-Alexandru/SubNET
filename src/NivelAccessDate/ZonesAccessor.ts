import type { DataSource, Repository } from 'typeorm';
import { DnsAuditLog, DnsZone, User } from '../LibrarieModele';

// Lab5: accesorul pentru entitatea DnsZone, folosit de ZonesController (MVC) si de API.
// Lucreaza prin ORM (TypeORM) cu entitatile din LibrarieModele, pe baza Code First din Lab4.
// (Accesorii DnsZonesAccessor / DnsRecordsAccessor cu SQL direct raman pentru Lab3.)
//
// Lab9: zonele se sterg LOGIC (isDeleted = true). Toate citirile de mai jos
// filtreaza cu `isDeleted: false`, deci o zona stearsa nu mai apare nicaieri in aplicatie.
const ACTIVE = { isDeleted: false } as const;

export class ZonesAccessor {
  private readonly zones: Repository<DnsZone>;
  private readonly users: Repository<User>;

  constructor(private readonly ctx: DataSource) {
    this.zones = ctx.getRepository(DnsZone);
    this.users = ctx.getRepository(User);
  }

  // GetAll: lista zonelor nesterse, cu proprietarul (pentru Index)
  getAllZones(): Promise<DnsZone[]> {
    return this.zones.find({ where: ACTIVE, relations: { user: true }, order: { id: 'ASC' } });
  }

  // Get: o zona nestearsa dupa id, cu proprietar, nameservere si inregistrari (pentru Details / Edit)
  getZoneById(id: number): Promise<DnsZone | null> {
    return this.zones.findOne({
      where: { id, ...ACTIVE },
      relations: { user: true, nameservers: true, records: true },
      order: { nameservers: { isPrimary: 'DESC', id: 'ASC' } },
    });
  }

  // Doar zona (fara relatii), pentru verificari de existenta
  getZoneByIdShallow(id: number): Promise<DnsZone | null> {
    return this.zones.findOneBy({ id, ...ACTIVE });
  }

  getZoneByDomain(domainName: string): Promise<DnsZone | null> {
    return this.zones.findOneBy({ domainName, ...ACTIVE });
  }

  // AddEntity: insereaza o zona noua si o intoarce cu id-ul generat
  async addZone(data: Pick<DnsZone, 'userId' | 'domainName' | 'status' | 'defaultTtl' | 'dnssecEnabled'>): Promise<DnsZone> {
    return this.zones.save(this.zones.create(data));
  }

  // UpdateEntity: actualizeaza campurile editabile; intoarce false daca zona nu exista (sau e stearsa)
  async updateZone(
    id: number,
    data: Pick<DnsZone, 'userId' | 'domainName' | 'status' | 'defaultTtl' | 'dnssecEnabled'>,
  ): Promise<boolean> {
    const result = await this.zones.update({ id, ...ACTIVE }, data);
    return (result.affected ?? 0) > 0;
  }

  // Lab9 - DeleteEntity (stergere LOGICA): UPDATE, nu DELETE.
  // Inregistrarile, nameserverele si logurile zonei raman in baza (istoricul nu se pierde).
  // Intoarce false daca zona nu exista sau era deja stearsa.
  async softDeleteZone(id: number): Promise<boolean> {
    return this.ctx.transaction(async (em) => {
      const result = await em.update(DnsZone, { id, ...ACTIVE }, { isDeleted: true, deletedAt: new Date() });
      if (!result.affected) return false;

      const zone = await em.findOneByOrFail(DnsZone, { id });
      await em.insert(DnsAuditLog, {
        userId: zone.userId,
        zoneId: zone.id,
        action: 'ZONE_SOFT_DELETED',
        details: `Zona ${zone.domainName} (id ${zone.id}) a fost stearsa logic.`,
      });
      return true;
    });
  }

  // Pentru lista de selectie "Proprietar"
  getAllUsers(): Promise<User[]> {
    return this.users.find({ order: { fullName: 'ASC' } });
  }

  userExists(id: number): Promise<boolean> {
    return this.users.existsBy({ id });
  }
}
