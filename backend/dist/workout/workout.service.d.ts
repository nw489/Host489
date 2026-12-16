import { Repository } from 'typeorm';
import { Profile } from './entities/profile.entity';
import { WeightHistory } from './entities/weight-history.entity';
import { Workout } from './entities/workout.entity';
import { ExerciseProgress } from './entities/exercise-progress.entity';
export declare class WorkoutService {
    private profileRepo;
    private weightRepo;
    private workoutRepo;
    private progressRepo;
    constructor(profileRepo: Repository<Profile>, weightRepo: Repository<WeightHistory>, workoutRepo: Repository<Workout>, progressRepo: Repository<ExerciseProgress>);
    private makeDailyPlan;
    saveProfile(userId: number, data: any): Promise<{
        success: boolean;
    }>;
    getProfile(userId: number): Promise<{}>;
    getToday(userId: number): Promise<{
        date: string;
        name: string;
        exercises: {
            name: string;
            sets: number;
            reps: number;
            sets_data: any[];
        }[];
        completed: boolean;
    }>;
    saveProgress(userId: number, data: any): Promise<{
        success: boolean;
    }>;
    completeWorkout(userId: number, date: string): Promise<{
        success: boolean;
    }>;
    addWeight(userId: number, weight: number): Promise<{
        success: boolean;
    }>;
    getDashboard(userId: number): Promise<{
        profile: Profile;
        weight_history: WeightHistory[];
        workout_history: {
            completed: boolean;
            id: number;
            userId: number;
            workoutDate: string;
            name: string;
        }[];
        exercise_progress: ExerciseProgress[];
        total_workouts: number;
    }>;
}
