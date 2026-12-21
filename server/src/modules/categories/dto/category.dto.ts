import { IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateCategoryDto {
  @ApiProperty({ example: 'Живопись' })
  @IsString()
  @IsNotEmpty({ message: 'Название не может быть пустым' })
  @MaxLength(255)
  name: string;
}

export class UpdateCategoryDto {
  @ApiPropertyOptional({ example: 'Живопись' })
  @IsOptional()
  @IsString()
  @IsNotEmpty({ message: 'Название не может быть пустым' })
  @MaxLength(255)
  name?: string;
}