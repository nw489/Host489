import {
  Controller,
  Post,
  Body,
  Session,
  Get,
  UseGuards,
  ForbiddenException,
  Param,
  Delete,
  Patch,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthGuard } from '../guards/auth.guard';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Profile } from '../workout/entities/profile.entity';
import { Workout } from '../workout/entities/workout.entity';
import { WeightHistory } from '../workout/entities/weight-history.entity';
import { ExerciseProgress } from '../workout/entities/exercise-progress.entity';

@Controller('api')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    @InjectRepository(Profile) private profileRepo: Repository<Profile>,
    @InjectRepository(Workout) private workoutRepo: Repository<Workout>,
    @InjectRepository(WeightHistory) private weightRepo: Repository<WeightHistory>,
    @InjectRepository(ExerciseProgress) private progressRepo: Repository<ExerciseProgress>,
  ) {}

  @Post('register')
  async register(
    @Body() body: { username: string; password: string },
    @Session() session: any,
  ) {
    const user = this.authService.register(body.username, body.password);
    session.userId = user.id;
    session.username = user.username;
    session.role = user.role;

    await new Promise<void>((resolve, reject) => {
      session.save((err: any) => (err ? reject(err) : resolve()));
    });

    return { success: true, role: user.role, username: user.username };
  }

  @Post('login')
  async login(
    @Body() body: { username: string; password: string },
    @Session() session: any,
  ) {
    const user = this.authService.login(body.username, body.password);
    session.userId = user.id;
    session.username = user.username;
    session.role = user.role;

    await new Promise<void>((resolve, reject) => {
      session.save((err: any) => (err ? reject(err) : resolve()));
    });

    return { success: true, role: user.role, username: user.username };
  }

  @Post('logout')
  logout(@Session() session: any) {
    session.destroy();
    return { success: true };
  }

  @Get('me')
  me(@Session() session: any) {
    if (!session.userId) {
      return { authenticated: false };
    }
    return {
      authenticated: true,
      username: session.username,
      role: session.role || 'user',
    };
  }

  private checkAdmin(session: any) {
    if (session.role !== 'admin') {
      throw new ForbiddenException('Доступ только для администратора');
    }
  }

  @Get('admin/users')
  @UseGuards(AuthGuard)
  async getAllUsers(@Session() session: any) {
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

  @Get('admin/users/:id')
  @UseGuards(AuthGuard)
  async getUserDetail(@Param('id') id: string, @Session() session: any) {
    this.checkAdmin(session);

    const userId = Number(id);
    const user = this.authService.getUserById(userId);
    if (!user) throw new ForbiddenException('Пользователь не найден');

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

  @Patch('admin/users/:id/profile')
  @UseGuards(AuthGuard)
  async updateUserProfile(
    @Param('id') id: string,
    @Body() body: any,
    @Session() session: any,
  ) {
    this.checkAdmin(session);

    const userId = Number(id);
    const user = this.authService.getUserById(userId);
    if (!user) throw new ForbiddenException('Пользователь не найден');

    let profile = await this.profileRepo.findOne({ where: { userId } });
    if (!profile) {
      profile = this.profileRepo.create({ id: userId, userId });
    }

    const { age, gender, height, weight, goal, level } = body;
    if (age !== undefined) profile.age = Number(age);
    if (gender !== undefined) profile.gender = gender;
    if (height !== undefined) profile.height = Number(height);
    if (weight !== undefined) profile.weight = Number(weight);
    if (goal !== undefined) profile.goal = goal;
    if (level !== undefined) profile.level = level;

    await this.profileRepo.save(profile);

    return { success: true, profile };
  }

  @Delete('admin/users/:id')
  @UseGuards(AuthGuard)
  async deleteUser(@Param('id') id: string, @Session() session: any) {
    this.checkAdmin(session);

    const userId = Number(id);
    this.authService.deleteUser(userId);

    await this.profileRepo.delete({ userId });
    await this.workoutRepo.delete({ userId });
    await this.weightRepo.delete({ userId });
    await this.progressRepo.delete({ userId });

    return { success: true };
  }

  @Post('admin/users/:id/reset-progress')
  @UseGuards(AuthGuard)
  async resetProgress(@Param('id') id: string, @Session() session: any) {
    this.checkAdmin(session);

    const userId = Number(id);
    await this.workoutRepo.delete({ userId });
    await this.weightRepo.delete({ userId });
    await this.progressRepo.delete({ userId });

    return { success: true };
  }
}
