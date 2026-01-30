import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { TranslatePipe } from '../../core/pipes/translate.pipe';

interface Measurement {
    name: string;
    value: number;
    unit: string;
    normalMin: number;
    normalMax: number;
    status: 'normal' | 'review' | 'concern';
    icon: string;
}

interface Photo {
    type: string;
    label: string;
    thumbnail: string;
    url: string;
}

@Component({
    selector: 'app-case-detail',
    standalone: true,
    imports: [CommonModule, RouterLink, FormsModule, TranslatePipe],
    templateUrl: './case-detail.component.html',
    styleUrls: ['./case-detail.component.scss']
})
export class CaseDetailComponent implements OnInit {
    caseId = '';
    selectedPhoto = 0;
    clinicalNotes = '';

    photos: Photo[] = [
        { type: 'frontal', label: 'Frontal Bite', thumbnail: 'images/frontal.png', url: 'images/frontal.png' },
        { type: 'right', label: 'Right Lateral', thumbnail: 'images/right_lateral.png', url: 'images/right_lateral.png' },
        { type: 'left', label: 'Left Lateral', thumbnail: 'images/left_lateral.png', url: 'images/left_lateral.png' },
        { type: 'upper', label: 'Upper Arch', thumbnail: 'images/upper_arch.png', url: 'images/upper_arch.png' },
        { type: 'lower', label: 'Lower Arch', thumbnail: 'images/lower_arch.png', url: 'images/lower_arch.png' },
    ];

    measurements: Measurement[] = [
        { name: 'Overjet', value: 6.2, unit: 'mm', normalMin: 2, normalMax: 4, status: 'review', icon: '↔️' },
        { name: 'Overbite', value: 4.1, unit: 'mm', normalMin: 2, normalMax: 4, status: 'review', icon: '↕️' },
        { name: 'Midline Deviation', value: 1.5, unit: 'mm', normalMin: 0, normalMax: 1, status: 'review', icon: '⟷' },
        { name: 'Max Opening', value: 42, unit: 'mm', normalMin: 40, normalMax: 55, status: 'normal', icon: '⬆️' },
    ];

    reportedSymptoms = [
        { name: 'Jaw Pain', severity: 7, icon: '😣' },
        { name: 'Morning Headaches', severity: 5, icon: '🤕' },
        { name: 'Teeth Grinding', severity: 8, icon: '😬' },
        { name: 'Jaw Clicking', severity: 4, icon: '🔊' }
    ];

    correlations = [
        {
            pattern: 'Bruxism Pattern',
            confidence: 85,
            message: 'Findings consistent with nocturnal parafunctional activity. Consider occlusal splint evaluation.',
            icon: '😬',
            color: '#f59e0b'
        },
        {
            pattern: 'Class II Tendency',
            confidence: 72,
            message: 'Increased overjet and overbite suggest Class II skeletal relationship. Orthodontic consultation may be beneficial.',
            icon: '📐',
            color: '#8b5cf6'
        },
        {
            pattern: 'TMJ Dysfunction Risk',
            confidence: 68,
            message: 'Jaw clicking with pain indicates possible TMJ involvement. Monitor and consider imaging if symptoms persist.',
            icon: '🦴',
            color: '#06b6d4'
        }
    ];

    treatmentOptions = [
        { icon: '🦷', name: 'Occlusal Splint', description: 'Hard acrylic night guard for bruxism management', priority: 'high' },
        { icon: '💆', name: 'Physiotherapy', description: 'TMJ exercises and massage therapy', priority: 'medium' },
        { icon: '⚖️', name: 'Occlusal Equilibration', description: 'Selective adjustment of bite contacts', priority: 'low' },
        { icon: '🔧', name: 'Orthodontic Referral', description: 'For Class II correction if desired', priority: 'medium' },
    ];

    constructor(private route: ActivatedRoute) { }

    ngOnInit() {
        this.caseId = this.route.snapshot.paramMap.get('id') || '1024';
    }

    selectPhoto(index: number) {
        this.selectedPhoto = index;
    }

    getMaxScale(m: Measurement): number {
        return Math.max(m.normalMax * 2, m.value * 1.3);
    }

    getNormalRangeLeft(m: Measurement): number {
        return (m.normalMin / this.getMaxScale(m)) * 100;
    }

    getNormalRangeWidth(m: Measurement): number {
        return ((m.normalMax - m.normalMin) / this.getMaxScale(m)) * 100;
    }

    getValuePosition(m: Measurement): number {
        return Math.min((m.value / this.getMaxScale(m)) * 100, 98);
    }

    getConfidenceColor(confidence: number): string {
        if (confidence >= 80) return 'high';
        if (confidence >= 60) return 'medium';
        return 'low';
    }

    getPriorityClass(priority: string): string {
        return 'priority-' + priority;
    }
}
