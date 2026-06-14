import { ApiProperty } from '@nestjs/swagger';
import { IsInt } from 'class-validator';

export class AssignRoleDto {
  @ApiProperty({ example: 1 })
  @IsInt()
  roleId!: number;
}
