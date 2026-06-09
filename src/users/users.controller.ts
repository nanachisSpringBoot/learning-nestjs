import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  ParseIntPipe,
  HttpCode,
  HttpStatus,
  Query,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiParam,
  ApiQuery,
} from '@nestjs/swagger';
import { UsersService } from './users.service';
import { CreateUserDto } from './dto/request/create-user.dto';
// import { UpdateUserDto } from './dto/request/update-user.dto';
import { UserResponseDto } from './dto/response/user-response.dto';
import { ApiResponse as AppApiResponse } from 'src/common/response/api-response';
import { PaginationDto } from 'src/common/dto/pagination.dto';
import { PaginatedResponse } from 'src/common/response/paginated-response';
import { UserQueryDto } from './dto/request/user-query.dto';

@ApiTags('Users') // groups endpoints under "Users" in Swagger
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Create a new user' })
  @ApiResponse({
    status: 201,
    description: 'User created successfully',
    type: UserResponseDto,
  })
  @ApiResponse({ status: 409, description: 'Email already in use' })
  create(@Body() dto: CreateUserDto): Promise<AppApiResponse<UserResponseDto>> {
    return this.usersService.create(dto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all users with pagination' })
  @ApiResponse({ status: 200, description: 'Users fetched successfully' })
  @ApiQuery({
    name: 'page',
    required: false,
    type: Number,
    example: 1,
    description: 'Page number',
  })
  @ApiQuery({
    name: 'limit',
    required: false,
    type: Number,
    example: 10,
    description: 'Items per page',
  })
  @ApiQuery({
    name: 'name',
    required: false,
    type: String,
    description: 'search by name',
  })
  @ApiQuery({
    name: 'email',
    required: false,
    type: String,
    description: 'search by email',
  })
  findAll(
    @Query() userQueryDto: UserQueryDto,
    @Param('email') email?: string,
  ): Promise<PaginatedResponse<UserResponseDto>> {
    return this.usersService.findAll(userQueryDto, email);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a user by ID' })
  @ApiParam({ name: 'id', type: Number, example: 1 })
  @ApiResponse({
    status: 200,
    description: 'User fetched successfully',
    type: UserResponseDto,
  })
  @ApiResponse({ status: 404, description: 'User not found' })
  findOne(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<AppApiResponse<UserResponseDto>> {
    return this.usersService.findOne(id);
  }

  //   @Put(':id')
  //   @ApiOperation({ summary: 'Update a user by ID' })
  //   @ApiParam({ name: 'id', type: Number, example: 1 })
  //   @ApiResponse({
  //     status: 200,
  //     description: 'User updated successfully',
  //     type: UserResponseDto,
  //   })
  //   @ApiResponse({ status: 404, description: 'User not found' })
  //   update(
  //     @Param('id', ParseIntPipe) id: number,
  //     @Body() dto: UpdateUserDto,
  //   ): Promise<AppApiResponse<UserResponseDto>> {
  //     return this.usersService.update(id, dto);
  //   }

  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Delete a user by ID' })
  @ApiParam({ name: 'id', type: Number, example: 1 })
  @ApiResponse({ status: 200, description: 'User deleted successfully' })
  @ApiResponse({ status: 404, description: 'User not found' })
  remove(@Param('id', ParseIntPipe) id: number): Promise<AppApiResponse<null>> {
    return this.usersService.remove(id);
  }
}
