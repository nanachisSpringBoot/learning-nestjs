import { ApiProperty } from '@nestjs/swagger';
import { IsIn, IsNotEmpty, IsString } from 'class-validator';

export class CreatePermissionDto {
  @ApiProperty({ example: 'List Users' })
  @IsNotEmpty()
  @IsString()
  name!: string;

  @ApiProperty({ example: 'GET', enum: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'] })
  @IsIn(['GET', 'POST', 'PUT', 'PATCH', 'DELETE'])
  method!: string;

  @ApiProperty({ example: '/api/v1/users' })
  @IsNotEmpty()
  @IsString()
  path!: string;
}
