import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { randomUUID } from 'crypto';
import { Repository } from 'typeorm';
import { existsSync, mkdirSync, writeFileSync, unlinkSync } from 'fs';
import { join, extname } from 'path';
import { Express } from 'express';
import { ExhibitImage } from './entities/exhibit-image.entity';
import { Exhibit } from '../exhibits/entities/exhibit.entity';

const ALLOWED_MIME = new Set(['image/jpeg', 'image/png', 'image/webp']);
const MAX_FILE_SIZE = 5 * 1024 * 1024;

@Injectable()
export class FilesService {
  private readonly uploadDir = join(process.cwd(), 'uploads');

  constructor(
    @InjectRepository(ExhibitImage)
    private readonly imageRepo: Repository<ExhibitImage>,
    @InjectRepository(Exhibit)
    private readonly exhibitRepo: Repository<Exhibit>,
  ) {}

  validateImageFile(file: Express.Multer.File | undefined) {
    if (!file) {
      throw new BadRequestException('Файл не был загружен');
    }
    if (!ALLOWED_MIME.has(file.mimetype)) {
      throw new BadRequestException(
        `Недопустимый тип файла. Разрешены: ${[...ALLOWED_MIME].join(', ')}`,
      );
    }
    if (file.size > MAX_FILE_SIZE) {
      throw new BadRequestException(
        `Файл слишком большой. Максимальный размер — ${MAX_FILE_SIZE / (1024 * 1024)} МБ`,
      );
    }
  }

  async uploadExhibitImage(
    exhibitId: number,
    file: Express.Multer.File | undefined,
  ): Promise<ExhibitImage> {
    const exhibit = await this.exhibitRepo.findOne({ where: { id: exhibitId } });
    if (!exhibit) throw new NotFoundException('Экспонат не найден');

    this.validateImageFile(file);
    const safeFile = file as Express.Multer.File;

    if (!existsSync(this.uploadDir)) {
      mkdirSync(this.uploadDir, { recursive: true });
    }

    const extension = extname(safeFile.originalname).toLowerCase() || '.jpg';
    const newName = `${randomUUID()}${extension}`;
    writeFileSync(join(this.uploadDir, newName), safeFile.buffer);

    const count = await this.imageRepo.count({ where: { exhibit_id: exhibitId } });
    const image = this.imageRepo.create({
      exhibit_id: exhibitId,
      file_url: `/uploads/${newName}`,
      mime_type: safeFile.mimetype,
      size_bytes: safeFile.size,
      is_main: count === 0,
    });
    return this.imageRepo.save(image);
  }

  async removeImage(id: number) {
    const image = await this.imageRepo.findOne({ where: { id } });
    if (!image) throw new NotFoundException('Изображение не найдено');
    try {
      const full = join(this.uploadDir, image.file_url.replace('/uploads/', ''));
      if (existsSync(full)) unlinkSync(full);
    } catch {
      /* не критично */
    }
    await this.imageRepo.remove(image);
    return { deleted: true, id };
  }
}