import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Hall } from '../../halls/entities/hall.entity';
import { ExhibitionExhibit } from './exhibition-exhibit.entity';

@Entity('exhibitions')
export class Exhibition {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'hall_id' })
  hall_id: number;

  @Column({ length: 255 })
  title: string;

  @Column({ type: 'text', nullable: true })
  description: string | null;

  @Column({ type: 'datetime' })
  starts_at: Date;

  @Column({ type: 'datetime' })
  ends_at: Date;

  @Column({ type: 'varchar', length: 255, nullable: true })
  poster_url: string | null;

  @ManyToOne(() => Hall, (hall) => hall.exhibitions, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'hall_id' })
  hall: Hall;

  @OneToMany(() => ExhibitionExhibit, (ee) => ee.exhibition)
  exhibitionExhibits: ExhibitionExhibit[];
}