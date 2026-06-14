import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { Role } from 'src/database/entities/role.entity';
import { Permission } from 'src/database/entities/permission.entity';
import { CreateRoleDto } from './dto/create-role.dto';
import { AssignPermissionsDto } from './dto/assign-permissions.dto';
import { ApiResponse } from 'src/common/response/api-response';

@Injectable()
export class RolesService {
  constructor(
    @InjectRepository(Role)
    private readonly roleRepository: Repository<Role>,
    @InjectRepository(Permission)
    private readonly permissionRepository: Repository<Permission>,
  ) {}

  async create(dto: CreateRoleDto): Promise<ApiResponse<Role>> {
    const exists = await this.roleRepository.findOne({ where: { name: dto.name } });
    if (exists) throw new ConflictException(`Role "${dto.name}" already exists`);

    const role = this.roleRepository.create({ name: dto.name, permissions: [] });
    const saved = await this.roleRepository.save(role);
    return new ApiResponse(true, 'Role created successfully', saved);
  }

  async findAll(): Promise<ApiResponse<Role[]>> {
    const roles = await this.roleRepository.find({ order: { createdAt: 'DESC' } });
    return new ApiResponse(true, 'Roles fetched successfully', roles);
  }

  async findOne(id: number): Promise<ApiResponse<Role>> {
    const role = await this.roleRepository.findOne({ where: { id } });
    if (!role) throw new NotFoundException(`Role #${id} not found`);
    return new ApiResponse(true, 'Role fetched successfully', role);
  }

  async assignPermissions(id: number, dto: AssignPermissionsDto): Promise<ApiResponse<Role>> {
    const role = await this.roleRepository.findOne({ where: { id } });
    if (!role) throw new NotFoundException(`Role #${id} not found`);

    const permissions = await this.permissionRepository.findBy({
      id: In(dto.permissionIds),
    });

    role.permissions = permissions;
    const saved = await this.roleRepository.save(role);
    return new ApiResponse(true, 'Permissions assigned successfully', saved);
  }

  async remove(id: number): Promise<ApiResponse<null>> {
    const role = await this.roleRepository.findOne({ where: { id } });
    if (!role) throw new NotFoundException(`Role #${id} not found`);
    await this.roleRepository.remove(role);
    return new ApiResponse(true, 'Role deleted successfully', null);
  }
}
