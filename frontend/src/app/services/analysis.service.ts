import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface PhotoQualityResult {
    passed: boolean;
    score: number;
    issues: string[];
    suggestions: string[];
}

export interface MeasurementResult {
    overjet: { value: number; confidence: number };
    overbite: { value: number; confidence: number };
    midlineDeviation: { value: number; direction: string; confidence: number };
}

@Injectable({
    providedIn: 'root'
})
export class AnalysisService {
    private mlUrl = 'http://localhost:8000';

    constructor(private http: HttpClient) { }

    checkPhotoQuality(file: File): Observable<PhotoQualityResult> {
        const formData = new FormData();
        formData.append('file', file);
        return this.http.post<PhotoQualityResult>(`${this.mlUrl}/analyze/quality`, formData);
    }

    getMeasurements(caseId: string): Observable<MeasurementResult> {
        return this.http.get<MeasurementResult>(`${this.mlUrl}/analyze/measurements/${caseId}`);
    }

    detectLandmarks(file: File): Observable<any> {
        const formData = new FormData();
        formData.append('file', file);
        return this.http.post(`${this.mlUrl}/analyze/landmarks`, formData);
    }
}
