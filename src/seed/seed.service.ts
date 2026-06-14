import { Injectable, Logger } from '@nestjs/common';
import { HttpAdapterHost } from '@nestjs/core';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { User } from 'src/database/entities/user.entity';
import { Role } from 'src/database/entities/role.entity';
import { Permission } from 'src/database/entities/permission.entity';

interface RouteEntry {
  method: string;
  path: string;
}

interface ExpressLayer {
  route?: {
    path: string;
    methods: Record<string, boolean>;
  };
  handle?: { stack: ExpressLayer[] };
}

@Injectable()
export class SeedService {
  private readonly logger = new Logger(SeedService.name);

  constructor(
    @InjectRepository(User) private readonly userRepo: Repository<User>,
    @InjectRepository(Role) private readonly roleRepo: Repository<Role>,
    @InjectRepository(Permission) private readonly permRepo: Repository<Permission>,
    private readonly httpAdapterHost: HttpAdapterHost,
    private readonly config: ConfigService,
  ) {}

  async seed(): Promise<void> {
    try {
      const routes = this.extractRoutes();
      this.logger.log(`Found ${routes.length} routes to seed as permissions`);

      const permissions = await this.upsertPermissions(routes);
      const role = await this.upsertRole(permissions);

      const email = this.config.get<string>('SUPERADMIN_EMAIL')!;
      const existing = await this.userRepo.findOne({ where: { email } });
      if (!existing) {
        await this.createSuperadmin(role);
        this.logger.log(`Superadmin seeded — ${email}`);
      }
    } catch (err) {
      this.logger.error('Seed failed', err);
    }
  }

  private extractRoutes(): RouteEntry[] {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const app = this.httpAdapterHost.httpAdapter.getInstance() as any;
    const rootStack: ExpressLayer[] = app._router?.stack ?? app.router?.stack ?? [];

    this.logger.debug(`Router stack length: ${rootStack.length}`);

    const routes: RouteEntry[] = [];
    const seen = new Set<string>();

    const walk = (stack: ExpressLayer[]) => {
      for (const layer of stack) {
        if (layer.route) {
          const path = layer.route.path;
          this.logger.debug(`Found route: ${path}`);
          if (typeof path === 'string' && path.startsWith('/api/v1/')) {
            for (const method of Object.keys(layer.route.methods)) {
              if (layer.route.methods[method]) {
                const key = `${method.toUpperCase()}:${path}`;
                if (!seen.has(key)) {
                  seen.add(key);
                  routes.push({ method: method.toUpperCase(), path });
                }
              }
            }
          }
        } else {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          const subStack = (layer.handle as any)?.stack;
          if (Array.isArray(subStack)) walk(subStack);
        }
      }
    };

    walk(rootStack);

    return routes;
  }

  private async upsertPermissions(routes: RouteEntry[]): Promise<Permission[]> {
    const permissions: Permission[] = [];
    for (const { method, path } of routes) {
      let perm = await this.permRepo.findOne({ where: { method, path } });
      if (!perm) {
        perm = this.permRepo.create({ name: `${method} ${path}`, method, path });
        perm = await this.permRepo.save(perm);
      }
      permissions.push(perm);
    }
    return permissions;
  }

  private async upsertRole(permissions: Permission[]): Promise<Role> {
    let role = await this.roleRepo.findOne({ where: { name: 'superadmin' } });
    if (!role) {
      role = this.roleRepo.create({ name: 'superadmin', permissions });
    } else {
      role.permissions = permissions;
    }
    return this.roleRepo.save(role);
  }

  private async createSuperadmin(role: Role): Promise<void> {
    const email = this.config.get<string>('SUPERADMIN_EMAIL')!;
    const password = this.config.get<string>('SUPERADMIN_PASSWORD')!;
    const hashed = await bcrypt.hash(password, 10);
    const user = this.userRepo.create({ name: 'Superadmin', email, password: hashed, role });
    await this.userRepo.save(user);
  }
}
