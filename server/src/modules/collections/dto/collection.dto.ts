import { IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateCollectionDto {
  @ApiProperty({ example: 'Живопись' })
  @IsString()
  @IsNotEmpty({ message: 'Название не может быть пустым' })
  @MaxLength(255)
  name: string;

  @ApiPropertyOptional({ example: 'Картины русских художников' })
  @IsOptional()
  @IsString()
  description?: string;
}

export class UpdateCollectionDto {
  @ApiPropertyOptional({ example: 'Живопись' })
  @IsOptional()
  @IsString()
  @IsNotEmpty({ message: 'Название не может быть пустым' })
  @MaxLength(255)
  name?: string;

  @ApiPropertyOptional({ example: 'Обновлённое описание' })
  @IsOptional()
  @IsString()
  description?: string;
}