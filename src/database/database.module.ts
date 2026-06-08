import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { SnakeNamingStrategy } from 'typeorm-naming-strategies';

@Module({
  imports: [
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => {
        const dbConfig = {
          type: 'mysql' as const,
          host: config.get<string>('database.host'),
          port: config.get<number>('database.port'),
          database: config.get<string>('database.name'),
          username: config.get<string>('database.user'),
          password: config.get<string>('database.pass'),
          synchronize: config.get<boolean>('database.sync'),
          autoLoadEntities: true,
          //   entities: [__dirname + '/../**/*.entity{.ts,.js}'], // 👈 add this
          logging: config.get<string>('app.env') === 'development',
          namingStrategy: new SnakeNamingStrategy(),
        };

        // console.log('🔍 TypeORM config:', {
        //   host: dbConfig.host,
        //   port: dbConfig.port,
        //   database: dbConfig.database,
        //   username: dbConfig.username,
        //   synchronize: dbConfig.synchronize,
        //   logging: dbConfig.logging,
        // });

        return dbConfig;
      },
    }),
  ],
})
export class DatabaseModule {}
