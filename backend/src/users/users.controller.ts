import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { UsersService } from './users.service';
import { AddressesService } from './addresses.service';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { CreateAddressDto } from './dto/create-address.dto';
import { UpdateAddressDto } from './dto/update-address.dto';
import { User } from './entities/user.entity';
import { Address } from './entities/address.entity';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

// Everything here is "my own account" — there's no admin-facing user
// management yet, so every route just acts on the authenticated user.
@ApiTags('users')
@ApiBearerAuth('access-token')
@UseGuards(JwtAuthGuard)
@Controller('users/me')
export class UsersController {
  constructor(
    private readonly usersService: UsersService,
    private readonly addressesService: AddressesService,
  ) {}

  @Get()
  @ApiOperation({ summary: 'Get your own profile' })
  @ApiResponse({ status: 200, type: User })
  getProfile(@CurrentUser() user: User): User {
    return user;
  }

  @Patch()
  @ApiOperation({ summary: 'Update your name and/or phone number' })
  @ApiResponse({ status: 200, type: User })
  @ApiResponse({ status: 400, description: 'Validation failed' })
  updateProfile(
    @CurrentUser() user: User,
    @Body() dto: UpdateProfileDto,
  ): Promise<User> {
    return this.usersService.updateProfile(user.id, dto);
  }

  @Get('addresses')
  @ApiOperation({ summary: 'List your saved delivery addresses' })
  @ApiResponse({ status: 200, type: [Address] })
  listAddresses(@CurrentUser() user: User): Promise<Address[]> {
    return this.addressesService.findAllForUser(user.id);
  }

  @Post('addresses')
  @ApiOperation({ summary: 'Save a new delivery address' })
  @ApiResponse({ status: 201, type: Address })
  @ApiResponse({ status: 400, description: 'Validation failed' })
  createAddress(
    @CurrentUser() user: User,
    @Body() dto: CreateAddressDto,
  ): Promise<Address> {
    return this.addressesService.create(user.id, dto);
  }

  @Patch('addresses/:id')
  @ApiOperation({ summary: 'Update one of your saved addresses' })
  @ApiResponse({ status: 200, type: Address })
  @ApiResponse({ status: 404, description: 'Address not found' })
  updateAddress(
    @CurrentUser() user: User,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateAddressDto,
  ): Promise<Address> {
    return this.addressesService.update(user.id, id, dto);
  }

  @Delete('addresses/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete one of your saved addresses' })
  @ApiResponse({ status: 204, description: 'Address deleted' })
  @ApiResponse({ status: 404, description: 'Address not found' })
  removeAddress(
    @CurrentUser() user: User,
    @Param('id', ParseIntPipe) id: number,
  ): Promise<void> {
    return this.addressesService.remove(user.id, id);
  }
}
