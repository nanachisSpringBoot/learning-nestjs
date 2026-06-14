import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Request } from 'express';
import { Repository } from 'typeorm';
import { User } from 'src/database/entities/user.entity';

interface AuthenticatedUser {
  id: number;
  email: string;
}

@Injectable()
export class PermissionsGuard implements CanActivate {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest<Request>();
    const authUser = req.user as AuthenticatedUser | undefined;
    if (!authUser) return false;

    const method = req.method.toUpperCase();
    const routePath = (req.route as { path?: string } | undefined)?.path;
    if (!routePath) return false;

    const user = await this.userRepository.findOne({
      where: { id: authUser.id },
      relations: { role: { permissions: true } },
    });

    if (!user?.role) return false;

    return user.role.permissions.some(
      (p) => p.method.toUpperCase() === method && p.path === routePath,
    );
  }
}
