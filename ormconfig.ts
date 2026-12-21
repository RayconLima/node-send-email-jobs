export default {
   migrationsTableName: 'migration',
   type: process.env.DB_CONN || 'sqlite',
   host: process.env.DB_HOST,
   port: process.env.DB_PORT ? Number(process.env.DB_PORT) : undefined,
   username: process.env.DB_USER,
   password: process.env.DB_PASSWORD,
   database: process.env.DB_NAME,
   entities: [`${__dirname}/src/modules/**/entities/*{.js,.ts}`],
   migrations: [`${__dirname}/src/database/migrations/**/*{.js,.ts}`],
   synchronize: false,
   logging: false
}