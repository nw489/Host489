import { AuthService } from './auth.service';
import { Repository } from 'typeorm';
import { Profile } from '../workout/entities/profile.entity';
import { Workout } from '../workout/entities/workout.entity';
import { WeightHistory } from '../workout/entities/weight-history.entity';
import { ExerciseProgress } from '../workout/entities/exercise-progress.entity';
export declare class AuthController {
    private readonly authService;
    private profileRepo;
    private workoutRepo;
    private weightRepo;
    private progressRepo;
    constructor(authService: AuthService, profileRepo: Repository<Profile>, workoutRepo: Repository<Workout>, weightRepo: Repository<WeightHistory>, progressRepo: Repository<ExerciseProgress>);
    register(body: {
        username: string;
        password: string;
    }, session: any): {
        success: boolean;
        role: "user" | "admin";
        username: string;
    };
    login(body: {
        username: string;
        password: string;
    }, session: any): {
        success: boolean;
        role: "user" | "admin";
        username: string;
    };
    logout(session: any): {
        success: boolean;
    };
    me(session: any): {
        authenticated: boolean;
        username?: undefined;
        role?: undefined;
    } | {
        authenticated: boolean;
        username: any;
        role: any;
    };
    private checkAdmin;
    getAllUsers(session: any): Promise<any[]>;
    getUserDetail(id: string, session: any): Promise<{
        id: number;
        username: string;
        role: "user" | "admin";
        createdAt: string;
        profile: Profile;
        totalWorkouts: number;
        weight_history: WeightHistory[];
        workout_history: Workout[];
    }>;
    updateUserProfile(id: string, body: any, session: any): Promise<{
        success: boolean;
        profile: Profile;
    }>;
    deleteUser(id: string, session: any): Promise<{
        success: boolean;
    }>;
    resetProgress(id: string, session: any): Promise<{
        success: boolean;
    }>;
}
