import { ConflictException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { isUniqueViolation } from '../common/db-errors';
import { Role } from '../common/enums';
import { UserEntity } from '../database/entities/user.entity';

export type PublicUser = Omit<UserEntity, 'passwordHash'>;

@Injectable()
export class UsersService {
  constructor(@InjectRepository(UserEntity) private readonly users: Repository<UserEntity>) {}

  toPublic(user: UserEntity): PublicUser {
    const { passwordHash: _omit, ...rest } = user;
    return rest;
  }

  findByEmail(email: string): Promise<UserEntity | null> {
    return this.users.findOneBy({ email: email.trim().toLowerCase() });
  }

  findById(id: number): Promise<UserEntity | null> {
    return this.users.findOneBy({ id });
  }

  async createCustomer(data: { fullName: string; email: string; passwordHash: string }): Promise<UserEntity> {
    const email = data.email.trim().toLowerCase();
    try {
      return await this.users.save(
        this.users.create({
          fullName: data.fullName,
          email,
          passwordHash: data.passwordHash,
          role: Role.CUSTOMER,
        }),
      );
    } catch (err) {
      if (isUniqueViolation(err)) throw new ConflictException('Email is already registered');
      throw err;
    }
  }
}
