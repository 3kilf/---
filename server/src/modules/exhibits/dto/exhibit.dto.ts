import { Type } from 'class-transformer';
import {
  IsEnum,
  IsIn,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { ExhibitStatus } from '../entities/exhibit.entity';

export class CreateExhibitDto {
  @ApiProperty({ example: 1 })
  @IsInt()
  collection_id: number;

  @ApiProperty({ example: 1 })
  @IsInt()
  category_id: number;

  @ApiProperty({ example: 1 })
  @IsInt()
  hall_id: number;

  @ApiProperty({ example: 'ИНВ-0001' })
  @IsString()
  @IsNotEmpty({ message: 'Инвентарный номер не может быть пустым' })
  @MaxLength(255)
  inventory_number: string;

  @ApiProperty({ example: '«Утро в сосновом лесу»' })
  @IsString()
  @IsNotEmpty({ message: 'Название не может быть пустым' })
  @MaxLength(255)
  title: string;

  @ApiPropertyOptional({ example: 'Реалистичный пейзаж с медвежатами' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({ example: 'Иван Шишкин' })
  @IsOptional()
  @IsString()
  author?: string;

  @ApiPropertyOptional({ example: 1889 })
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(2100)
  creation_year?: number;

  @ApiPropertyOptional({ example: 'Холст, масло' })
  @IsOptional()
  @IsString()
  material?: string;

  @ApiPropertyOptional({ enum: ExhibitStatus, default: ExhibitStatus.AVAILABLE })
  @IsOptional()
  @IsEnum(ExhibitStatus)
  status?: ExhibitStatus;
}

export class UpdateExhibitDto {
  @ApiPropertyOptional({ example: 1 })
  @IsOptional()
  @IsInt()
  collection_id?: number;

  @ApiPropertyOptional({ example: 1 })
  @IsOptional()
  @IsInt()
  category_id?: number;

  @ApiPropertyOptional({ example: 1 })
  @IsOptional()
  @IsInt()
  hall_id?: number;

  @ApiPropertyOptional({ example: 'ИНВ-0001' })
  @IsOptional()
  @IsString()
  @MaxLength(255)
  inventory_number?: string;

  @ApiPropertyOptional({ example: '«Утро в сосновом лесу»' })
  @IsOptional()
  @IsString()
  @MaxLength(255)
  title?: string;

  @ApiPropertyOptional({ example: 'Реалистичный пейзаж' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({ example: 'Иван Шишкин' })
  @IsOptional()
  @IsString()
  author?: string;

  @ApiPropertyOptional({ example: 1889 })
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(2100)
  creation_year?: number;

  @ApiPropertyOptional({ example: 'Холст, масло' })
  @IsOptional()
  @IsString()
  material?: string;

  @ApiPropertyOptional({ enum: ExhibitStatus })
  @IsOptional()
  @IsEnum(ExhibitStatus)
  status?: ExhibitStatus;
}

export class QueryExhibitsDto {
  @ApiPropertyOptional({ description: 'Поиск по названию, автору, материалу, инв. номеру' })
  @IsOptional()
  @IsString()
  search?: string;

  @ApiPropertyOptional({ description: 'Фильтр по коллекции' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  collectionId?: number;

  @ApiPropertyOptional({ description: 'Фильтр по категории' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  categoryId?: number;

  @ApiPropertyOptional({ description: 'Фильтр по залу' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  hallId?: number;

  @ApiPropertyOptional({ description: 'Фильтр по году создания (от)' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  yearFrom?: number;

  @ApiPropertyOptional({ description: 'Фильтр по году создания (до)' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  yearTo?: number;

  @ApiPropertyOptional({ description: 'Фильтр по статусу' })
  @IsOptional()
  @IsEnum(ExhibitStatus)
  status?: ExhibitStatus;

  @ApiPropertyOptional({ description: 'Сортировка: id, creation_year, title', default: 'id' })
  @IsOptional()
  @IsIn(['id', 'creation_year', 'title'])
  sortBy?: string;

  @ApiPropertyOptional({ enum: ['ASC', 'DESC'], default: 'ASC' })
  @IsOptional()
  @IsIn(['ASC', 'DESC'])
  sortOrder?: 'ASC' | 'DESC';

  @ApiPropertyOptional({ description: 'Номер страницы (с 1)', default: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number;

  @ApiPropertyOptional({ description: 'Элементов на странице', default: 12 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit?: number;
}