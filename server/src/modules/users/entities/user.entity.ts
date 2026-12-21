import {
  Column,
  CreateDateColumn,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Favorite } from '../../favorites/entities/favorite.entity';
import { Collection } from '../../collections/entities/collection.entity';

export enum Role {
  VISITOR = 'visitor',
  KEEPER = 'keeper',
}

@Entity('users')
export class User {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true, length: 255 })
  email: string;

  @Column({ length: 255 })
  password_hash: string;

  @Column({ length: 255 })
  name: string;

  @Column({ type: 'enum', enum: Role, default: Role.VISITOR })
  role: Role;

  @CreateDateColumn()
  created_at: Date;

  @OneToMany(() => Favorite, (favorite) => favorite.user)
  favorites: Favorite[];

  @OneToMany(() => Collection, (collection) => collection.keeper)
  collections: Collection[];
}