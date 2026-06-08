import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class AppService {
  getHello(): string {
    return 'Hello World!';
  }
  constructor(private readonly config: ConfigService) {}
  getDatabaseHost(): string {
    return this.config.get<string>('database.host') ?? 'empty'; // typed access
  }
}
