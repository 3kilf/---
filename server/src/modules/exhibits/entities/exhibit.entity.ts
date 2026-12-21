import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Category } from '../../categories/entities/category.entity';
import { Collection } from '../../collections/entities/collection.entity';
import { Hall } from '../../halls/entities/hall.entity';
import { ExhibitImage } from '../../files/entities/exhibit-image.entity';
import { ExhibitionExhibit } from '../../exhibitions/entities/exhibition-exhibit.entity';
import { Favorite } from '../../favorites/entities/favorite.entity';

export enum ExhibitStatus {
  AVAILABLE = 'available',
  EXHIBITION = 'exhibition',
  RESTORATION = 'restoration',
}

@Entity('exhibits')
export class Exhibit {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'collection_id' })
  collection_id: number;

  @Column({ name: 'category_id' })
  category_id: number;

  @Column({ name: 'hall_id' })
  hall_id: number;

  @Column({ length: 255 })
  inventory_number: string;

  @Column({ length: 255 })
  title: string;

  @Column({ type: 'text', nullable: true })
  description: string | null;

  @Column({ type: 'varchar', length: 255, nullable: true })
  author: string | null;

  @Column({ type: 'int', nullable: true })
  creation_year: number | null;

  @Column({ type: 'varchar', length: 255, nullable: true })
  material: string | null;

  @Column({ type: 'enum', enum: ExhibitStatus, default: ExhibitStatus.AVAILABLE })
  status: ExhibitStatus;

  @CreateDateColumn()
  created_at: Date;

  @ManyToOne(() => Collection, (collection) => collection.exhibits, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'collection_id' })
  collection: Collection;

  @ManyToOne(() => Category, (category) => category.exhibits, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'category_id' })
  category: Category;

  @ManyToOne(() => Hall, (hall) => hall.exhibits, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'hall_id' })
  hall: Hall;

  @OneToMany(() => ExhibitImage, (image) => image.exhibit, { cascade: true })
  images: ExhibitImage[];

  @OneToMany(() => ExhibitionExhibit, (ee) => ee.exhibit)
  exhibitionExhibits: ExhibitionExhibit[];

  @OneToMany(() => Favorite, (favorite) => favorite.exhibit)
  favorites: Favorite[];
}