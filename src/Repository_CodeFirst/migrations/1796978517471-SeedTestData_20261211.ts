import { MigrationInterface, QueryRunner } from "typeorm";

// Exercitiul 3: migrare de date - insereaza date de test in 2 tabele (plans, users).
// Ruleaza O SINGURA DATA (este inregistrata in __migrations_history),
// spre deosebire de Configuration.seed(), care ruleaza la fiecare update-database.
export class SeedTestData202612111796978517471 implements MigrationInterface {

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            INSERT INTO "plans" ("plan_code", "name", "max_zones", "max_monthly_changes", "price") VALUES
                ('starter', 'Starter DNS (migrare)', 2, 10, 9.99),
                ('pro', 'Pro DNS (migrare)', 20, 200, 29.99)
        `);
        await queryRunner.query(`
            INSERT INTO "users" ("email", "full_name") VALUES
                ('alex.dns@exemplu.ro', 'Alex Popescu (migrare)'),
                ('admin.dns@exemplu.ro', 'Admin DNS (migrare)')
        `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            DELETE FROM "users" WHERE "email" IN ('alex.dns@exemplu.ro', 'admin.dns@exemplu.ro')
        `);
        await queryRunner.query(`
            DELETE FROM "plans" WHERE "plan_code" IN ('starter', 'pro')
        `);
    }

}
