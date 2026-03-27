import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';

import { UserEntity } from './user.entity';

@Injectable()
export class UsersService {

  constructor(
    @InjectRepository(UserEntity)
    private repo: Repository<UserEntity>,
  ) {}

  async findByUsername(username: string) {
    return this.repo.findOne({
      where: { username }
    });
  }

  async ensureAdmin() {
    const admin = await this.repo.findOne({
      where: { username: 'admin' }
    });

    if (admin) return;

    const passwordHash = await bcrypt.hash('Admin123!', 10);

    const user = this.repo.create({
      username: 'admin',
      passwordHash,
      role: 'ADMIN',
      isActive: true,
    });

    await this.repo.save(user);

    console.log('ADMIN creato -> admin / Admin123!');
  }

}