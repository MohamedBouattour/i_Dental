import { Component, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { TranslatePipe } from '../../core/pipes/translate.pipe';
import { CaseService, Case } from '../../services/case.service';
import { toSignal } from '@angular/core/rxjs-interop';
import { switchMap, map } from 'rxjs/operators';
import { of, BehaviorSubject, combineLatest } from 'rxjs';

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
export class CaseDetailComponent {
    private route = inject(ActivatedRoute);
    private caseService = inject(CaseService);
    private refreshTrigger$ = new BehaviorSubject<void>(undefined);

    caseId = toSignal(this.route.paramMap.pipe(map(p => p.get('id') || '')));

    caseResource = toSignal(
        combineLatest([
            this.route.paramMap,
            this.refreshTrigger$
        ]).pipe(
            map(([params]) => params.get('id')),
            switchMap(id => id ? this.caseService.getCase(id) : of(null))
        ),
        { initialValue: null }
    );

    isLoading = signal(false); // For manual analysis trigger

    selectedPhotoIndex = signal(0);
    clinicalNotes = signal('');

    // Derived State
    currentCase = computed(() => this.caseResource());

    photos = computed<Photo[]>(() => {
        const c = this.currentCase();
        // Fallback photos or map from case photos if available
        // Ideally the backend returns photos array, but current interface doesn't strictly define it?
        // Let's assume for now we use the static list OR verify if case has it.
        // The backend service showed "relations: ['photos']", so we should add photos to Case interface actually.
        // For now, I'll keep the static photos if specific ones aren't in the object,
        // BUT ideally we want real photos.

        // If the case has a thumbnailUrl, let's at least use that for the "Frontal"
        const list: Photo[] = [
            { type: 'frontal', label: 'Frontal Bite', thumbnail: 'images/frontal.png', url: 'images/frontal.png' },
            { type: 'right', label: 'Right Lateral', thumbnail: 'images/right_lateral.png', url: 'images/right_lateral.png' },
            { type: 'left', label: 'Left Lateral', thumbnail: 'images/left_lateral.png', url: 'images/left_lateral.png' },
            { type: 'upper', label: 'Upper Arch', thumbnail: 'images/upper_arch.png', url: 'images/upper_arch.png' },
            { type: 'lower', label: 'Lower Arch', thumbnail: 'images/lower_arch.png', url: 'images/lower_arch.png' },
        ];

        if (c?.thumbnailUrl) {
            list[0].thumbnail = c.thumbnailUrl;
            list[0].url = c.thumbnailUrl;
        }
        return list;
    });

    selectedPhoto = computed(() => this.photos()[this.selectedPhotoIndex()]);

    measurements = computed<Measurement[]>(() => {
        const c = this.currentCase();
        if (!c || !c.measurements) return [];

        // Map backend dictionary to array
        // Backend keys: overjet, overbite, midlineDeviation (from seed)
        const m = c.measurements;
        const result: Measurement[] = [];

        if (m['overjet']) {
            result.push({ name: 'Overjet', value: m['overjet'].value, unit: m['overjet'].unit, normalMin: m['overjet'].normalMin, normalMax: m['overjet'].normalMax, status: m['overjet'].status, icon: '↔️' });
        }
        if (m['overbite']) {
            result.push({ name: 'Overbite', value: m['overbite'].value, unit: m['overbite'].unit, normalMin: m['overbite'].normalMin, normalMax: m['overbite'].normalMax, status: m['overbite'].status, icon: '↕️' });
        }
        if (m['midlineDeviation']) {
            result.push({ name: 'Midline Deviation', value: m['midlineDeviation'].value, unit: m['midlineDeviation'].unit, normalMin: m['midlineDeviation'].normalMin, normalMax: m['midlineDeviation'].normalMax, status: m['midlineDeviation'].status, icon: '⟷' });
        }
        // Max Opening might not be in ML yet, keep if exists
        if (m['maxOpening']) {
            result.push({ name: 'Max Opening', value: m['maxOpening'].value, unit: m['maxOpening'].unit, normalMin: 40, normalMax: 55, status: m['maxOpening'].status, icon: '⬆️' });
        }

        return result;
    });

    correlations = computed(() => {
        const c = this.currentCase();
        return c?.correlations || [];
    });

    reportedSymptoms = [
        { name: 'Jaw Pain', severity: 7, icon: '😣' },
        { name: 'Morning Headaches', severity: 5, icon: '🤕' },
        { name: 'Teeth Grinding', severity: 8, icon: '😬' },
        { name: 'Jaw Clicking', severity: 4, icon: '🔊' }
    ];

    treatmentOptions = [
        { icon: '🦷', name: 'Occlusal Splint', description: 'Hard acrylic night guard for bruxism management', priority: 'high' },
        { icon: '💆', name: 'Physiotherapy', description: 'TMJ exercises and massage therapy', priority: 'medium' },
        { icon: '⚖️', name: 'Occlusal Equilibration', description: 'Selective adjustment of bite contacts', priority: 'low' },
        { icon: '🔧', name: 'Orthodontic Referral', description: 'For Class II correction if desired', priority: 'medium' },
    ];

    selectPhoto(index: number) {
        this.selectedPhotoIndex.set(index);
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

    async analyzeCase() {
        const id = this.caseId();
        if (!id) return;

        this.isLoading.set(true);
        this.caseService.analyzeCase(id).subscribe({
            next: (res) => {
                // Clean refresh of the data using the subject
                this.refreshTrigger$.next();
                this.isLoading.set(false);
            },
            error: (err) => {
                console.error(err);
                this.isLoading.set(false);
            }
        });
    }
}
