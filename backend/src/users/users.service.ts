import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './entities/user.entity';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { applyDefined } from '../common/utils/apply-defined';

interface CreateUserInput {
  name: string;
  email: string;
  /** Already-hashed password — AuthService hashes it before calling this. */
  password: string;
}

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}

  async create(input: CreateUserInput): Promise<User> {
    const existing = await this.userRepository.findOne({
      where: { email: input.email },
    });
    if (existing) {
      throw new ConflictException(
        `An account with email "${input.email}" already exists`,
      );
    }
    const user = this.userRepository.create(input);
    return this.userRepository.save(user);
  }

  findById(id: number): Promise<User | null> {
    return this.userRepository.findOne({ where: { id } });
  }

  async updateProfile(id: number, dto: UpdateProfileDto): Promise<User> {
    const user = await this.findById(id);
    if (!user) {
      // Shouldn't happen in practice (the id comes from a valid JWT for
      // an account that existed when it was issued), but a deleted-in-
      // the-meantime account is a real enough edge case to handle cleanly.
      throw new NotFoundException(`User with id ${id} was not found`);
    }
    applyDefined(user, dto);
    return this.userRepository.save(user);
  }

  // Login is the one place that legitimately needs the password hash, so
  // it explicitly opts back in with addSelect (the column is `select:
  // false` by default — see User entity).
  findByEmailWithPassword(email: string): Promise<User | null> {
    return this.userRepository
      .createQueryBuilder('user')
      .addSelect('user.password')
      .where('user.email = :email', { email })
      .getOne();
  }
}
