import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm';

@Entity('weight_history')
export class WeightHistory {
    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    userId: number;

    @Column('real')
    weight: number;

    @Column()
    recordDate: string;
}