import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from './modules/auth/auth.module';
import { CollectionsModule } from './modules/collections/collections.module';
import { CategoriesModule } from './modules/categories/categories.module';
import { HallsModule } from './modules/halls/halls.module';
import { ExhibitsModule } from './modules/exhibits/exhibits.module';
import { ExhibitionsModule } from './modules/exhibitions/exhibitions.module';
import { FavoritesModule } from './modules/favorites/favorites.module';
import { FilesModule } from './modules/files/files.module';
import { SeedModule } from './modules/seed/seed.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'mysql',
        host: config.get<string>('DB_HOST', 'localhost'),
        port: config.get<number>('DB_PORT', 3306),
        username: config.get<string>('DB_USER', 'root'),
        password: config.get<string>('DB_PASSWORD', ''),
        database: config.get<string>('DB_NAME', 'museum'),
        autoLoadEntities: true,
        synchronize: true,
        charset: 'utf8mb4',
      }),
    }),
    AuthModule,
    CollectionsModule,
    CategoriesModule,
    HallsModule,
    ExhibitsModule,
    ExhibitionsModule,
    FavoritesModule,
    FilesModule,
    SeedModule,
  ],
})
export class AppModule {}
