import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString,
  IsOptional,
  IsUrl,
  MinLength,
  MaxLength,
} from 'class-validator';

export class CreateGameDto {
  @ApiProperty({
    example: 'League of Legends',
    description: 'Game name',
    minLength: 2,
    maxLength: 100,
  })
  @IsString()
  @MinLength(2)
  @MaxLength(100)
  name: string;

  @ApiPropertyOptional({
    example: 'league-of-legends',
    description: 'URL-friendly slug (auto-generated if not provided)',
  })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  slug?: string;

  @ApiPropertyOptional({
    example: 'https://example.com/lol-icon.png',
    description: 'Icon URL for the game',
  })
  @IsOptional()
  @IsUrl()
  @MaxLength(500)
  iconUrl?: string;

  @ApiPropertyOptional({
    example: 'A popular multiplayer online battle arena game',
    description: 'Game description',
  })
  @IsOptional()
  @IsString()
  description?: string;
}
