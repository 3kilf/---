import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Hall } from './entities/hall.entity';
import { CreateHallDto, UpdateHallDto } from './dto/hall.dto';

@Injectable()
export class HallsService {
  constructor(
    @InjectRepository(Hall)
    private readonly repo: Repository<Hall>,
  ) {}

  findAll() {
    return this.repo.find({ order: { name: 'ASC' } });
  }

  async findOne(id: number) {
    const item = await this.repo.findOne({
      where: { id },
      relations: { exhibits: true },
    });
    if (!item) throw new NotFoundException('Зал не найден');
    return item;
  }

  create(dto: CreateHallDto) {
    const item = this.repo.create(dto as Partial<Hall>);
    return this.repo.save(item);
  }

  async update(id: number, dto: UpdateHallDto) {
    const item = await this.findOne(id);
    Object.assign(item, dto);
    return this.repo.save(item);
  }

  async remove(id: number) {
    const item = await this.findOne(id);
    await this.repo.remove(item);
    return { deleted: true, id };
  }
}
