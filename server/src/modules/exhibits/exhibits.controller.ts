import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import { ExhibitsService } from './exhibits.service';
import { CreateExhibitDto, UpdateExhibitDto, QueryExhibitsDto } from './dto/exhibit.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { Role } from '../users/entities/user.entity';

@ApiTags('exhibits')
@Controller('exhibits')
export class ExhibitsController {
  constructor(private readonly service: ExhibitsService) {}

  @Get()
  @ApiOperation({ summary: 'Каталог экспонатов: поиск, фильтры, пагинация' })
  findAll(@Query() query: QueryExhibitsDto) {
    return this.service.findAll(query);
  }

  @Get('all')
  @ApiOperation({ summary: 'Все экспонаты (без пагинации) для выпадающих списков' })
  @ApiQuery({ name: 'search', required: false })
  all(@Query('search') search?: string) {
    return this.service.findAll({ search, limit: 1000 });
  }

  @Get(':id')
  @ApiOperation({ summary: 'Экспонат по id' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.service.findOne(id);
  }

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.KEEPER)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Создать экспонат (хранитель)' })
  create(@Body() dto: CreateExhibitDto) {
    return this.service.create(dto);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.KEEPER)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Изменить экспонат (хранитель)' })
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateExhibitDto) {
    return this.service.update(id, dto);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.KEEPER)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Удалить экспонат (хранитель)' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.service.remove(id);
  }
}
