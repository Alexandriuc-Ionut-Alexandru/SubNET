import { MigrationInterface, QueryRunner } from "typeorm";

// Lab9 - Ex. 2: stergere logica (soft delete) pentru dns_zones
//   - is_deleted / deleted_at: zona stearsa ramane in baza (cu inregistrarile, nameserverele si logurile ei)
//   - UNIQUE(domain_name) devine index unic PARTIAL (doar intre zonele nesterse),
//     ca un domeniu sters logic sa poata fi creat din nou
export class ZoneSoftDelete202612181797585349182 implements MigrationInterface {
    name = 'ZoneSoftDelete202612181797585349182'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            ALTER TABLE "dns_zones"
            ADD "is_deleted" boolean NOT NULL DEFAULT false
        `);
        await queryRunner.query(`
            ALTER TABLE "dns_zones"
            ADD "deleted_at" TIMESTAMP WITH TIME ZONE
        `);
        await queryRunner.query(`
            ALTER TABLE "dns_zones" DROP CONSTRAINT "UQ_4865d93789d661e236508d34ee2"
        `);
        await queryRunner.query(`
            CREATE UNIQUE INDEX "UQ_dns_zones_domain_name_active" ON "dns_zones" ("domain_name")
            WHERE "is_deleted" = false
        `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        // Esueaza intentionat daca acelasi domeniu exista si ca zona stearsa si ca zona activa:
        // constrangerea UNIQUE pe toata coloana nu mai poate fi refacuta fara a pierde date.
        await queryRunner.query(`
            DROP INDEX "public"."UQ_dns_zones_domain_name_active"
        `);
        await queryRunner.query(`
            ALTER TABLE "dns_zones"
            ADD CONSTRAINT "UQ_4865d93789d661e236508d34ee2" UNIQUE ("domain_name")
        `);
        await queryRunner.query(`
            ALTER TABLE "dns_zones" DROP COLUMN "deleted_at"
        `);
        await queryRunner.query(`
            ALTER TABLE "dns_zones" DROP COLUMN "is_deleted"
        `);
    }

}
