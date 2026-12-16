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
Object.defineProperty(exports, "__esModule", { value: true });
exports.ExerciseProgress = void 0;
const typeorm_1 = require("typeorm");
let ExerciseProgress = class ExerciseProgress {
};
exports.ExerciseProgress = ExerciseProgress;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)(),
    __metadata("design:type", Number)
], ExerciseProgress.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)(),
    __metadata("design:type", Number)
], ExerciseProgress.prototype, "userId", void 0);
__decorate([
    (0, typeorm_1.Column)(),
    __metadata("design:type", String)
], ExerciseProgress.prototype, "workoutDate", void 0);
__decorate([
    (0, typeorm_1.Column)(),
    __metadata("design:type", Number)
], ExerciseProgress.prototype, "exerciseIndex", void 0);
__decorate([
    (0, typeorm_1.Column)(),
    __metadata("design:type", String)
], ExerciseProgress.prototype, "exerciseName", void 0);
__decorate([
    (0, typeorm_1.Column)(),
    __metadata("design:type", Number)
], ExerciseProgress.prototype, "setIndex", void 0);
__decorate([
    (0, typeorm_1.Column)('real', { nullable: true }),
    __metadata("design:type", Number)
], ExerciseProgress.prototype, "weight", void 0);
__decorate([
    (0, typeorm_1.Column)({ nullable: true }),
    __metadata("design:type", Number)
], ExerciseProgress.prototype, "reps", void 0);
__decorate([
    (0, typeorm_1.Column)({ default: 0 }),
    __metadata("design:type", Number)
], ExerciseProgress.prototype, "done", void 0);
exports.ExerciseProgress = ExerciseProgress = __decorate([
    (0, typeorm_1.Entity)('exercise_progress'),
    (0, typeorm_1.Unique)(['userId', 'workoutDate', 'exerciseIndex', 'setIndex'])
], ExerciseProgress);
//# sourceMappingURL=exercise-progress.entity.js.map