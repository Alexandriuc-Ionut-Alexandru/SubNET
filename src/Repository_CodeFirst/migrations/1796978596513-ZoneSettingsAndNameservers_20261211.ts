import { MigrationInterface, QueryRunner } from "typeorm";

// Lab4 - Ex. 5: 2 proprietati noi (dns_zones), tip modificat (dns_records.record_value), model nou (dns_nameservers)
export class ZoneSettingsAndNameservers202612111796978596513 implements MigrationInterface {
    name = 'ZoneSettingsAndNameservers202612111796978596513'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            CREATE TABLE "dns_nameservers" (
                "id" SERIAL NOT NULL,
                "zone_id" integer NOT NULL,
                "host_name" character varying(255) NOT NULL,
                "ip_address" character varying(45),
                "is_primary" boolean NOT NULL DEFAULT false,
                CONSTRAINT "PK_1c4139bee4860be8f1440ff4820" PRIMARY KEY ("id")
            )
        `);
        await queryRunner.query(`
            ALTER TABLE "dns_zones"
            ADD "dnssec_enabled" boolean NOT NULL DEFAULT false
        `);
        await queryRunner.query(`
            ALTER TABLE "dns_zones"
            ADD "default_ttl" integer NOT NULL DEFAULT '3600'
        `);
        // MODIFICAT MANUAL: TypeORM a generat DROP COLUMN + ADD COLUMN "record_value" text NOT NULL,
        // ceea ce ar sterge valorile existente (si ar esua pe un tabel cu date, NOT NULL fara default).
        // ALTER COLUMN ... TYPE pastreaza datele: varchar(255) -> text este o conversie sigura.
        await queryRunner.query(`
            ALTER TABLE "dns_records" ALTER COLUMN "record_value" TYPE text
        `);
        await queryRunner.query(`
            ALTER TABLE "dns_nameservers"
            ADD CONSTRAINT "FK_cc1e5a02ab5ec08cd0d76afcec0" FOREIGN KEY ("zone_id") REFERENCES "dns_zones"("id") ON DELETE CASCADE ON UPDATE NO ACTION
        `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            ALTER TABLE "dns_nameservers" DROP CONSTRAINT "FK_cc1e5a02ab5ec08cd0d76afcec0"
        `);
        // MODIFICAT MANUAL (vezi up): revenire la varchar(255) fara pierderea datelor.
        // Esueaza intentionat daca exista valori mai lungi de 255 de caractere, in loc sa le trunchieze.
        await queryRunner.query(`
            ALTER TABLE "dns_records" ALTER COLUMN "record_value" TYPE character varying(255)
        `);
        await queryRunner.query(`
            ALTER TABLE "dns_zones" DROP COLUMN "default_ttl"
        `);
        await queryRunner.query(`
            ALTER TABLE "dns_zones" DROP COLUMN "dnssec_enabled"
        `);
        await queryRunner.query(`
            DROP TABLE "dns_nameservers"
        `);
    }

}
