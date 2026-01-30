import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { Case } from '../../cases/entities/case.entity';

@Entity('photos')
export class Photo {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column()
    caseId: number;

    @ManyToOne(() => Case, caseEntity => caseEntity.photos, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'caseId' })
    case: Case;

    @Column()
    type: string;

    @Column()
    originalName: string;

    @Column()
    url: string;

    @Column()
    thumbnailUrl: string;

    @Column({ type: 'json', nullable: true })
    quality: any;

    @CreateDateColumn()
    uploadedAt: Date;
}
