
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from './auth/auth.module';
import { WorkoutModule } from './workout/workout.module';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'sqlite',
      database: 'fitplan.db',
      autoLoadEntities: true,
      synchronize: true,
    }),

    AuthModule,
    WorkoutModule,
  ],
})
export class AppModule {}
