import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Case } from './entities/case.entity';

@Injectable()
export class CasesService {
    constructor(
        @InjectRepository(Case)
        private casesRepository: Repository<Case>,
    ) {
        this.seed();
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
            },
            {
                id: 1025,
                patientId: 'P007',
                status: 'review',
                photoCount: 3,
                hasSymptoms: false,
                thumbnailUrl: `${baseUrl}/uploads/user_case_1025.png`,
                notes: 'Uploaded by user',
                createdAt: new Date(),
            },
        ];

        for (const c of casesData) {
            // Update even if exists to fix the URL
            const existing = await this.casesRepository.findOne({ where: { id: c.id } });
            if (existing) {
                // Update URL if different
                if (existing.thumbnailUrl !== c.thumbnailUrl) {
                    console.log(`Updating thumbnail for case ${c.id}...`);
                    existing.thumbnailUrl = c.thumbnailUrl;
                    await this.casesRepository.save(existing);
                }
            } else {
                console.log(`Seeding case ${c.id}...`);
                await this.casesRepository.save(c);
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
        const caseData = await this.findOne(id);

        const mockMeasurements = {
            overjet: { value: 5.5 + Math.random() * 2, unit: 'mm', normalMin: 2, normalMax: 4, status: 'review' },
            overbite: { value: 3.5 + Math.random() * 1.5, unit: 'mm', normalMin: 2, normalMax: 4, status: 'review' },
            midlineDeviation: { value: Math.random() * 2, unit: 'mm', normalMin: 0, normalMax: 1, status: 'review' },
            maxOpening: { value: 40 + Math.random() * 15, unit: 'mm', normalMin: 40, normalMax: 55, status: 'normal' },
        };

        const mockCorrelations = [
            { pattern: 'Bruxism Pattern', confidence: 75 + Math.random() * 20, message: 'Findings consistent with nocturnal parafunctional activity.' },
        ];

        caseData.measurements = mockMeasurements;
        caseData.correlations = mockCorrelations;
        caseData.status = 'review';

        await this.casesRepository.save(caseData);

        return {
            caseId: id,
            status: 'success',
            measurements: mockMeasurements,
            correlations: mockCorrelations,
        };
    }

    async incrementPhotoCount(id: string): Promise<void> {
        const caseData = await this.findOne(id);
        caseData.photoCount++;
        await this.casesRepository.save(caseData);
    }
}
