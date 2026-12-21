import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ExhibitionsService } from './exhibitions.service';
import { ExhibitionsController } from './exhibitions.controller';
import { Exhibition } from './entities/exhibition.entity';
import { ExhibitionExhibit } from './entities/exhibition-exhibit.entity';
import { Exhibit } from '../exhibits/entities/exhibit.entity';
import { Hall } from '../halls/entities/hall.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Exhibition, ExhibitionExhibit, Exhibit, Hall])],
  controllers: [ExhibitionsController],
  providers: [ExhibitionsService],
  exports: [ExhibitionsService],
})
export class ExhibitionsModule {}