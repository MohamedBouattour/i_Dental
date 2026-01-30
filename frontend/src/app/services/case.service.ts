import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Case {
    id: string; // TypeORM returns number, handled implicitly by JS
    patientId: string;
    status: 'draft' | 'processing' | 'review' | 'completed' | 'archived';
    photoCount: number;
    hasSymptoms: boolean;
    thumbnailUrl?: string; // Added optional property
    createdAt: Date;
    updatedAt: Date;
    measurements?: Record<string, any>;
    correlations?: Array<{ pattern: string; confidence: number; message: string; icon?: string; color?: string }>;
}

export interface CreateCaseDto {
    patientId?: string;
    notes?: string;
}

export interface AnalysisResult {
    caseId: string;
    measurements: {
        overjet: { value: number; unit: string; status: string };
        overbite: { value: number; unit: string; status: string };
        midlineDeviation: { value: number; direction: string; unit: string; status: string };
    };
    correlations: Array<{
        pattern: string;
        confidence: number;
        message: string;
    }>;
}

@Injectable({
    providedIn: 'root'
})
export class CaseService {
    private apiUrl = 'http://localhost:3000/api';

    constructor(private http: HttpClient) { }

    getCases(status?: string): Observable<Case[]> {
        let url = `${this.apiUrl}/cases`;
        if (status) {
            url += `?status=${status}`;
        }
        return this.http.get<Case[]>(url);
    }

    getCase(id: string): Observable<Case> {
        return this.http.get<Case>(`${this.apiUrl}/cases/${id}`);
    }

    createCase(data: CreateCaseDto): Observable<Case> {
        return this.http.post<Case>(`${this.apiUrl}/cases`, data);
    }

    uploadPhoto(caseId: string, file: File, photoType: string): Observable<any> {
        const formData = new FormData();
        formData.append('file', file);
        formData.append('type', photoType);
        return this.http.post(`${this.apiUrl}/cases/${caseId}/photos`, formData);
    }

    analyzeCase(caseId: string): Observable<AnalysisResult> {
        return this.http.post<AnalysisResult>(`${this.apiUrl}/cases/${caseId}/analyze`, {});
    }

    updateCaseStatus(caseId: string, status: string): Observable<Case> {
        return this.http.patch<Case>(`${this.apiUrl}/cases/${caseId}`, { status });
    }
}
