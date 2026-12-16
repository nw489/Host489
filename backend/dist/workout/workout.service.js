"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.WorkoutService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const profile_entity_1 = require("./entities/profile.entity");
const weight_history_entity_1 = require("./entities/weight-history.entity");
const workout_entity_1 = require("./entities/workout.entity");
const exercise_progress_entity_1 = require("./entities/exercise-progress.entity");
const PLANS = {
    muscle: [
        ["Грудь и трицепс", [["Жим штанги лёжа", 3, 10], ["Жим гантелей под углом", 3, 10], ["Сведение рук в кроссовере", 3, 12], ["Отжимания", 2, 12], ["Разгибание рук на блоке", 3, 12], ["Французский жим", 2, 12]]],
        ["Спина и бицепс", [["Тяга верхнего блока", 3, 10], ["Горизонтальная тяга", 3, 10], ["Тяга гантели одной рукой", 3, 10], ["Гиперэкстензия", 2, 12], ["Подъём штанги на бицепс", 3, 10], ["Молотковые сгибания", 2, 12]]],
        ["Ноги и пресс", [["Приседания", 3, 10], ["Жим ногами", 3, 12], ["Сгибание ног", 3, 12], ["Разгибание ног", 2, 12], ["Подъёмы на носки", 3, 15], ["Скручивания", 3, 15], ["Планка", 3, 30]]],
        ["Восстановление", [["Спокойная ходьба — 15 минут", 1, 1], ["Лёгкая растяжка — 10 минут", 1, 1]]],
        ["Плечи и руки", [["Жим гантелей сидя", 3, 10], ["Подъём гантелей в стороны", 3, 12], ["Обратная бабочка", 3, 12], ["Тяга каната к лицу", 2, 12], ["Сгибание рук на бицепс", 2, 12], ["Разгибание рук на блоке", 2, 12]]],
        ["Ноги и общая подготовка", [["Румынская тяга", 3, 10], ["Болгарские выпады", 2, 10], ["Ягодичный мост", 3, 12], ["Сгибание ног", 3, 12], ["Подъёмы на носки", 3, 15], ["Велотренажёр — 10 минут", 1, 1]]],
        ["День отдыха", [["Прогулка по желанию", 1, 1], ["Восстановление", 1, 1]]],
    ],
    lose: [
        ["Грудь и кардио", [["Жим в тренажёре", 3, 12], ["Жим гантелей", 3, 12], ["Сведение рук", 3, 12], ["Разгибание рук на блоке", 3, 12], ["Планка", 3, 20], ["Дорожка — 12 минут", 1, 1]]],
        ["Спина и бицепс", [["Тяга верхнего блока", 3, 12], ["Горизонтальная тяга", 3, 12], ["Тяга гантели", 2, 12], ["Сгибание рук", 3, 12], ["Гиперэкстензия", 2, 12], ["Велотренажёр — 12 минут", 1, 1]]],
        ["Ноги и пресс", [["Жим ногами", 3, 12], ["Приседания", 3, 12], ["Разгибание ног", 3, 12], ["Сгибание ног", 3, 12], ["Скручивания", 3, 15], ["Планка", 3, 20]]],
        ["Восстановление", [["Спокойная ходьба — 15 минут", 1, 1], ["Лёгкая растяжка", 1, 1]]],
        ["Плечи и руки", [["Жим гантелей сидя", 3, 12], ["Подъём гантелей в стороны", 3, 12], ["Обратная бабочка", 3, 12], ["Подъём гантелей на бицепс", 3, 12], ["Разгибание рук", 3, 12], ["Дорожка — 12 минут", 1, 1]]],
        ["Общая тренировка", [["Румынская тяга", 3, 10], ["Выпады", 2, 10], ["Жим в тренажёре", 3, 12], ["Тяга верхнего блока", 3, 12], ["Пресс", 3, 15], ["Велотренажёр — 12 минут", 1, 1]]],
        ["День отдыха", [["Прогулка", 1, 1], ["Восстановление", 1, 1]]],
    ],
    keep: [
        ["Грудь и трицепс", [["Жим штанги", 3, 10], ["Жим гантелей", 3, 10], ["Сведение рук", 3, 12], ["Отжимания", 2, 10], ["Разгибание рук на блоке", 3, 12], ["Планка", 3, 30]]],
        ["Спина и бицепс", [["Тяга верхнего блока", 3, 10], ["Горизонтальная тяга", 3, 10], ["Тяга гантели", 3, 10], ["Гиперэкстензия", 2, 12], ["Сгибание рук", 3, 12], ["Молотки", 2, 12]]],
        ["Ноги и пресс", [["Приседания", 3, 10], ["Жим ногами", 3, 12], ["Сгибание ног", 3, 12], ["Разгибание ног", 2, 12], ["Подъёмы на носки", 3, 15], ["Скручивания", 3, 15]]],
        ["Восстановление", [["Прогулка — 15 минут", 1, 1], ["Растяжка — 10 минут", 1, 1]]],
        ["Плечи и верх тела", [["Жим гантелей", 3, 10], ["Подъём гантелей в стороны", 3, 12], ["Обратная бабочка", 3, 12], ["Тяга каната к лицу", 2, 12], ["Подъём гантелей на бицепс", 2, 12], ["Французский жим", 2, 12]]],
        ["Ноги и кардио", [["Румынская тяга", 3, 10], ["Болгарские выпады", 2, 10], ["Ягодичный мост", 3, 12], ["Сгибание ног", 3, 12], ["Подъёмы на носки", 3, 15], ["Велотренажёр — 10 минут", 1, 1]]],
        ["День отдыха", [["Отдых", 1, 1], ["Лёгкая прогулка", 1, 1]]],
    ],
};
let WorkoutService = class WorkoutService {
    constructor(profileRepo, weightRepo, workoutRepo, progressRepo) {
        this.profileRepo = profileRepo;
        this.weightRepo = weightRepo;
        this.workoutRepo = workoutRepo;
        this.progressRepo = progressRepo;
    }
    makeDailyPlan(profile, dateStr) {
        const day = (new Date(dateStr).getDay() + 6) % 7;
        const plan = PLANS[profile.goal] || PLANS['keep'];
        const [name, exercises] = plan[day];
        if (name === 'День отдыха') {
            return { name: 'Сегодня отдых', exercises: [] };
        }
        let adaptedExercises = exercises.map(ex => [...ex]);
        if (profile.age > 50) {
            adaptedExercises = adaptedExercises.filter(ex => !ex[0].includes('Приседания') &&
                !ex[0].includes('Выпады') &&
                !ex[0].includes('Прыжки'));
            adaptedExercises.push(['Суставная разминка', 1, 5]);
        }
        if (profile.weight && profile.height) {
            const heightM = profile.height / 100;
            const bmi = profile.weight / (heightM * heightM);
            if (bmi > 30) {
                adaptedExercises.push(['Ходьба на дорожке — 15 минут', 1, 1]);
                adaptedExercises = adaptedExercises.map(ex => {
                    if (ex[0] === 'Приседания')
                        return ['Жим ногами (щадящий)', ex[1], ex[2]];
                    return ex;
                });
            }
        }
        if (profile.gender === 'female') {
            if (name === 'Ноги и пресс' || name === 'Ноги и кардио') {
                adaptedExercises.push(['Ягодичный мост (доп.)', 3, 15]);
                adaptedExercises.push(['Отведение ноги в кроссовере', 3, 15]);
            }
        }
        else if (profile.gender === 'male') {
            if (name === 'Плечи и руки' || name === 'Плечи и верх тела') {
                adaptedExercises.push(['Подъем штанги на бицепс (доп.)', 3, 10]);
            }
        }
        adaptedExercises = adaptedExercises.map(([exName, sets, reps]) => {
            let newSets = sets;
            let newReps = reps;
            if (profile.level === 'beginner') {
                newSets = Math.max(1, sets - 1);
                newReps = Math.max(5, reps - 2);
            }
            else if (profile.level === 'advanced') {
                newSets = sets + 1;
                newReps = reps + 2;
            }
            return [exName, newSets, newReps];
        });
        return { name, exercises: adaptedExercises };
    }
    async saveProfile(userId, data) {
        const { age, gender, height, weight, goal, level } = data;
        if (!age || !gender || !height || !weight || !goal || !level) {
            throw new common_1.BadRequestException('Заполни все поля');
        }
        let profile = await this.profileRepo.findOne({ where: { userId } });
        if (!profile)
            profile = this.profileRepo.create({ id: userId, userId });
        Object.assign(profile, { age, gender, height, weight, goal, level });
        await this.profileRepo.save(profile);
        const today = new Date().toISOString().split('T')[0];
        await this.weightRepo.save(this.weightRepo.create({ userId, weight, recordDate: today }));
        return { success: true };
    }
    async getProfile(userId) {
        return (await this.profileRepo.findOne({ where: { userId } })) || {};
    }
    async getToday(userId) {
        const profile = await this.profileRepo.findOne({ where: { userId } });
        if (!profile)
            throw new common_1.BadRequestException('Сначала создай профиль');
        const today = new Date().toISOString().split('T')[0];
        const plan = this.makeDailyPlan(profile, today);
        let workout = await this.workoutRepo.findOne({
            where: { userId, workoutDate: today },
        });
        if (!workout) {
            workout = this.workoutRepo.create({
                userId,
                workoutDate: today,
                name: plan.name,
                completed: 0,
            });
            await this.workoutRepo.save(workout);
        }
        const savedProgress = await this.progressRepo.find({
            where: { userId, workoutDate: today },
            order: { exerciseIndex: 'ASC', setIndex: 'ASC' },
        });
        const allHistory = await this.progressRepo.find({
            where: { userId },
            order: { workoutDate: 'DESC', id: 'DESC' },
        });
        const result = plan.exercises.map((ex, i) => {
            const exName = ex[0];
            const exSets = ex[1];
            const exReps = ex[2];
            const sets = [];
            for (let j = 0; j < exSets; j++) {
                const saved = savedProgress.find(p => p.exerciseIndex === i && p.setIndex === j);
                const pastRecord = allHistory.find(p => p.exerciseName === exName &&
                    p.workoutDate !== today &&
                    p.weight !== null &&
                    p.weight > 0);
                sets.push({
                    done: saved ? !!saved.done : false,
                    weight: saved ? saved.weight : pastRecord ? pastRecord.weight : '',
                    reps: saved ? saved.reps : exReps,
                });
            }
            return { name: exName, sets: exSets, reps: exReps, sets_data: sets };
        });
        return {
            date: today,
            name: workout.name,
            exercises: result,
            completed: !!workout.completed,
        };
    }
    async saveProgress(userId, data) {
        const { date, exercises } = data;
        if (!date)
            throw new common_1.BadRequestException('Некорректная дата');
        for (let i = 0; i < exercises.length; i++) {
            const ex = exercises[i];
            for (let j = 0; j < ex.sets_data.length; j++) {
                const set = ex.sets_data[j];
                let progress = await this.progressRepo.findOne({
                    where: { userId, workoutDate: date, exerciseIndex: i, setIndex: j },
                });
                if (!progress) {
                    progress = this.progressRepo.create({
                        userId,
                        workoutDate: date,
                        exerciseIndex: i,
                        exerciseName: ex.name,
                        setIndex: j,
                    });
                }
                progress.weight =
                    set.weight !== '' && set.weight !== null ? Number(set.weight) : null;
                progress.reps =
                    set.reps !== '' && set.reps !== null ? Number(set.reps) : null;
                progress.done = set.done ? 1 : 0;
                await this.progressRepo.save(progress);
            }
        }
        return { success: true };
    }
    async completeWorkout(userId, date) {
        const workout = await this.workoutRepo.findOne({
            where: { userId, workoutDate: date },
        });
        if (!workout)
            throw new common_1.NotFoundException('Тренировка не найдена');
        const exercises = await this.progressRepo.find({
            where: { userId, workoutDate: date },
        });
        if (!exercises.length || !exercises.every(e => e.done)) {
            throw new common_1.BadRequestException('Выполни все подходы');
        }
        workout.completed = 1;
        await this.workoutRepo.save(workout);
        return { success: true };
    }
    async addWeight(userId, weight) {
        if (!weight || weight < 25 || weight > 300) {
            throw new common_1.BadRequestException('Вес должен быть от 25 до 300 кг');
        }
        const today = new Date().toISOString().split('T')[0];
        await this.weightRepo.save(this.weightRepo.create({ userId, weight, recordDate: today }));
        await this.profileRepo.update({ userId }, { weight });
        return { success: true };
    }
    async getDashboard(userId) {
        const profile = await this.profileRepo.findOne({ where: { userId } });
        const weights = await this.weightRepo.find({
            where: { userId },
            order: { recordDate: 'ASC', id: 'ASC' },
        });
        const workouts = await this.workoutRepo.find({
            where: { userId },
            order: { workoutDate: 'DESC' },
        });
        const progress = await this.progressRepo.find({
            where: { userId },
            order: { workoutDate: 'DESC', exerciseIndex: 'ASC', setIndex: 'ASC' },
        });
        const total = await this.workoutRepo.count({
            where: { userId, completed: 1 },
        });
        return {
            profile: profile || null,
            weight_history: weights,
            workout_history: workouts.map(w => ({ ...w, completed: !!w.completed })),
            exercise_progress: progress,
            total_workouts: total,
        };
    }
};
exports.WorkoutService = WorkoutService;
exports.WorkoutService = WorkoutService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(profile_entity_1.Profile)),
    __param(1, (0, typeorm_1.InjectRepository)(weight_history_entity_1.WeightHistory)),
    __param(2, (0, typeorm_1.InjectRepository)(workout_entity_1.Workout)),
    __param(3, (0, typeorm_1.InjectRepository)(exercise_progress_entity_1.ExerciseProgress)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository])
], WorkoutService);
//# sourceMappingURL=workout.service.js.map