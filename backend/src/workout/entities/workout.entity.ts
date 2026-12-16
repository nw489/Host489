import { Entity, Column, PrimaryGeneratedColumn, Unique } from 'typeorm';

@Entity('workouts')
@Unique(['userId', 'workoutDate'])
export class Workout {
    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    userId: number;

    @Column()
    workoutDate: string;

    @Column()
    name: string;

    @Column({ default: 0 })
    completed: number;
}