import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  OneToMany,
} from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';

@Entity('games')
export class Game {
  @ApiProperty({ example: '550e8400-e29b-41d4-a716-446655440000' })
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ApiProperty({ example: 'League of Legends' })
  @Column({ length: 100 })
  name: string;

  @ApiProperty({ example: 'league-of-legends' })
  @Column({ length: 100, unique: true })
  slug: string;

  @ApiProperty({ example: 'https://example.com/lol-icon.png', nullable: true })
  @Column({ name: 'icon_url', length: 500, nullable: true })
  iconUrl: string;

  @ApiProperty({ example: 'A popular MOBA game', nullable: true })
  @Column({ type: 'text', nullable: true })
  description: string;

  @ApiProperty({ example: true })
  @Column({ name: 'is_active', default: true })
  isActive: boolean;

  @ApiProperty()
  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
}
