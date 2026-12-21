import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Exhibition } from './entities/exhibition.entity';
import { ExhibitionExhibit } from './entities/exhibition-exhibit.entity';
import { Exhibit } from '../exhibits/entities/exhibit.entity';
import { Hall } from '../halls/entities/hall.entity';
import { CreateExhibitionDto, UpdateExhibitionDto, LinkExhibitsDto } from './dto/exhibition.dto';

@Injectable()
export class ExhibitionsService {
  constructor(
    @InjectRepository(Exhibition)
    private readonly repo: Repository<Exhibition>,
    @InjectRepository(ExhibitionExhibit)
    private readonly linkRepo: Repository<ExhibitionExhibit>,
    @InjectRepository(Exhibit)
    private readonly exhibitRepo: Repository<Exhibit>,
    @InjectRepository(Hall)
    private readonly hallsRepo: Repository<Hall>,
  ) {}

  async findAll() {
    const exhibitions = await this.repo.find({
      order: { starts_at: 'DESC' },
      relations: { hall: true },
    });
    const counts = await this.linkRepo
      .createQueryBuilder('ee')
      .select('ee.exhibition_id', 'exhibition_id')
      .addSelect('COUNT(*)', 'cnt')
      .groupBy('ee.exhibition_id')
      .getRawMany();
    const countMap = new Map<number, number>();
    for (const row of counts) {
      countMap.set(Number(row.exhibition_id), Number(row.cnt));
    }
    return exhibitions.map((e) => ({
      ...e,
      exhibitsCount: countMap.get(e.id) ?? 0,
    }));
  }

  async findOne(id: number) {
    const exhibition = await this.repo.findOne({
      where: { id },
      relations: { hall: true },
    });
    if (!exhibition) throw new NotFoundException('Выставка не найдена');
    const links = await this.linkRepo.find({
      where: { exhibition_id: id },
      relations: { exhibit: { collection: true, category: true, hall: true } },
    });
    return {
      ...exhibition,
      exhibits: links.map((link) => link.exhibit),
    };
  }

  async create(dto: CreateExhibitionDto) {
    await this.validateHall(dto.hall_id);
    this.assertDates(dto.starts_at, dto.ends_at);
    const exhibition = this.repo.create({
      hall_id: dto.hall_id,
      title: dto.title,
      description: dto.description ?? null,
      starts_at: new Date(dto.starts_at),
      ends_at: new Date(dto.ends_at),
      poster_url: dto.poster_url ?? null,
    });
    const saved = await this.repo.save(exhibition);
    if (dto.exhibitIds && dto.exhibitIds.length > 0) {
      await this.linkExhibits(saved.id, { exhibitIds: dto.exhibitIds });
    }
    return this.findOne(saved.id);
  }

  async update(id: number, dto: UpdateExhibitionDto) {
    const exhibition = await this.repo.findOne({ where: { id } });
    if (!exhibition) throw new NotFoundException('Выставка не найдена');
    if (dto.hall_id !== undefined) await this.validateHall(dto.hall_id);
    if (dto.starts_at || dto.ends_at) {
      this.assertDates(
        dto.starts_at ?? exhibition.starts_at.toISOString(),
        dto.ends_at ?? exhibition.ends_at.toISOString(),
      );
    }
    Object.assign(exhibition, {
      hall_id: dto.hall_id ?? exhibition.hall_id,
      title: dto.title ?? exhibition.title,
      description: dto.description !== undefined ? dto.description : exhibition.description,
      starts_at: dto.starts_at ? new Date(dto.starts_at) : exhibition.starts_at,
      ends_at: dto.ends_at ? new Date(dto.ends_at) : exhibition.ends_at,
      poster_url: dto.poster_url !== undefined ? dto.poster_url : exhibition.poster_url,
    });
    await this.repo.save(exhibition);
    return this.findOne(id);
  }

  async linkExhibits(id: number, dto: LinkExhibitsDto) {
    const exhibition = await this.repo.findOne({ where: { id } });
    if (!exhibition) throw new NotFoundException('Выставка не найдена');

    for (const exhibitId of dto.exhibitIds) {
      const exhibit = await this.exhibitRepo.findOne({ where: { id: exhibitId } });
      if (!exhibit) {
        throw new BadRequestException(`Экспонат с id ${exhibitId} не найден`);
      }
      const existing = await this.linkRepo.findOne({
        where: { exhibition_id: id, exhibit_id: exhibitId },
      });
      if (!existing) {
        const link = this.linkRepo.create({ exhibition_id: id, exhibit_id: exhibitId });
        await this.linkRepo.save(link);
      }
    }
    return this.findOne(id);
  }

  async unlinkExhibit(id: number, exhibitId: number) {
    const existing = await this.linkRepo.findOne({
      where: { exhibition_id: id, exhibit_id: exhibitId },
    });
    if (existing) {
      await this.linkRepo.remove(existing);
    }
    return this.findOne(id);
  }

  async remove(id: number) {
    const exhibition = await this.repo.findOne({ where: { id } });
    if (!exhibition) throw new NotFoundException('Выставка не найдена');
    await this.repo.remove(exhibition);
    return { deleted: true, id };
  }

  private async validateHall(hallId: number) {
    const hall = await this.hallsRepo.findOne({ where: { id: hallId } });
    if (!hall) throw new BadRequestException('Указанного зала не существует');
  }

  private assertDates(startsAt: string, endsAt: string) {
    const start = new Date(startsAt).getTime();
    const end = new Date(endsAt).getTime();
    if (Number.isNaN(start) || Number.isNaN(end)) {
      throw new BadRequestException('Некорректная дата начала или окончания');
    }
    if (end <= start) {
      throw new BadRequestException('Дата окончания должна быть позже даты начала');
    }
  }
}