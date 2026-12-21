import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Exhibit } from './entities/exhibit.entity';
import { Category } from '../categories/entities/category.entity';
import { Collection } from '../collections/entities/collection.entity';
import { Hall } from '../halls/entities/hall.entity';
import { CreateExhibitDto, UpdateExhibitDto, QueryExhibitsDto } from './dto/exhibit.dto';

export interface Paginated<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

@Injectable()
export class ExhibitsService {
  constructor(
    @InjectRepository(Exhibit)
    private readonly repo: Repository<Exhibit>,
    @InjectRepository(Collection)
    private readonly collectionsRepo: Repository<Collection>,
    @InjectRepository(Category)
    private readonly categoriesRepo: Repository<Category>,
    @InjectRepository(Hall)
    private readonly hallsRepo: Repository<Hall>,
  ) {}

  async findAll(query: QueryExhibitsDto): Promise<Paginated<Exhibit>> {
    const page = query.page ?? 1;
    const limit = query.limit ?? 12;
    const sortBy = ['id', 'creation_year', 'title'].includes(query.sortBy ?? '')
      ? query.sortBy!
      : 'id';
    const sortOrder = query.sortOrder === 'DESC' ? 'DESC' : 'ASC';

    const qb = this.repo
      .createQueryBuilder('item')
      .leftJoinAndSelect('item.collection', 'collection')
      .leftJoinAndSelect('item.category', 'category')
      .leftJoinAndSelect('item.hall', 'hall')
      .leftJoinAndSelect('item.images', 'images')
      .where('1 = 1');

    if (query.search) {
      const like = `%${query.search.toLowerCase()}%`;
      qb.andWhere(
        '(LOWER(item.title) LIKE :q OR LOWER(item.author) LIKE :q OR LOWER(item.material) LIKE :q OR LOWER(item.inventory_number) LIKE :q)',
        { q: like },
      );
    }
    if (query.collectionId) {
      qb.andWhere('item.collection_id = :collectionId', {
        collectionId: query.collectionId,
      });
    }
    if (query.categoryId) {
      qb.andWhere('item.category_id = :categoryId', { categoryId: query.categoryId });
    }
    if (query.hallId) {
      qb.andWhere('item.hall_id = :hallId', { hallId: query.hallId });
    }
    if (query.yearFrom !== undefined) {
      qb.andWhere('item.creation_year >= :yearFrom', { yearFrom: query.yearFrom });
    }
    if (query.yearTo !== undefined) {
      qb.andWhere('item.creation_year <= :yearTo', { yearTo: query.yearTo });
    }
    if (query.status) {
      qb.andWhere('item.status = :status', { status: query.status });
    }

    qb.orderBy(`item.${sortBy}`, sortOrder)
      .skip((page - 1) * limit)
      .take(limit);

    const [items, total] = await qb.getManyAndCount();
    return { items, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async findOne(id: number) {
    const item = await this.repo.findOne({
      where: { id },
      relations: { collection: true, category: true, hall: true, images: true },
    });
    if (!item) throw new NotFoundException('Экспонат не найден');
    return item;
  }

  async create(dto: CreateExhibitDto) {
    await this.validateReferences(dto.collection_id, dto.category_id, dto.hall_id);
    const item = this.repo.create(dto as Partial<Exhibit>);
    return this.repo.save(item);
  }

  async update(id: number, dto: UpdateExhibitDto) {
    const item = await this.findOne(id);
    await this.validateReferences(dto.collection_id, dto.category_id, dto.hall_id);
    Object.assign(item, dto);
    return this.repo.save(item);
  }

  async remove(id: number) {
    const item = await this.findOne(id);
    await this.repo.remove(item);
    return { deleted: true, id };
  }

  private async validateReferences(
    collectionId?: number,
    categoryId?: number,
    hallId?: number,
  ): Promise<void> {
    if (collectionId !== undefined) {
      const c = await this.collectionsRepo.findOne({ where: { id: collectionId } });
      if (!c) throw new BadRequestException('Указанной коллекции не существует');
    }
    if (categoryId !== undefined) {
      const c = await this.categoriesRepo.findOne({ where: { id: categoryId } });
      if (!c) throw new BadRequestException('Указанной категории не существует');
    }
    if (hallId !== undefined) {
      const h = await this.hallsRepo.findOne({ where: { id: hallId } });
      if (!h) throw new BadRequestException('Указанного зала не существует');
    }
  }
}