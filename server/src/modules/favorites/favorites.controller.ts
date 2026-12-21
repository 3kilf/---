import { Controller, Delete, Get, Param, ParseIntPipe, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { FavoritesService } from './favorites.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@ApiTags('favorites')
@Controller('favorites')
@UseGuards(JwtAuthGuard)
export class FavoritesController {
  constructor(private readonly service: FavoritesService) {}

  @Get()
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Избранные экспонаты текущего пользователя' })
  myFavorites(@CurrentUser('id') userId: number) {
    return this.service.myFavorites(userId);
  }

  @Post(':exhibitId')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Добавить экспонат в избранное' })
  add(@CurrentUser('id') userId: number, @Param('exhibitId', ParseIntPipe) exhibitId: number) {
    return this.service.add(userId, exhibitId);
  }

  @Delete(':exhibitId')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Убрать экспонат из избранного' })
  remove(
    @CurrentUser('id') userId: number,
    @Param('exhibitId', ParseIntPipe) exhibitId: number,
  ) {
    return this.service.remove(userId, exhibitId);
  }
}