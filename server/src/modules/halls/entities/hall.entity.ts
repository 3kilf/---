import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { Exhibit } from '../../exhibits/entities/exhibit.entity';
import { Exhibition } from '../../exhibitions/entities/exhibition.entity';

@Entity('halls')
export class Hall {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 255 })
  name: string;

  @Column({ type: 'int', default: 1 })
  floor: number;

  @Column({ type: 'text', nullable: true })
  description: string | null;

  @OneToMany(() => Exhibit, (exhibit) => exhibit.hall)
  exhibits: Exhibit[];

  @OneToMany(() => Exhibition, (exhibition) => exhibition.hall)
  exhibitions: Exhibition[];
}