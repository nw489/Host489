import { Entity, Column, PrimaryColumn } from 'typeorm';

@Entity('profile')
export class Profile {
    @PrimaryColumn()
    id: number;

    @Column()
    userId: number;

    @Column({ nullable: true })
    age: number;

    @Column({ nullable: true })
    gender: string;

    @Column('real', { nullable: true })
    height: number;

    @Column('real', { nullable: true })
    weight: number;

    @Column({ nullable: true })
    goal: string;

    @Column({ nullable: true })
    level: string;
}