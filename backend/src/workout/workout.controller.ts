import { Controller, Get, Post, Body, Session, UseGuards } from '@nestjs/common';
import { WorkoutService } from './workout.service';
import { AuthGuard } from '../guards/auth.guard';

@Controller('api')
@UseGuards(AuthGuard)
export class WorkoutController {
    constructor(private readonly workoutService: WorkoutService) {}

    @Get('profile')
    getProfile(@Session() session: any) {
        return this.workoutService.getProfile(session.userId);
    }

    @Post('profile')
    saveProfile(@Session() session: any, @Body() body: any) {
        return this.workoutService.saveProfile(session.userId, body);
    }

    @Get('today')
    getToday(@Session() session: any) {
        return this.workoutService.getToday(session.userId);
    }

    @Post('progress')
    saveProgress(@Session() session: any, @Body() body: any) {
        return this.workoutService.saveProgress(session.userId, body);
    }

    @Post('complete')
    completeWorkout(@Session() session: any, @Body() body: { date: string }) {
        return this.workoutService.completeWorkout(session.userId, body.date);
    }

    @Post('weight')
    addWeight(@Session() session: any, @Body() body: { weight: number }) {
        return this.workoutService.addWeight(session.userId, body.weight);
    }

    @Get('dashboard')
    getDashboard(@Session() session: any) {
        return this.workoutService.getDashboard(session.userId);
    }
}