"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthService = void 0;
const common_1 = require("@nestjs/common");
const fs = require("fs");
const path = require("path");
let AuthService = class AuthService {
    constructor() {
        this.usersFilePath = path.join(process.cwd(), 'users.json');
        this.ADMIN_USERNAME = 'admin@FitPlan';
        this.ADMIN_PASSWORD = '123456';
        if (!fs.existsSync(this.usersFilePath)) {
            fs.writeFileSync(this.usersFilePath, '[]', 'utf-8');
        }
    }
    getUsers() {
        try {
            const data = fs.readFileSync(this.usersFilePath, 'utf-8');
            return JSON.parse(data || '[]');
        }
        catch {
            throw new Error('Не удалось прочитать users.json');
        }
    }
    saveUsers(users) {
        fs.writeFileSync(this.usersFilePath, JSON.stringify(users, null, 2), 'utf-8');
    }
    register(username, password) {
        username = username?.trim() || '';
        if (!username || !password) {
            throw new common_1.BadRequestException('Заполни все поля');
        }
        if (username.length < 3) {
            throw new common_1.BadRequestException('Логин минимум 3 символа');
        }
        if (password.length < 6) {
            throw new common_1.BadRequestException('Пароль минимум 6 символов');
        }
        const users = this.getUsers();
        if (users.some(u => u.username.toLowerCase() === username.toLowerCase())) {
            throw new common_1.BadRequestException('Такой логин уже занят');
        }
        const newUser = {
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
    login(username, password) {
        username = username?.trim() || '';
        if (!username || !password) {
            throw new common_1.BadRequestException('Заполни все поля');
        }
        const users = this.getUsers();
        if (username.toLowerCase() === this.ADMIN_USERNAME.toLowerCase() &&
            password === this.ADMIN_PASSWORD) {
            let admin = users.find(u => u.username.toLowerCase() === this.ADMIN_USERNAME.toLowerCase());
            if (!admin) {
                admin = {
                    id: users.length ? Math.max(...users.map(u => u.id)) + 1 : 1,
                    username: this.ADMIN_USERNAME,
                    password: this.ADMIN_PASSWORD,
                    role: 'admin',
                    createdAt: new Date().toISOString().split('T')[0],
                };
                users.push(admin);
            }
            else {
                admin.role = 'admin';
            }
            this.saveUsers(users);
            return admin;
        }
        const user = users.find(u => u.username.toLowerCase() === username.toLowerCase() &&
            u.password === password);
        if (!user) {
            throw new common_1.BadRequestException('Неверный логин или пароль');
        }
        return user;
    }
    getAllUsers() {
        return this.getUsers().map(({ password, ...user }) => user);
    }
    getUserById(id) {
        return this.getUsers().find(u => u.id === id);
    }
    deleteUser(id) {
        const users = this.getUsers();
        const index = users.findIndex(u => u.id === id);
        if (index === -1) {
            throw new common_1.NotFoundException('Пользователь не найден');
        }
        if (users[index].role === 'admin') {
            throw new common_1.BadRequestException('Нельзя удалить администратора');
        }
        users.splice(index, 1);
        this.saveUsers(users);
        return { success: true };
    }
};
exports.AuthService = AuthService;
exports.AuthService = AuthService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [])
], AuthService);
//# sourceMappingURL=auth.service.js.map