import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './user.entity';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import * as bcrypt from 'bcryptjs';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}

  // Criação de usuário com hash de senha e verificação de email duplicado
  async create(dto: CreateUserDto): Promise<User> {
    const exists = await this.userRepository.findOne({ where: { email: dto.email } });
    if (exists) {
      throw new ConflictException('Email já cadastrado');
    }

    const user = this.userRepository.create({
      name: dto.name,
      email: dto.email,
      passwordHash: bcrypt.hashSync(dto.password, 10),
    });

    return this.userRepository.save(user);
  }

  async findAll(): Promise<User[]> {
    return this.userRepository.find();
  }

  async findOne(id: string): Promise<User> {
    const user = await this.userRepository.findOne({ where: { id } });
    if (!user) throw new NotFoundException('Usuário não encontrado');
    return user;
  }
  
  // Busca flexível por nome e email
  async searchUsers(name?: string, email?: string): Promise<User[]> {
    const query = this.userRepository.createQueryBuilder('user');

    if (name) query.andWhere('user.name LIKE :name', { name: `%${name}%` });
    if (email) query.andWhere('user.email LIKE :email', { email: `%${email}%` });

    return query.getMany();
  }

  async update(id: string, dto: UpdateUserDto): Promise<User> {
    const user = await this.findOne(id);

    // Atualiza senha com hash se fornecida
    if (dto.password) {
      user.passwordHash = bcrypt.hashSync(dto.password, 10);
    }

    // Atualiza outros campos
    if (dto.name !== undefined) user.name = dto.name;
    if (dto.email !== undefined) user.email = dto.email;

    return this.userRepository.save(user);
  }

  async remove(id: string): Promise<void> {
    const user = await this.findOne(id);
    await this.userRepository.remove(user);
  }
}
