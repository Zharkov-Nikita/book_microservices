import { ConfigService } from '@nestjs/config';
import { TypeOrmModuleOptions } from '@nestjs/typeorm';
import migrations from './migrations';

export const databaseOptions = (config: ConfigService): TypeOrmModuleOptions => ({
    type: <any>config.get('DB_TYPE'),
    host: config.get('DB_HOST'),
    port: Number(config.get('DB_PORT')),
    username: config.get<string>('DB_USERNAME') as string,
    password: config.get<string>('DB_PASSWORD') as string,
    database: config.get<string>('DB_DATABASE') as string,
    logging: config.get('DB_LOGGING') == true,
    synchronize: false,
    migrationsRun: config.get('DB_MIGRATIONS_RUN') == true,
    migrationsTableName: config.get('DB_MIGRATIONS_TABLE_NAME'),
    migrations,
    autoLoadEntities: true,
});