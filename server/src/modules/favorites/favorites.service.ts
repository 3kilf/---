import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Favorite } from './entities/favorite.entity';
import { Exhibit } from '../exhibits/entities/exhibit.entity';

@Injectable()
export class FavoritesService {
  constructor(
    @InjectRepository(Favorite)
    private readonly repo: Repository<Favorite>,
    @InjectRepository(Exhibit)
    private readonly exhibitRepo: Repository<Exhibit>,
  ) {}

  async myFavorites(userId: number) {
    const favorites = await this.repo.find({
      where: { user_id: userId },
      relations: {
        exhibit: { collection: true, category: true, hall: true },
      },
      order: { created_at: 'DESC' },
    });
    return favorites.map((f) => f.exhibit);
  }

  async add(userId: number, exhibitId: number) {
    const exhibit = await this.exhibitRepo.findOne({ where: { id: exhibitId } });
    if (!exhibit) throw new NotFoundException('Экспонат не найден');
    const existing = await this.repo.findOne({
      where: { user_id: userId, exhibit_id: exhibitId },
    });
    if (!existing) {
      const favorite = this.repo.create({ user_id: userId, exhibit_id: exhibitId });
      await this.repo.save(favorite);
    }
    return { added: true, exhibitId };
  }

  async remove(userId: number, exhibitId: number) {
    const favorite = await this.repo.findOne({
      where: { user_id: userId, exhibit_id: exhibitId },
    });
    if (favorite) {
      await this.repo.remove(favorite);
    }
    return { removed: true, exhibitId };
  }

  async isFavorite(userId: number, exhibitId: number): Promise<boolean> {
    const favorite = await this.repo.findOne({
      where: { user_id: userId, exhibit_id: exhibitId },
    });
    return !!favorite;
  }
}