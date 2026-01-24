import { ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { IsBoolean, IsOptional } from 'class-validator';
import { CreatePlayerProfileDto } from './create-player-profile.dto';

export class UpdatePlayerProfileDto extends PartialType(CreatePlayerProfileDto) {
  @ApiPropertyOptional({
    example: true,
    description: 'Whether the player is available for orders',
  })
  @IsOptional()
  @IsBoolean()
  isAvailable?: boolean;
}
