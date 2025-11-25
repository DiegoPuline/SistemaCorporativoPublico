import { MigrationInterface, QueryRunner } from "typeorm";

export class UsersEmailToCitext1760469084743 implements MigrationInterface {

    name = 'UsersEmailToCitext1760469084743';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // 1) Habilita a extensão (idempotente)
    await queryRunner.query(`CREATE EXTENSION IF NOT EXISTS citext;`);

    // 2) Remove UNIQUE antiga (nome seguro; ajuste se sua constraint tiver outro nome)
    await queryRunner.query(`ALTER TABLE "users" DROP CONSTRAINT IF EXISTS "users_email_key";`);
    await queryRunner.query(`ALTER TABLE "users" DROP CONSTRAINT IF EXISTS "UQ_users_email";`);

    // 3) Converte a coluna para CITEXT (case-insensitive no banco)
    await queryRunner.query(`ALTER TABLE "users" ALTER COLUMN "email" TYPE CITEXT USING "email"::CITEXT;`);

    // 4) Recria UNIQUE (agora case-insensitive por causa do tipo)
    await queryRunner.query(`ALTER TABLE "users" ADD CONSTRAINT "users_email_key" UNIQUE ("email");`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Reverte para VARCHAR(160) (ajuste o length ao seu schema antigo se preciso)
    await queryRunner.query(`ALTER TABLE "users" DROP CONSTRAINT IF EXISTS "users_email_key";`);
    await queryRunner.query(`ALTER TABLE "users" ALTER COLUMN "email" TYPE VARCHAR(160);`);
    await queryRunner.query(`ALTER TABLE "users" ADD CONSTRAINT "users_email_key" UNIQUE ("email");`);
  }

}
