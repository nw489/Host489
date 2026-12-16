import { Entity, Column, PrimaryGeneratedColumn, Unique } from 'typeorm';

@Entity('exercise_progress')
@Unique(['userId', 'workoutDate', 'exerciseIndex', 'setIndex'])
export class ExerciseProgress {
    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    userId: number;

    @Column()
    workoutDate: string;

    @Column()
    exerciseIndex: number;

    @Column()
    exerciseName: string;

    @Column()
    setIndex: number;

    @Column('real', { nullable: true })
    weight: number;

    @Column({ nullable: true })
    reps: number;

    @Column({ default: 0 })
    done: number;
}