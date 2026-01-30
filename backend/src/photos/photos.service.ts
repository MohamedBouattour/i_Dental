import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Photo } from './entities/photo.entity';
import { randomUUID } from 'crypto';

@Injectable()
export class PhotosService {
    constructor(
        @InjectRepository(Photo)
        private photosRepository: Repository<Photo>,
    ) { }

    async findByCaseId(caseId: string): Promise<Photo[]> {
        return this.photosRepository.find({
            where: { caseId: parseInt(caseId) },
            order: { uploadedAt: 'ASC' },
        });
    }

    async upload(caseId: string, file: Express.Multer.File, type: string): Promise<Photo> {
        // In production: save to S3/disk. Here we simulate.
        // Assuming file was saved by Multer to /uploads or similar, but since we don't have disk storage configured for Multer in this snippet, 
        // we'll just pretend.

        const photo = this.photosRepository.create({
            caseId: parseInt(caseId),
            type,
            originalName: file?.originalname || 'photo.jpg',
            url: `/uploads/${randomUUID()}.jpg`, // Mock URL for now, strictly the DB part is real
            thumbnailUrl: `/uploads/thumb_${randomUUID()}.jpg`,
            quality: {
                passed: Math.random() > 0.2,
                score: Math.floor(70 + Math.random() * 30),
                issues: [],
            },
        });

        return this.photosRepository.save(photo);
    }

    async findOne(id: string): Promise<Photo> {
        return this.photosRepository.findOne({ where: { id } });
    }
}
