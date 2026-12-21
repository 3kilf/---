import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { FilesService } from './files.service';
import { FilesController } from './files.controller';
import { ExhibitImage } from './entities/exhibit-image.entity';
import { Exhibit } from '../exhibits/entities/exhibit.entity';

@Module({
  imports: [TypeOrmModule.forFeature([ExhibitImage, Exhibit])],
  controllers: [FilesController],
  providers: [FilesService],
  exports: [FilesService],
})
export class FilesModule {}
