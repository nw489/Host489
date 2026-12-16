import { WorkoutService } from './workout.service';
export declare class WorkoutController {
    private readonly workoutService;
    constructor(workoutService: WorkoutService);
    getProfile(session: any): Promise<{}>;
    saveProfile(session: any, body: any): Promise<{
        success: boolean;
    }>;
    getToday(session: any): Promise<{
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
    saveProgress(session: any, body: any): Promise<{
        success: boolean;
    }>;
    completeWorkout(session: any, body: {
        date: string;
    }): Promise<{
        success: boolean;
    }>;
    addWeight(session: any, body: {
        weight: number;
    }): Promise<{
        success: boolean;
    }>;
    getDashboard(session: any): Promise<{
        profile: import("./entities/profile.entity").Profile;
        weight_history: import("./entities/weight-history.entity").WeightHistory[];
        workout_history: {
            completed: boolean;
            id: number;
            userId: number;
            workoutDate: string;
            name: string;
        }[];
        exercise_progress: import("./entities/exercise-progress.entity").ExerciseProgress[];
        total_workouts: number;
    }>;
}
