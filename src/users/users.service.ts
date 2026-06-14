import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from 'src/database/entities/user.entity';
import { ILike, Repository } from 'typeorm';
import { ApiResponse } from 'src/common/response/api-response';
import { UserResponseDto } from './dto/response/user-response.dto';
import { PaginatedResponse } from 'src/common/response/paginated-response';
import { UserQueryDto } from './dto/request/user-query.dto';
import { Role } from 'src/database/entities/role.entity';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(Role)
    private readonly roleRepository: Repository<Role>,
  ) {}

  async findAll(userQueryDto: UserQueryDto): Promise<PaginatedResponse<UserResponseDto>> {
    const [users, total] = await this.userRepository.findAndCount({
      skip: userQueryDto.skip,
      take: userQueryDto.limit,
      order: { createdAt: 'DESC' },
      where: userQueryDto.name ? { name: ILike(`%${userQueryDto.name}%`) } : {},
      relations: { role: true },
    });

    return new PaginatedResponse<UserResponseDto>(
      UserResponseDto.fromEntities(users),
      userQueryDto.page,
      userQueryDto.limit,
      total,
      'Users fetched successfully',
    );
  }

  async findOne(id: number): Promise<ApiResponse<UserResponseDto>> {
    const user = await this.userRepository.findOne({
      where: { id },
      relations: { role: true },
    });
    if (!user) throw new NotFoundException(`User #${id} not found`);
    return new ApiResponse(true, 'User fetched successfully', new UserResponseDto(user));
  }

  async assignRole(id: number, roleId: number): Promise<ApiResponse<UserResponseDto>> {
    const user = await this.userRepository.findOne({ where: { id } });
    if (!user) throw new NotFoundException(`User #${id} not found`);

    const role = await this.roleRepository.findOne({ where: { id: roleId } });
    if (!role) throw new NotFoundException(`Role #${roleId} not found`);

    user.role = role;
    const saved = await this.userRepository.save(user);
    return new ApiResponse(true, 'Role assigned successfully', new UserResponseDto(saved));
  }

  async remove(id: number): Promise<ApiResponse<null>> {
    const user = await this.userRepository.findOne({ where: { id } });
    if (!user) throw new NotFoundException(`User #${id} not found`);
    await this.userRepository.remove(user);
    return new ApiResponse(true, 'User deleted successfully', null);
  }
}
