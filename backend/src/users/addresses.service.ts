import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Address } from './entities/address.entity';
import { CreateAddressDto } from './dto/create-address.dto';
import { UpdateAddressDto } from './dto/update-address.dto';
import { applyDefined } from '../common/utils/apply-defined';

@Injectable()
export class AddressesService {
  constructor(
    @InjectRepository(Address)
    private readonly addressRepository: Repository<Address>,
  ) {}

  findAllForUser(userId: number): Promise<Address[]> {
    return this.addressRepository.find({
      where: { userId },
      order: { isDefault: 'DESC', id: 'ASC' },
    });
  }

  /**
   * Loads an address AND verifies it belongs to `userId` in one step —
   * used both by the addresses endpoints and by OrdersService when
   * resolving a delivery address, so "not yours" and "doesn't exist" are
   * indistinguishable from the outside (a 404 either way, not a 403 that
   * would confirm the id belongs to someone else).
   */
  async findOwned(userId: number, addressId: number): Promise<Address> {
    const address = await this.addressRepository.findOne({
      where: { id: addressId, userId },
    });
    if (!address) {
      throw new NotFoundException(`Address with id ${addressId} was not found`);
    }
    return address;
  }

  async create(userId: number, dto: CreateAddressDto): Promise<Address> {
    if (dto.isDefault) {
      await this.clearExistingDefault(userId);
    }
    const address = this.addressRepository.create({ ...dto, userId });
    return this.addressRepository.save(address);
  }

  async update(
    userId: number,
    addressId: number,
    dto: UpdateAddressDto,
  ): Promise<Address> {
    const address = await this.findOwned(userId, addressId);
    if (dto.isDefault) {
      await this.clearExistingDefault(userId);
    }
    applyDefined(address, dto);
    return this.addressRepository.save(address);
  }

  async remove(userId: number, addressId: number): Promise<void> {
    const address = await this.findOwned(userId, addressId);
    await this.addressRepository.remove(address);
  }

  /** At most one default address per user — unset any existing one first. */
  private async clearExistingDefault(userId: number): Promise<void> {
    await this.addressRepository.update(
      { userId, isDefault: true },
      { isDefault: false },
    );
  }

  /** Renders an address as one line for snapshotting onto an Order. */
  static formatOneLine(address: Address): string {
    const parts = [
      address.building,
      address.floor ? `Floor ${address.floor}` : null,
      address.street,
      address.area,
      address.landmark ? `(near ${address.landmark})` : null,
    ];
    return parts.filter(Boolean).join(', ');
  }
}
