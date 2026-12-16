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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthController = void 0;
const common_1 = require("@nestjs/common");
const auth_service_1 = require("./auth.service");
const auth_guard_1 = require("../guards/auth.guard");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const profile_entity_1 = require("../workout/entities/profile.entity");
const workout_entity_1 = require("../workout/entities/workout.entity");
const weight_history_entity_1 = require("../workout/entities/weight-history.entity");
const exercise_progress_entity_1 = require("../workout/entities/exercise-progress.entity");
let AuthController = class AuthController {
    constructor(authService, profileRepo, workoutRepo, weightRepo, progressRepo) {
        this.authService = authService;
        this.profileRepo = profileRepo;
        this.workoutRepo = workoutRepo;
        this.weightRepo = weightRepo;
        this.progressRepo = progressRepo;
    }
    register(body, session) {
        const user = this.authService.register(body.username, body.password);
        session.userId = user.id;
        session.username = user.username;
        session.role = user.role;
        return { success: true, role: user.role, username: user.username };
    }
    login(body, session) {
        const user = this.authService.login(body.username, body.password);
        session.userId = user.id;
        session.username = user.username;
        session.role = user.role;
        return { success: true, role: user.role, username: user.username };
    }
    logout(session) {
        session.destroy();
        return { success: true };
    }
    me(session) {
        if (!session.userId) {
            return { authenticated: false };
        }
        return {
            authenticated: true,
            username: session.username,
            role: session.role || 'user',
        };
    }
    checkAdmin(session) {
        if (session.role !== 'admin') {
            throw new common_1.ForbiddenException('Доступ только для администратора');
        }
    }
    async getAllUsers(session) {
        this.checkAdmin(session);
        const users = this.authService.getAllUsers();
        const result = [];
        for (const u of users) {
            const profile = await this.profileRepo.findOne({ where: { userId: u.id } });
            const totalWorkouts = await this.workoutRepo.count({
                where: { userId: u.id, completed: 1 },
            });
            const weights = await this.weightRepo.find({
                where: { userId: u.id },
                order: { recordDate: 'DESC', id: 'DESC' },
                take: 1,
            });
            result.push({
                id: u.id,
                username: u.username,
                role: u.role,
                createdAt: u.createdAt,
                profile: profile || null,
                totalWorkouts,
                currentWeight: weights.length ? weights[0].weight : profile ? profile.weight : null,
            });
        }
        return result;
    }
    async getUserDetail(id, session) {
        this.checkAdmin(session);
        const userId = Number(id);
        const user = this.authService.getUserById(userId);
        if (!user)
            throw new common_1.ForbiddenException('Пользователь не найден');
        const profile = await this.profileRepo.findOne({ where: { userId } });
        const totalWorkouts = await this.workoutRepo.count({
            where: { userId, completed: 1 },
        });
        const weights = await this.weightRepo.find({
            where: { userId },
            order: { recordDate: 'ASC', id: 'ASC' },
        });
        const workouts = await this.workoutRepo.find({
            where: { userId },
            order: { workoutDate: 'DESC' },
            take: 10,
        });
        return {
            id: user.id,
            username: user.username,
            role: user.role,
            createdAt: user.createdAt,
            profile: profile || null,
            totalWorkouts,
            weight_history: weights,
            workout_history: workouts,
        };
    }
    async updateUserProfile(id, body, session) {
        this.checkAdmin(session);
        const userId = Number(id);
        const user = this.authService.getUserById(userId);
        if (!user)
            throw new common_1.ForbiddenException('Пользователь не найден');
        let profile = await this.profileRepo.findOne({ where: { userId } });
        if (!profile) {
            profile = this.profileRepo.create({ id: userId, userId });
        }
        const { age, gender, height, weight, goal, level } = body;
        if (age !== undefined)
            profile.age = Number(age);
        if (gender !== undefined)
            profile.gender = gender;
        if (height !== undefined)
            profile.height = Number(height);
        if (weight !== undefined)
            profile.weight = Number(weight);
        if (goal !== undefined)
            profile.goal = goal;
        if (level !== undefined)
            profile.level = level;
        await this.profileRepo.save(profile);
        return { success: true, profile };
    }
    async deleteUser(id, session) {
        this.checkAdmin(session);
        const userId = Number(id);
        this.authService.deleteUser(userId);
        await this.profileRepo.delete({ userId });
        await this.workoutRepo.delete({ userId });
        await this.weightRepo.delete({ userId });
        await this.progressRepo.delete({ userId });
        return { success: true };
    }
    async resetProgress(id, session) {
        this.checkAdmin(session);
        const userId = Number(id);
        await this.workoutRepo.delete({ userId });
        await this.weightRepo.delete({ userId });
        await this.progressRepo.delete({ userId });
        return { success: true };
    }
};
exports.AuthController = AuthController;
__decorate([
    (0, common_1.Post)('register'),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Session)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", void 0)
], AuthController.prototype, "register", null);
__decorate([
    (0, common_1.Post)('login'),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Session)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", void 0)
], AuthController.prototype, "login", null);
__decorate([
    (0, common_1.Post)('logout'),
    __param(0, (0, common_1.Session)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], AuthController.prototype, "logout", null);
__decorate([
    (0, common_1.Get)('me'),
    __param(0, (0, common_1.Session)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], AuthController.prototype, "me", null);
__decorate([
    (0, common_1.Get)('admin/users'),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard),
    __param(0, (0, common_1.Session)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "getAllUsers", null);
__decorate([
    (0, common_1.Get)('admin/users/:id'),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Session)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "getUserDetail", null);
__decorate([
    (0, common_1.Patch)('admin/users/:id/profile'),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.Session)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "updateUserProfile", null);
__decorate([
    (0, common_1.Delete)('admin/users/:id'),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Session)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "deleteUser", null);
__decorate([
    (0, common_1.Post)('admin/users/:id/reset-progress'),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Session)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "resetProgress", null);
exports.AuthController = AuthController = __decorate([
    (0, common_1.Controller)('api'),
    __param(1, (0, typeorm_1.InjectRepository)(profile_entity_1.Profile)),
    __param(2, (0, typeorm_1.InjectRepository)(workout_entity_1.Workout)),
    __param(3, (0, typeorm_1.InjectRepository)(weight_history_entity_1.WeightHistory)),
    __param(4, (0, typeorm_1.InjectRepository)(exercise_progress_entity_1.ExerciseProgress)),
    __metadata("design:paramtypes", [auth_service_1.AuthService,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository])
], AuthController);
//# sourceMappingURL=auth.controller.js.map