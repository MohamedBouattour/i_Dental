import { Injectable } from '@nestjs/common';

interface CorrelationRule {
    id: string;
    name: string;
    symptoms: string[];
    findings: string[];
    minMatch: number;
    message: string;
}

export interface Correlation {
    pattern: string;
    confidence: number;
    message: string;
    matchedSymptoms: string[];
    matchedFindings: string[];
}

@Injectable()
export class AnalysisService {
    private rules: CorrelationRule[] = [
        {
            id: 'bruxism',
            name: 'Bruxism Pattern',
            symptoms: ['grinding', 'clenching', 'morning_headaches', 'jaw_fatigue', 'jaw_pain'],
            findings: ['wear_facets', 'enlarged_masseters', 'linea_alba', 'tooth_fractures'],
            minMatch: 2,
            message: 'Findings consistent with nocturnal parafunctional activity. Consider occlusal splint evaluation.',
        },
        {
            id: 'tmj_dysfunction',
            name: 'TMJ Dysfunction Pattern',
            symptoms: ['clicking', 'popping', 'locking', 'limited_opening', 'deviation', 'ear_pain'],
            findings: ['condylar_asymmetry', 'disc_displacement', 'joint_sounds'],
            minMatch: 2,
            message: 'TMJ findings noted. Consider specialist evaluation or imaging.',
        },
        {
            id: 'class_ii',
            name: 'Class II Tendency',
            symptoms: [],
            findings: ['increased_overjet', 'increased_overbite', 'retrognathic_mandible'],
            minMatch: 1,
            message: 'Skeletal pattern suggests Class II relationship. Orthodontic consultation may be beneficial.',
        },
    ];

    findCorrelations(symptoms: string[], findings: string[]): Correlation[] {
        const correlations: Correlation[] = [];

        for (const rule of this.rules) {
            const matchedSymptoms = symptoms.filter(s =>
                rule.symptoms.some(rs => s.toLowerCase().includes(rs))
            );
            const matchedFindings = findings.filter(f =>
                rule.findings.some(rf => f.toLowerCase().includes(rf))
            );

            const totalMatches = matchedSymptoms.length + matchedFindings.length;

            if (totalMatches >= rule.minMatch) {
                const confidence = Math.min(95, 50 + (totalMatches * 15));
                correlations.push({
                    pattern: rule.name,
                    confidence,
                    message: rule.message,
                    matchedSymptoms,
                    matchedFindings,
                });
            }
        }

        return correlations.sort((a, b) => b.confidence - a.confidence);
    }
}
