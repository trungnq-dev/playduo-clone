import { Exclude, Expose } from 'class-transformer';
import { UserRole } from '../../users/enums/user-role.enum';

@Exclude()
export class UserResponseDto {
  @Expose()
  id: string;

  @Expose()
  email: string;

  @Expose()
  username: string;

  @Expose()
  role: UserRole;

  @Expose()
  avatarUrl: string;

  @Expose()
  isVerified: boolean;

  @Expose()
  isActive: boolean;

  @Expose()
  createdAt: Date;

  @Expose()
  updatedAt: Date;
}
