import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateUserDto } from './dto/request/create-user.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from 'src/database/entities/user.entity';
import { ILike, Repository } from 'typeorm';
import { ApiResponse } from 'src/common/response/api-response';
import { UserResponseDto } from './dto/response/user-response.dto';
import { PaginationDto } from 'src/common/dto/pagination.dto';
import { PaginatedResponse } from 'src/common/response/paginated-response';
import { UserQueryDto } from './dto/request/user-query.dto';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}

  async create(dto: CreateUserDto): Promise<ApiResponse<UserResponseDto>> {
    const exists = await this.userRepository.findOne({
      where: { email: dto.email },
    });

    if (exists) {
      throw new ConflictException('Email already in use');
    }

    const user = this.userRepository.create(dto);
    const savedUser = await this.userRepository.save(user);
    return new ApiResponse<UserResponseDto>(
      true,
      'User created successfully',
      new UserResponseDto(savedUser),
    );
  }
  async findAll(
    userQueryDto: UserQueryDto,
    email?: string,
  ): Promise<PaginatedResponse<UserResponseDto>> {
    try {
      console.log('Received query:', userQueryDto);
      console.log('Received query email:', email);
      const [users, total] = await this.userRepository.findAndCount({
        skip: userQueryDto.skip,
        take: userQueryDto.limit,
        order: { createdAt: 'DESC' },
        where: userQueryDto.name
          ? { name: ILike(`%${userQueryDto.name}%`) }
          : {},
      });

      return new PaginatedResponse<UserResponseDto>(
        UserResponseDto.fromEntities(users),
        userQueryDto.page,
        userQueryDto.limit,
        total,
        'Users fetched successfully',
      );
    } catch (error) {
      console.error('Error fetching users:', error);
      throw new NotFoundException('Error fetching users');
    }
  }

  async findOne(id: number): Promise<ApiResponse<UserResponseDto>> {
    const user = await this.userRepository.findOne({ where: { id } });
    if (!user) throw new NotFoundException(`User #${id} not found`);
    return new ApiResponse<UserResponseDto>(
      true,
      'User fetched successfully',
      new UserResponseDto(user),
    );
  }

  //   async update(
  //     id: number,
  //     dto: UpdateUserDto,
  //   ): Promise<ApiResponse<UserResponseDto>> {
  //     const user = await this.userRepository.findOne({ where: { id } });
  //     if (!user) throw new NotFoundException(`User #${id} not found`);
  //     Object.assign(user, dto);
  //     const updatedUser = await this.userRepository.save(user);
  //     return new ApiResponse<UserResponseDto>(
  //       true,
  //       'User updated successfully',
  //       new UserResponseDto(updatedUser),
  //     );
  //   }

  async remove(id: number): Promise<ApiResponse<null>> {
    const user = await this.userRepository.findOne({ where: { id } });
    if (!user) throw new NotFoundException(`User #${id} not found`);
    await this.userRepository.remove(user);
    return new ApiResponse<null>(true, 'User deleted successfully', null);
  }
}
