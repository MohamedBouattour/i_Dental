import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as path from 'path';
import * as fs from 'fs';
import { Case } from './entities/case.entity';
import { Photo } from '../photos/entities/photo.entity';

@Injectable()
export class CasesService {
    constructor(
        @InjectRepository(Case)
        private casesRepository: Repository<Case>,
        @InjectRepository(Photo)
        private photosRepository: Repository<Photo>,
    ) {
        this.seed().catch(err => console.error('Seeding failed', err));
    }

    async seed() {
        const baseUrl = 'http://localhost:3000';
        const casesData = [
            {
                id: 1024,
                patientId: 'P001',
                status: 'review',
                photoCount: 6,
                hasSymptoms: true,
                thumbnailUrl: `${baseUrl}/uploads/case_1024.png`,
                measurements: {
                    overjet: { value: 6.2, unit: 'mm', normalMin: 2, normalMax: 4, status: 'review' },
                    overbite: { value: 4.1, unit: 'mm', normalMin: 2, normalMax: 4, status: 'review' },
                    midlineDeviation: { value: 1.5, unit: 'mm', normalMin: 0, normalMax: 1, status: 'review' },
                },
                correlations: [
                    { pattern: 'Bruxism Pattern', confidence: 85, message: 'Findings consistent with nocturnal parafunctional activity.' },
                ],
                createdAt: new Date(),
                updatedAt: new Date(),
            },
            {
                id: 1023,
                patientId: 'P002',
                status: 'completed',
                photoCount: 4,
                hasSymptoms: true,
                thumbnailUrl: `${baseUrl}/uploads/case_1023.png`,
                createdAt: new Date(Date.now() - 86400000),
            },
            {
                id: 1022,
                patientId: 'P003',
                status: 'processing',
                photoCount: 6,
                hasSymptoms: false,
                thumbnailUrl: `${baseUrl}/uploads/case_1022.png`,
                createdAt: new Date(Date.now() - 172800000),
            },
            {
                id: 1021,
                patientId: 'P004',
                status: 'completed',
                photoCount: 5,
                hasSymptoms: true,
                thumbnailUrl: `${baseUrl}/uploads/case_1021.png`,
                createdAt: new Date(Date.now() - 259200000),
            },
            {
                id: 1020,
                patientId: 'P005',
                status: 'draft',
                photoCount: 2,
                hasSymptoms: false,
                thumbnailUrl: `${baseUrl}/uploads/case_1020.png`,
                createdAt: new Date(Date.now() - 345600000),
            },
            {
                id: 1019,
                patientId: 'P006',
                status: 'review',
                photoCount: 6,
                hasSymptoms: true,
                thumbnailUrl: `${baseUrl}/uploads/case_1019.png`,
                createdAt: new Date(Date.now() - 432000000),
            }
        ];

        for (const c of casesData) {
            // Update even if exists to fix the URL
            const existing = await this.casesRepository.findOne({
                where: { id: c.id },
                relations: ['photos']
            });

            if (existing) {
                // Update URL if different
                if (existing.thumbnailUrl !== c.thumbnailUrl) {
                    console.log(`Updating thumbnail for case ${c.id}...`);
                    existing.thumbnailUrl = c.thumbnailUrl;
                    await this.casesRepository.save(existing);
                }

                // Ensure photo exists
                if (!existing.photos || existing.photos.length === 0) {
                    console.log(`Seeding photo for existing case ${c.id}...`);
                    const photo = this.photosRepository.create({
                        case: existing,
                        type: 'frontal',
                        originalName: `case_${c.id}.png`,
                        url: c.thumbnailUrl,
                        thumbnailUrl: c.thumbnailUrl,
                        uploadedAt: c.createdAt || new Date()
                    });
                    await this.photosRepository.save(photo);
                }

            } else {
                console.log(`Seeding case ${c.id}...`);
                // Save case first
                const savedCase = await this.casesRepository.save(c);

                // Create associated photo
                const photo = this.photosRepository.create({
                    case: savedCase,
                    type: 'frontal',
                    originalName: `case_${c.id}.png`,
                    url: c.thumbnailUrl,
                    thumbnailUrl: c.thumbnailUrl,
                    uploadedAt: c.createdAt || new Date()
                });
                await this.photosRepository.save(photo);
            }
        }
    }

    async findAll(status?: string): Promise<Case[]> {
        const query = this.casesRepository.createQueryBuilder('case');
        if (status && status !== 'all') {
            query.where('case.status = :status', { status });
        }
        query.orderBy('case.createdAt', 'DESC');
        return query.getMany();
    }

    async findOne(id: string): Promise<Case> {
        const caseData = await this.casesRepository.findOne({ where: { id: parseInt(id) } });
        if (!caseData) {
            throw new NotFoundException(`Case ${id} not found`);
        }
        return caseData;
    }

