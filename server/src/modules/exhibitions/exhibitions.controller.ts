import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { ExhibitionsService } from './exhibitions.service';
import { CreateExhibitionDto, UpdateExhibitionDto, LinkExhibitsDto } from './dto/exhibition.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { Role } from '../users/entities/user.entity';

@ApiTags('exhibitions')
@Controller('exhibitions')
export class ExhibitionsController {
  constructor(private readonly service: ExhibitionsService) {}

  @Get()
  @ApiOperation({ summary: 'Список выставок' })
  findAll() {
    return this.service.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Выставка с экспонатами' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.service.findOne(id);
  }

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.KEEPER)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Создать выставку (хранитель)' })
  create(@Body() dto: CreateExhibitionDto) {
    return this.service.create(dto);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.KEEPER)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Изменить выставку (хранитель)' })
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateExhibitionDto) {
    return this.service.update(id, dto);
  }

  @Post(':id/exhibits')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.KEEPER)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Добавить экспонаты на выставку (хранитель)' })
  linkExhibits(@Param('id', ParseIntPipe) id: number, @Body() dto: LinkExhibitsDto) {
    return this.service.linkExhibits(id, dto);
  }

  @Delete(':id/exhibits/:exhibitId')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.KEEPER)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Убрать экспонат с выставки (хранитель)' })
  unlinkExhibit(
    @Param('id', ParseIntPipe) id: number,
    @Param('exhibitId', ParseIntPipe) exhibitId: number,
  ) {
    return this.service.unlinkExhibit(id, exhibitId);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.KEEPER)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Удалить выставку (хранитель)' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.service.remove(id);
  }
}
