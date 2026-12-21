import { Column, Entity, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { Exhibit } from '../../exhibits/entities/exhibit.entity';
import { User } from '../../users/entities/user.entity';

@Entity('collections')
export class Collection {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'keeper_id' })
  keeper_id: number;

  @Column({ length: 255 })
  name: string;

  @Column({ type: 'text', nullable: true })
  description: string | null;

  @ManyToOne(() => User, (user) => user.collections, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'keeper_id' })
  keeper: User;

  @OneToMany(() => Exhibit, (exhibit) => exhibit.collection)
  exhibits: Exhibit[];
}