    async create(dto: any): Promise<Case> {
        const newCase = this.casesRepository.create({
            patientId: dto.patientId || `P${Date.now()}`,
            status: 'draft',
            photoCount: 0,
            hasSymptoms: false,
            notes: dto.notes,
        });
        return this.casesRepository.save(newCase);
    }

    async update(id: string, dto: any): Promise<Case> {
        const caseData = await this.findOne(id);
        Object.assign(caseData, dto);
        return this.casesRepository.save(caseData);
    }

    async analyze(id: string): Promise<any> {
        // Load case WITH photos to send them to the ML service
        const caseData = await this.casesRepository.findOne({
            where: { id: parseInt(id) },
            relations: ['photos']
        });

        if (!caseData) {
            throw new NotFoundException(`Case ${id} not found`);
        }

        // FIX: Check if measurements already exist in the DB (Idempotency)
        if (caseData.measurements && Object.keys(caseData.measurements).length > 0) {
            return {
                caseId: id,
                status: 'success',
                measurements: caseData.measurements,
                correlations: caseData.correlations || [],
            };
        }

        try {
            // REAL FLOW: Verify photos exist
            if (!caseData.photos || caseData.photos.length === 0) {
                // Fallback or Error? For now let's error if no photos to analyze
                console.log(`No photos found for case ${id}, cannot analyze.`);
                // Warning: returning success with empty data to avoid crashing UI if it expects something, 
                // but ideally should throw error or request photos.
                return {
                    caseId: id,
                    status: 'error',
                    message: 'No photos uploaded for this case.'
                };
            }

            // Pick the first photo for analysis (MVP)
            // In a real scenario, we might want 'frontal_intraoral' or send all
            const targetPhoto = caseData.photos[0];
            const photoUrl = targetPhoto.url; // Assuming this is accessible, or use local path

            // NOTE: In production, we might send the file buffer or a signed URL.
            // Since this runs locally, we can convert the local path if needed or send the URL 
            // if the ML service can reach it. For localhost:3000 vs localhost:8000, 
            // sending the URL might work if served by static files, 
            // OR we post the file content.

            // Let's assume we send a request to ML service telling it which file to process 
            // OR we fetch the file content and forward it.
            // EASIEST LOCAL: Send the absolute path or URL if shared fs

            // To make it robust as requested "full e2e", let's use the URL logic.
            // Use native fetch (Node 18+)
            // FIXED: The ML service router prefix is already /analyze.
            // We updated the ML service to remove the extra /analyze from the route definition.
            // So the correct URL is now http://localhost:8000/analyze/measurements-real
            const mlServiceUrl = 'http://localhost:8000/analyze/measurements-real';

            // Resolve local path dynamically
            // assumes backend runs in g:/WORK/IDental/backend or similar
            // targetPhoto.url expected format: http://localhost:3000/uploads/file.png
            const filename = targetPhoto.url.split('/').pop();

            // Robust path resolution: check if file exists locally
            let localPath = path.join(process.cwd(), 'uploads', filename);

            // If process.cwd() is root instead of backend, adjust
            if (!fs.existsSync(localPath)) {
                const altPath = path.join(process.cwd(), 'backend', 'uploads', filename);
                if (fs.existsSync(altPath)) {
                    localPath = altPath;
                }
            }

            const photoPath = fs.existsSync(localPath) ? localPath : null;

            if (!photoPath) {
                console.warn(`Local file not found at ${localPath}, relying on URL download in ML service.`);
            }

            const response = await fetch(mlServiceUrl, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    caseId: id,
                    photoUrl: targetPhoto.url,
                    photoPath: photoPath
                }),
            });

            if (!response.ok) {
                throw new Error(`ML Service error: ${response.statusText}`);
            }

            const analysisResult = await response.json();

            // Map ML result to our Entity format
            console.log(`Saving analysis results for case ${id} to database...`);
            caseData.measurements = analysisResult.measurements;
            caseData.correlations = analysisResult.correlations;
            caseData.status = 'review'; // Updates status from draft/processing to review

            const savedCase = await this.casesRepository.save(caseData);
            console.log(`Case ${id} updated with measurements.`);

            return {
                caseId: id,
                status: 'success',
                measurements: savedCase.measurements,
                correlations: savedCase.correlations,
            };

        } catch (error) {
            console.error('Analysis failed', error);
            // Fallback to error state
            return {
                caseId: id,
                status: 'error',
                message: error.message
            };
        }
    }

    async incrementPhotoCount(id: string): Promise<void> {
        const caseData = await this.findOne(id);
        caseData.photoCount++;
        await this.casesRepository.save(caseData);
    }
}
