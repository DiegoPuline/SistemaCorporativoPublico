// src/data-source.ts
import 'dotenv/config';
import { DataSource } from 'typeorm';

const dataSource = new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT || 5432),
  username: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASS || 'postgres',
  database: process.env.DB_NAME || 'ponto_db',

  // Seus entities (Nest padrão):
  entities: [__dirname + '/**/*.entity.{ts,js}'],

  // Pasta de migrations:
  migrations: [__dirname + '/migrations/*.{ts,js}'],

  // Nunca use synchronize em produção
  synchronize: false,

  // Se usar SSL em prod (RDS/Neon/etc), ligue via env:
  ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : undefined,
});

export default dataSource;
