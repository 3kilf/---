import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Exhibit } from '../../exhibits/entities/exhibit.entity';

@Entity('exhibit_images')
export class ExhibitImage {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'exhibit_id' })
  exhibit_id: number;

  @Column({ length: 255 })
  file_url: string;

  @Column({ length: 100 })
  mime_type: string;

  @Column({ type: 'int' })
  size_bytes: number;

  @Column({ type: 'tinyint', default: 0, name: 'is_main' })
  is_main: boolean;

  @ManyToOne(() => Exhibit, (exhibit) => exhibit.images, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'exhibit_id' })
  exhibit: Exhibit;
}