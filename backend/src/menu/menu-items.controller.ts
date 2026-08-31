import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Post,
  Put,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { MenuItemsService } from './menu-items.service';
import { CreateMenuItemDto } from './dto/create-menu-item.dto';
import { UpdateMenuItemDto } from './dto/update-menu-item.dto';
import { QueryMenuItemDto } from './dto/query-menu-item.dto';
import { PaginatedMenuItemsResponse } from './dto/paginated-menu-items.response';
import { MenuItem } from './entities/menu-item.entity';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../users/entities/user.entity';

@ApiTags('menu')
@Controller('menu')
export class MenuItemsController {
  constructor(private readonly menuItemsService: MenuItemsService) {}

  @Get()
  @ApiOperation({
    summary: 'List menu items, optionally filtered by category and paginated',
  })
  @ApiResponse({ status: 200, type: PaginatedMenuItemsResponse })
  findAll(
    @Query() query: QueryMenuItemDto,
  ): Promise<PaginatedMenuItemsResponse> {
    return this.menuItemsService.findAll(query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a single menu item by id' })
  @ApiResponse({ status: 200, type: MenuItem })
  @ApiResponse({ status: 404, description: 'Menu item not found' })
  findOne(@Param('id', ParseIntPipe) id: number): Promise<MenuItem> {
    return this.menuItemsService.findOne(id);
  }

  // JwtAuthGuard checks the token is valid and sets request.user; RolesGuard
  // then checks that user's role against @Roles(). Order matters here.
  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Create a menu item (admin only)' })
  @ApiResponse({ status: 201, type: MenuItem })
  @ApiResponse({ status: 400, description: 'Validation failed' })
  @ApiResponse({ status: 401, description: 'Missing or invalid token' })
  @ApiResponse({ status: 403, description: 'Logged in but not an admin' })
  @ApiResponse({
    status: 404,
    description: 'Referenced category does not exist',
  })
  create(@Body() dto: CreateMenuItemDto): Promise<MenuItem> {
    return this.menuItemsService.create(dto);
  }

  @Put(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Update a menu item (admin only)' })
  @ApiResponse({ status: 200, type: MenuItem })
  @ApiResponse({ status: 401, description: 'Missing or invalid token' })
  @ApiResponse({ status: 403, description: 'Logged in but not an admin' })
  @ApiResponse({ status: 404, description: 'Menu item or category not found' })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateMenuItemDto,
  ): Promise<MenuItem> {
    return this.menuItemsService.update(id, dto);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth('access-token')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete a menu item (admin only)' })
  @ApiResponse({ status: 204, description: 'Menu item deleted' })
  @ApiResponse({ status: 401, description: 'Missing or invalid token' })
  @ApiResponse({ status: 403, description: 'Logged in but not an admin' })
  @ApiResponse({ status: 404, description: 'Menu item not found' })
  remove(@Param('id', ParseIntPipe) id: number): Promise<void> {
    return this.menuItemsService.remove(id);
  }
}
