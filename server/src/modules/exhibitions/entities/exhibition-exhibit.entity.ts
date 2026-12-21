import { Entity, JoinColumn, ManyToOne, PrimaryColumn } from 'typeorm';
import { Exhibit } from '../../exhibits/entities/exhibit.entity';
import { Exhibition } from './exhibition.entity';

@Entity('exhibition_exhibits')
export class ExhibitionExhibit {
  @PrimaryColumn({ name: 'exhibition_id' })
  exhibition_id: number;

  @PrimaryColumn({ name: 'exhibit_id' })
  exhibit_id: number;

  @ManyToOne(() => Exhibition, (exhibition) => exhibition.exhibitionExhibits, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'exhibition_id' })
  exhibition: Exhibition;

  @ManyToOne(() => Exhibit, (exhibit) => exhibit.exhibitionExhibits, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'exhibit_id' })
  exhibit: Exhibit;
}