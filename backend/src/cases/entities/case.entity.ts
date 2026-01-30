import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn, OneToMany } from 'typeorm';
import { Photo } from '../../photos/entities/photo.entity';

@Entity('cases')
export class Case {
    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    patientId: string;

    @Column({ default: 'draft' })
    status: string;

    @Column({ default: 0 })
    photoCount: number;

    @Column({ default: false })
    hasSymptoms: boolean;

    @Column({ nullable: true })
    thumbnailUrl: string;

    @Column({ type: 'text', nullable: true })
    notes: string;

    @Column({ type: 'json', nullable: true })
    measurements: any;

    @Column({ type: 'json', nullable: true })
    correlations: any[];

    @OneToMany(() => Photo, photo => photo.case)
    photos: Photo[];

    @CreateDateColumn()
    createdAt: Date;

    @UpdateDateColumn()
    updatedAt: Date;
}
