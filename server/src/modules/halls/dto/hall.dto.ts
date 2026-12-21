import { IsInt, IsNotEmpty, IsOptional, IsString, MaxLength, Min } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateHallDto {
  @ApiProperty({ example: 'Главный зал' })
  @IsString()
  @IsNotEmpty({ message: 'Название не может быть пустым' })
  @MaxLength(255)
  name: string;

  @ApiPropertyOptional({ example: 1 })
  @IsOptional()
  @IsInt()
  @Min(1)
  floor?: number;

  @ApiPropertyOptional({ example: 'Постоянная экспозиция' })
  @IsOptional()
  @IsString()
  description?: string;
}

export class UpdateHallDto {
  @ApiPropertyOptional({ example: 'Главный зал' })
  @IsOptional()
  @IsString()
  @IsNotEmpty({ message: 'Название не может быть пустым' })
  @MaxLength(255)
  name?: string;

  @ApiPropertyOptional({ example: 1 })
  @IsOptional()
  @IsInt()
  @Min(1)
  floor?: number;

  @ApiPropertyOptional({ example: 'Обновлённое описание' })
  @IsOptional()
  @IsString()
  description?: string;
}