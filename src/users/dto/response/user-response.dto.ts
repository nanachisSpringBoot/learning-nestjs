import { User } from '../../../database/entities/user.entity';

export class UserResponseDto {
  id: number;
  name: string;
  email: string;
  role: { id: number; name: string } | null;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;

  constructor(user: User) {
    this.id = user.id;
    this.name = user.name;
    this.email = user.email;
    this.role = user.role ? { id: user.role.id, name: user.role.name } : null;
    this.isActive = user.isActive;
    this.createdAt = user.createdAt;
    this.updatedAt = user.updatedAt;
  }

  static fromEntity(user: User): UserResponseDto {
    return new UserResponseDto(user);
  }

  static fromEntities(users: User[]): UserResponseDto[] {
    return users.map((user) => new UserResponseDto(user));
  }
}
