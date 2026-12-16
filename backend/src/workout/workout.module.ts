
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { WorkoutController } from './workout.controller';
import { WorkoutService } from './workout.service';

import { Profile } from './entities/profile.entity';
import { WeightHistory } from './entities/weight-history.entity';
import { Workout } from './entities/workout.entity';
import { ExerciseProgress } from './entities/exercise-progress.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Profile,
      WeightHistory,
      Workout,
      ExerciseProgress,
    ]),
  ],
  controllers: [WorkoutController],
  providers: [WorkoutService],
})
export class WorkoutModule {}
