import { Injectable } from '@nestjs/common';
import { User } from './entities/user.entity';

@Injectable()
export class UsersService {
  private users: User[] = [];
  private idCounter = 1;

  create(userData: Omit<User, 'id' | 'createdAt'>): User {
    const newUser: User = {
      id: String(this.idCounter++),
      ...userData,
      createdAt: new Date(),
    };
    this.users.push(newUser);
    return newUser;
  }

  findByEmail(email: string): User | undefined {
    return this.users.find(user => user.email === email);
  }

  findById(id: number): User | undefined {
    return this.users.find(user => user.id === String(id));
  }

  findAll(): Omit<User, 'password'>[] {
    return this.users.map(user => ({
      id: user.id,
      name: user.name,
      email: user.email,
      createdAt: user.createdAt,
    }));
  }
}