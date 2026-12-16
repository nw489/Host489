export interface Profile {
  age: number | null;
  gender: string;
  height: number | null;
  weight: number | null;
  goal: string;
  level: string;
}

export interface AuthState {
  authenticated: boolean;
  role: string | null;
  username?: string | null;
}

export interface AuthResponse {
  success: boolean;
  role: string;
}

export interface ExerciseSet {
  done: boolean;
  weight: number | string;
  reps: number;
}

export interface Exercise {
  name: string;
  sets: number;
  reps: number;
  sets_data: ExerciseSet[];
}

export interface TodayWorkout {
  date: string;
  name: string;
  exercises: Exercise[];
  completed: boolean;
}

export interface WeightRecord {
  id?: number;
  weight: number;
  recordDate: string;
}

export interface WorkoutRecord {
  id?: number;
  workoutDate: string;
  name: string;
  completed: boolean;
}

export interface Dashboard {
  profile: Profile | null;
  weight_history: WeightRecord[];
  workout_history: WorkoutRecord[];
  exercise_progress: any[];
  total_workouts: number;
}

export interface AdminUser {
  id: number;
  username: string;
  role: string;
  createdAt: string;
  totalWorkouts?: number;
  currentWeight?: number;
  profile?: Partial<Profile>;
}
