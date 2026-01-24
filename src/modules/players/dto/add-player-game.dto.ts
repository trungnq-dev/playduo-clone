import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsUUID, IsString, IsOptional, MaxLength } from 'class-validator';

export class AddPlayerGameDto {
  @ApiProperty({
    example: '550e8400-e29b-41d4-a716-446655440000',
    description: 'Game ID to add to player profile',
  })
  @IsUUID()
  gameId: string;

  @ApiPropertyOptional({
    example: 'Diamond',
    description: 'Player rank in this game',
  })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  rank?: string;

  @ApiPropertyOptional({
    example: 'Top 1 Challenger Season 2025',
    description: 'Player achievements in this game',
  })
  @IsOptional()
  @IsString()
  @MaxLength(2000)
  achievements?: string;
}
