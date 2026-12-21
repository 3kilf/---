import { Type } from 'class-transformer';
import { IsArray, IsDateString, IsInt, IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateExhibitionDto {
  @ApiProperty({ example: 1 })
  @IsInt()
  hall_id: number;

  @ApiProperty({ example: 'Импрессионизм и его влияние' })
  @IsString()
  @IsNotEmpty({ message: 'Название не может быть пустым' })
  @MaxLength(255)
  title: string;

  @ApiPropertyOptional({ example: 'Выставка работ импрессионистов' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ example: '2026-01-15T10:00:00' })
  @IsDateString({}, { message: 'starts_at должно быть датой' })
  starts_at: string;

  @ApiProperty({ example: '2026-03-01T18:00:00' })
  @IsDateString({}, { message: 'ends_at должно быть датой' })
  ends_at: string;

  @ApiPropertyOptional({ example: '/uploads/poster.jpg' })
  @IsOptional()
  @IsString()
  poster_url?: string;

  @ApiPropertyOptional({ example: [1, 2, 3] })
  @IsOptional()
  @IsArray()
  @Type(() => Number)
  @IsInt({ each: true })
  exhibitIds?: number[];
}

export class UpdateExhibitionDto {
  @ApiPropertyOptional({ example: 1 })
  @IsOptional()
  @IsInt()
  hall_id?: number;

  @ApiPropertyOptional({ example: 'Импрессионизм и его влияние' })
  @IsOptional()
  @IsString()
  @MaxLength(255)
  title?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({ example: '2026-01-15T10:00:00' })
  @IsOptional()
  @IsDateString()
  starts_at?: string;

  @ApiPropertyOptional({ example: '2026-03-01T18:00:00' })
  @IsOptional()
  @IsDateString()
  ends_at?: string;

  @ApiPropertyOptional({ example: '/uploads/poster.jpg' })
  @IsOptional()
  @IsString()
  poster_url?: string;
}

export class LinkExhibitsDto {
  @ApiProperty({ example: [1, 2, 3] })
  @IsArray()
  @Type(() => Number)
  @IsInt({ each: true })
  exhibitIds: number[];
}