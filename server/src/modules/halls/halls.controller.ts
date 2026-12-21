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
import { HallsService } from './halls.service';
import { CreateHallDto, UpdateHallDto } from './dto/hall.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { Role } from '../users/entities/user.entity';

@ApiTags('halls')
@Controller('halls')
export class HallsController {
  constructor(private readonly service: HallsService) {}

  @Get()
  @ApiOperation({ summary: 'Список залов' })
  findAll() {
    return this.service.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Зал по id' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.service.findOne(id);
  }

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.KEEPER)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Создать зал (хранитель)' })
  create(@Body() dto: CreateHallDto) {
    return this.service.create(dto);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.KEEPER)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Изменить зал (хранитель)' })
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateHallDto) {
    return this.service.update(id, dto);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.KEEPER)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Удалить зал (хранитель)' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.service.remove(id);
  }
}
