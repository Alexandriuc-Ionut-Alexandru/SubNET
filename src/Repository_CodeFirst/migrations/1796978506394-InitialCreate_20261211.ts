import { MigrationInterface, QueryRunner } from "typeorm";

export class InitialCreate202612111796978506394 implements MigrationInterface {
    name = 'InitialCreate202612111796978506394'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            CREATE TABLE "plans" (
                "plan_code" character varying(50) NOT NULL,
                "name" character varying(100) NOT NULL,
                "max_zones" integer NOT NULL DEFAULT '2',
                "max_monthly_changes" integer NOT NULL DEFAULT '10',
                "price" numeric(10, 2) NOT NULL DEFAULT '0',
                CONSTRAINT "PK_95a73eac3071838b75e6840cd12" PRIMARY KEY ("plan_code")
            )
        `);
        await queryRunner.query(`
            CREATE TABLE "invoices" (
                "id" SERIAL NOT NULL,
                "subscription_id" integer NOT NULL,
                "amount" numeric(10, 2) NOT NULL,
                "status" character varying(30) NOT NULL DEFAULT 'unpaid',
                "issued_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "paid_at" TIMESTAMP WITH TIME ZONE,
                CONSTRAINT "PK_668cef7c22a427fd822cc1be3ce" PRIMARY KEY ("id")
            )
        `);
        await queryRunner.query(`
            CREATE TABLE "subscriptions" (
                "id" SERIAL NOT NULL,
                "user_id" integer NOT NULL,
                "plan_code" character varying(50) NOT NULL,
                "status" character varying(30) NOT NULL,
                "due_date" TIMESTAMP WITH TIME ZONE NOT NULL,
                "expires_at" TIMESTAMP WITH TIME ZONE NOT NULL,
                "monthly_changes_used" integer NOT NULL DEFAULT '0',
                CONSTRAINT "PK_a87248d73155605cf782be9ee5e" PRIMARY KEY ("id")
            )
        `);
        await queryRunner.query(`
            CREATE TABLE "dns_records" (
                "id" SERIAL NOT NULL,
                "zone_id" integer NOT NULL,
                "record_type" character varying(16) NOT NULL,
                "host_name" character varying(255) NOT NULL,
                "record_value" character varying(255) NOT NULL,
                "ttl" integer NOT NULL DEFAULT '3600',
                "priority" integer NOT NULL DEFAULT '10',
                CONSTRAINT "PK_b9d97eeaf996c468b2468839c05" PRIMARY KEY ("id")
            )
        `);
        await queryRunner.query(`
            CREATE TABLE "dns_health_checks" (
                "id" SERIAL NOT NULL,
                "zone_id" integer NOT NULL,
                "check_status" character varying(30) NOT NULL DEFAULT 'ok',
                "response_ms" integer NOT NULL DEFAULT '15',
                "checked_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                CONSTRAINT "PK_dd26cf1755c854a5bb0f43b38c5" PRIMARY KEY ("id")
            )
        `);
        await queryRunner.query(`
            CREATE TABLE "dns_zones" (
                "id" SERIAL NOT NULL,
                "user_id" integer NOT NULL,
                "domain_name" character varying(255) NOT NULL,
                "status" character varying(30) NOT NULL DEFAULT 'active',
                "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                CONSTRAINT "UQ_4865d93789d661e236508d34ee2" UNIQUE ("domain_name"),
                CONSTRAINT "PK_a98966f1f535829b8ce331e1499" PRIMARY KEY ("id")
            )
        `);
        await queryRunner.query(`
            CREATE TABLE "users" (
                "id" SERIAL NOT NULL,
                "email" character varying(255) NOT NULL,
                "full_name" character varying(255) NOT NULL,
                "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                CONSTRAINT "UQ_97672ac88f789774dd47f7c8be3" UNIQUE ("email"),
                CONSTRAINT "PK_a3ffb1c0c8416b9fc6f907b7433" PRIMARY KEY ("id")
            )
        `);
        await queryRunner.query(`
            CREATE TABLE "dns_audit_logs" (
                "id" SERIAL NOT NULL,
                "user_id" integer,
                "zone_id" integer,
                "action" character varying(60) NOT NULL,
                "details" text,
                "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                CONSTRAINT "PK_ef2150af2e68490f453813d339f" PRIMARY KEY ("id")
            )
        `);
        await queryRunner.query(`
            ALTER TABLE "invoices"
            ADD CONSTRAINT "FK_5152c0aa0f851d9b95972b442e0" FOREIGN KEY ("subscription_id") REFERENCES "subscriptions"("id") ON DELETE CASCADE ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "subscriptions"
            ADD CONSTRAINT "FK_d0a95ef8a28188364c546eb65c1" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "subscriptions"
            ADD CONSTRAINT "FK_e6fa9d123aa25c0f47f838b3bfd" FOREIGN KEY ("plan_code") REFERENCES "plans"("plan_code") ON DELETE NO ACTION ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "dns_records"
            ADD CONSTRAINT "FK_b636368932e6d9903d47a623899" FOREIGN KEY ("zone_id") REFERENCES "dns_zones"("id") ON DELETE CASCADE ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "dns_health_checks"
            ADD CONSTRAINT "FK_2a10b8029f5f55e28756929903a" FOREIGN KEY ("zone_id") REFERENCES "dns_zones"("id") ON DELETE CASCADE ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "dns_zones"
            ADD CONSTRAINT "FK_16f33cacaed5e9c2f44dee3fa50" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "dns_audit_logs"
            ADD CONSTRAINT "FK_4bc9adf5a6d84482e0ce65214ed" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE
            SET NULL ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "dns_audit_logs"
            ADD CONSTRAINT "FK_27d10d95f57a0025a7aeab71ba6" FOREIGN KEY ("zone_id") REFERENCES "dns_zones"("id") ON DELETE
            SET NULL ON UPDATE NO ACTION
        `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            ALTER TABLE "dns_audit_logs" DROP CONSTRAINT "FK_27d10d95f57a0025a7aeab71ba6"
        `);
        await queryRunner.query(`
            ALTER TABLE "dns_audit_logs" DROP CONSTRAINT "FK_4bc9adf5a6d84482e0ce65214ed"
        `);
        await queryRunner.query(`
            ALTER TABLE "dns_zones" DROP CONSTRAINT "FK_16f33cacaed5e9c2f44dee3fa50"
        `);
        await queryRunner.query(`
            ALTER TABLE "dns_health_checks" DROP CONSTRAINT "FK_2a10b8029f5f55e28756929903a"
        `);
        await queryRunner.query(`
            ALTER TABLE "dns_records" DROP CONSTRAINT "FK_b636368932e6d9903d47a623899"
        `);
        await queryRunner.query(`
            ALTER TABLE "subscriptions" DROP CONSTRAINT "FK_e6fa9d123aa25c0f47f838b3bfd"
        `);
        await queryRunner.query(`
            ALTER TABLE "subscriptions" DROP CONSTRAINT "FK_d0a95ef8a28188364c546eb65c1"
        `);
        await queryRunner.query(`
            ALTER TABLE "invoices" DROP CONSTRAINT "FK_5152c0aa0f851d9b95972b442e0"
        `);
        await queryRunner.query(`
            DROP TABLE "dns_audit_logs"
        `);
        await queryRunner.query(`
            DROP TABLE "users"
        `);
        await queryRunner.query(`
            DROP TABLE "dns_zones"
        `);
        await queryRunner.query(`
            DROP TABLE "dns_health_checks"
        `);
        await queryRunner.query(`
            DROP TABLE "dns_records"
        `);
        await queryRunner.query(`
            DROP TABLE "subscriptions"
        `);
        await queryRunner.query(`
            DROP TABLE "invoices"
        `);
        await queryRunner.query(`
            DROP TABLE "plans"
        `);
    }

}
