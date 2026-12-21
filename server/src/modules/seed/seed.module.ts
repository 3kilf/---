import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SeedService } from './seed.service';
import { User } from '../users/entities/user.entity';
import { Collection } from '../collections/entities/collection.entity';
import { Category } from '../categories/entities/category.entity';
import { Hall } from '../halls/entities/hall.entity';
import { Exhibit } from '../exhibits/entities/exhibit.entity';
import { Exhibition } from '../exhibitions/entities/exhibition.entity';
import { ExhibitionExhibit } from '../exhibitions/entities/exhibition-exhibit.entity';
import { Favorite } from '../favorites/entities/favorite.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      User,
      Collection,
      Category,
      Hall,
      Exhibit,
      Exhibition,
      ExhibitionExhibit,
      Favorite,
    ]),
  ],
  providers: [SeedService],
})
export class SeedModule {}