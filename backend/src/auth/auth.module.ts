
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';

import { Profile } from '../workout/entities/profile.entity';
import { Workout } from '../workout/entities/workout.entity';
import { WeightHistory } from '../workout/entities/weight-history.entity';
import { ExerciseProgress } from '../workout/entities/exercise-progress.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Profile,
      Workout,
      WeightHistory,
      ExerciseProgress,
    ]),
  ],
  controllers: [AuthController],
  providers: [AuthService],
  exports: [AuthService],
})
export class AuthModule {}
