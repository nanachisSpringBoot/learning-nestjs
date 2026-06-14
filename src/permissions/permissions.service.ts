import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Permission } from 'src/database/entities/permission.entity';
import { CreatePermissionDto } from './dto/create-permission.dto';
import { ApiResponse } from 'src/common/response/api-response';

@Injectable()
export class PermissionsService {
  constructor(
    @InjectRepository(Permission)
    private readonly permissionRepository: Repository<Permission>,
  ) {}

  async create(dto: CreatePermissionDto): Promise<ApiResponse<Permission>> {
    const exists = await this.permissionRepository.findOne({
      where: { method: dto.method, path: dto.path },
    });
    if (exists) throw new ConflictException('Permission for this method + path already exists');

    const permission = this.permissionRepository.create(dto);
    const saved = await this.permissionRepository.save(permission);
    return new ApiResponse(true, 'Permission created successfully', saved);
  }

  async findAll(): Promise<ApiResponse<Permission[]>> {
    const permissions = await this.permissionRepository.find({
      order: { createdAt: 'DESC' },
    });
    return new ApiResponse(true, 'Permissions fetched successfully', permissions);
  }

  async remove(id: number): Promise<ApiResponse<null>> {
    const permission = await this.permissionRepository.findOne({ where: { id } });
    if (!permission) throw new NotFoundException(`Permission #${id} not found`);
    await this.permissionRepository.remove(permission);
    return new ApiResponse(true, 'Permission deleted successfully', null);
  }
}
