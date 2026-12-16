import {
  Injectable,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import * as fs from 'fs';
import * as path from 'path';

export interface User {
  id: number;
  username: string;
  password: string;
  role: 'user' | 'admin';
  createdAt: string;
}

@Injectable()
export class AuthService {
  private readonly usersFilePath = path.join(process.cwd(), 'users.json');

  private readonly ADMIN_USERNAME = 'admin@FitPlan';
  private readonly ADMIN_PASSWORD = '123456';

  constructor() {
    if (!fs.existsSync(this.usersFilePath)) {
      fs.writeFileSync(this.usersFilePath, '[]', 'utf-8');
    }
  }

  private getUsers(): User[] {
    try {
      const data = fs.readFileSync(this.usersFilePath, 'utf-8');
      return JSON.parse(data || '[]') as User[];
    } catch {
      throw new Error('Не удалось прочитать users.json');
    }
  }

  private saveUsers(users: User[]): void {
    fs.writeFileSync(
      this.usersFilePath,
      JSON.stringify(users, null, 2),
      'utf-8',
    );
  }

  register(username: string, password: string): User {
    username = username?.trim() || '';

    if (!username || !password) {
      throw new BadRequestException('Заполни все поля');
    }

    if (username.length < 3) {
      throw new BadRequestException('Логин минимум 3 символа');
    }

    if (password.length < 6) {
      throw new BadRequestException('Пароль минимум 6 символов');
    }

    const users = this.getUsers();

    if (
      users.some(
        u => u.username.toLowerCase() === username.toLowerCase(),
      )
    ) {
      throw new BadRequestException('Такой логин уже занят');
    }

    const newUser: User = {
      id: users.length ? Math.max(...users.map(u => u.id)) + 1 : 1,
      username,
      password,
      role: 'user',
      createdAt: new Date().toISOString().split('T')[0],
    };

    users.push(newUser);
    this.saveUsers(users);

    return newUser;
  }

  login(username: string, password: string): User {
    username = username?.trim() || '';

    if (!username || !password) {
      throw new BadRequestException('Заполни все поля');
    }

    const users = this.getUsers();

    if (
      username.toLowerCase() === this.ADMIN_USERNAME.toLowerCase() &&
      password === this.ADMIN_PASSWORD
    ) {
      let admin = users.find(
        u => u.username.toLowerCase() === this.ADMIN_USERNAME.toLowerCase(),
      );

      if (!admin) {
        admin = {
          id: users.length ? Math.max(...users.map(u => u.id)) + 1 : 1,
          username: this.ADMIN_USERNAME,
          password: this.ADMIN_PASSWORD,
          role: 'admin',
          createdAt: new Date().toISOString().split('T')[0],
        };
        users.push(admin);
      } else {
        admin.role = 'admin';
      }

      this.saveUsers(users);
      return admin;
    }

    const user = users.find(
      u =>
        u.username.toLowerCase() === username.toLowerCase() &&
        u.password === password,
    );

    if (!user) {
      throw new BadRequestException('Неверный логин или пароль');
    }

    return user;
  }

  getAllUsers() {
    return this.getUsers().map(({ password, ...user }) => user);
  }

  getUserById(id: number): User | undefined {
    return this.getUsers().find(u => u.id === id);
  }

  deleteUser(id: number) {
    const users = this.getUsers();
    const index = users.findIndex(u => u.id === id);

    if (index === -1) {
      throw new NotFoundException('Пользователь не найден');
    }

    if (users[index].role === 'admin') {
      throw new BadRequestException('Нельзя удалить администратора');
    }

    users.splice(index, 1);
    this.saveUsers(users);

    return { success: true };
  }
}
