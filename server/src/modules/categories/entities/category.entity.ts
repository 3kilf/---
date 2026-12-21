import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { Exhibit } from '../../exhibits/entities/exhibit.entity';

@Entity('categories')
export class Category {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 255 })
  name: string;

  @OneToMany(() => Exhibit, (exhibit) => exhibit.category)
  exhibits: Exhibit[];
}