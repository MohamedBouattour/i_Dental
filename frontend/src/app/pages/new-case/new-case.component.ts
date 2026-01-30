import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { HttpClient, HttpClientModule } from '@angular/common/http';

interface PhotoSlot {
    type: string;
    label: string;
    description: string;
    icon: string;
    file?: File;
    preview?: string;
    uploading?: boolean;
    quality?: {
        passed: boolean;
        score: number;
        issues: string[];
    };
}

interface SymptomGroup {
    title: string;
    icon: string;
    symptoms: Symptom[];
}

interface Symptom {
    id: string;
    label: string;
    checked: boolean;
    severity?: number;
    notes?: string;
}

@Component({
    selector: 'app-new-case',
    standalone: true,
    imports: [CommonModule, FormsModule, HttpClientModule],
    template: `
    <div class="new-case-page">
      <header class="page-header">
        <div>
          <h1>New Case</h1>
          <p class="subtitle">Create a new occlusion assessment</p>
        </div>
        <div class="header-actions">
          <button class="btn btn-secondary" (click)="saveDraft()">Save Draft</button>
          <button class="btn btn-primary" (click)="submitCase()" [disabled]="!canSubmit()">
            <span>🔍</span> Analyze Case
          </button>
        </div>
      </header>
      
      <!-- Steps Indicator -->
      <div class="steps-indicator">
        <div class="step" [class.active]="currentStep >= 1" [class.completed]="currentStep > 1" (click)="goToStep(1)">
          <span class="step-number">1</span>
          <span class="step-label">Photos</span>
        </div>
        <div class="step-line" [class.active]="currentStep > 1"></div>
        <div class="step" [class.active]="currentStep >= 2" [class.completed]="currentStep > 2" (click)="goToStep(2)">
          <span class="step-number">2</span>
          <span class="step-label">Symptoms</span>
        </div>
        <div class="step-line" [class.active]="currentStep > 2"></div>
        <div class="step" [class.active]="currentStep >= 3">
          <span class="step-number">3</span>
          <span class="step-label">Review</span>
        </div>
      </div>
      
      <!-- Step 1: Photo Upload -->
      <section class="step-content" *ngIf="currentStep === 1">
        <div class="card">
          <div class="card-header">
            <h3 class="card-title">📸 Intraoral Photos</h3>
            <span class="photo-count">{{ getUploadedCount() }}/{{ photoSlots.length }} uploaded</span>
          </div>
          
          <p class="section-description">
            Upload clear photos of the patient's bite. The AI will analyze each image for quality and measurements.
          </p>
          
          <div class="photos-grid">
            <div 
              class="photo-slot" 
              *ngFor="let slot of photoSlots"
              [class.has-photo]="slot.file"
              [class.uploading]="slot.uploading"
              [class.quality-passed]="slot.quality?.passed"
              [class.quality-failed]="slot.quality && !slot.quality.passed"
              (click)="triggerFileInput(slot)"
              (dragover)="onDragOver($event)"
              (drop)="onDrop($event, slot)">
              
              <input 
                type="file" 
                accept="image/*"
                [id]="'file-' + slot.type"
                (change)="onFileSelected($event, slot)"
                hidden>
              
              <div class="slot-content" *ngIf="!slot.file">
                <span class="slot-icon">{{ slot.icon }}</span>
                <span class="slot-label">{{ slot.label }}</span>
                <span class="slot-hint">Click or drag to upload</span>
              </div>
              
              <div class="slot-preview" *ngIf="slot.file">
                <img [src]="slot.preview" [alt]="slot.label">
                <div class="preview-overlay">
                  <button class="btn btn-sm btn-ghost" (click)="removePhoto(slot, $event)">
                    Remove
                  </button>
                </div>
                
                <div class="quality-badge" *ngIf="slot.quality">
                  <span *ngIf="slot.quality.passed">✅ {{ slot.quality.score }}%</span>
                  <span *ngIf="!slot.quality.passed">⚠️ Retake</span>
                </div>
              </div>
              
              <div class="upload-spinner" *ngIf="slot.uploading">
                <div class="spinner"></div>
              </div>
            </div>
          </div>
          
          <div class="photo-tips card-glass">
            <h4>📋 Photo Guidelines</h4>
            <ul>
              <li>Ensure good lighting - avoid shadows on teeth</li>
              <li>Use cheek retractors for clear visibility</li>
              <li>Keep camera steady and focused</li>
              <li>Capture teeth in full occlusion for bite photos</li>
            </ul>
          </div>
        </div>
        
        <div class="step-actions">
          <button class="btn btn-primary btn-lg" (click)="nextStep()" [disabled]="getUploadedCount() < 3">
            Continue to Symptoms →
          </button>
        </div>
      </section>
      
      <!-- Step 2: Symptoms Checklist -->
      <section class="step-content" *ngIf="currentStep === 2">
        <div class="card">
          <div class="card-header">
            <h3 class="card-title">📋 Symptom Checklist</h3>
          </div>
          
          <p class="section-description">
            Select any symptoms the patient reports. This helps correlate visual findings with clinical presentation.
          </p>
          
          <div class="symptoms-grid">
            <div class="symptom-group card" *ngFor="let group of symptomGroups">
              <h4 class="group-title">
                <span>{{ group.icon }}</span>
                {{ group.title }}
              </h4>
              
              <div class="symptom-list">
                <label class="symptom-item" *ngFor="let symptom of group.symptoms">
                  <input 
                    type="checkbox" 
                    [(ngModel)]="symptom.checked"
                    (change)="onSymptomChange(symptom)">
                  <span class="symptom-checkbox"></span>
                  <span class="symptom-label">{{ symptom.label }}</span>
                  
                  <div class="symptom-severity" *ngIf="symptom.checked && symptom.id.includes('pain')">
                    <span>Severity:</span>
                    <input 
                      type="range" 
                      min="1" 
                      max="10" 
                      [(ngModel)]="symptom.severity">
                    <span class="severity-value">{{ symptom.severity || 5 }}/10</span>
                  </div>
                </label>
              </div>
            </div>
          </div>
          
          <div class="form-group">
            <label class="form-label">Additional Notes</label>
            <textarea 
              class="form-textarea" 
              placeholder="Enter any additional observations or patient comments..."
              [(ngModel)]="additionalNotes"
              rows="4"></textarea>
          </div>
        </div>
        
        <div class="step-actions">
          <button class="btn btn-secondary" (click)="prevStep()">← Back</button>
          <button class="btn btn-primary btn-lg" (click)="nextStep()">
            Continue to Review →
          </button>
        </div>
      </section>
      
      <!-- Step 3: Review & Submit -->
      <section class="step-content" *ngIf="currentStep === 3">
        <div class="review-grid">
          <div class="card">
            <div class="card-header">
              <h3 class="card-title">📸 Photos Summary</h3>
              <button class="btn btn-ghost btn-sm" (click)="goToStep(1)">Edit</button>
            </div>
            
            <div class="review-photos">
              <div class="review-thumb" *ngFor="let slot of getUploadedPhotos()">
                <img [src]="slot.preview" [alt]="slot.label">
                <span class="thumb-label">{{ slot.label }}</span>
              </div>
            </div>
          </div>
          
          <div class="card">
            <div class="card-header">
              <h3 class="card-title">📋 Symptoms Summary</h3>
              <button class="btn btn-ghost btn-sm" (click)="goToStep(2)">Edit</button>
            </div>
            
            <div class="review-symptoms">
              <div class="symptom-tag" *ngFor="let symptom of getSelectedSymptoms()">
                {{ symptom.label }}
                <span *ngIf="symptom.severity">({{ symptom.severity }}/10)</span>
              </div>
              <p class="no-symptoms" *ngIf="getSelectedSymptoms().length === 0">
                No symptoms selected
              </p>
            </div>
            
            <div class="review-notes" *ngIf="additionalNotes">
              <h4>Notes:</h4>
              <p>{{ additionalNotes }}</p>
            </div>
          </div>
        </div>
        
        <div class="submit-section card card-glass">
          <div class="submit-info">
            <h3>🔍 Ready for Analysis</h3>
            <p>
              The AI will analyze the uploaded photos to measure overjet, overbite, midline deviation, 
              and detect wear patterns. Results will be available within seconds.
            </p>
          </div>
          
          <button class="btn btn-primary btn-lg" (click)="submitCase()" [disabled]="isSubmitting">
            <span *ngIf="!isSubmitting">🚀 Start Analysis</span>
            <span *ngIf="isSubmitting" class="flex items-center gap-sm">
              <div class="spinner"></div>
              Analyzing...
            </span>
          </button>
        </div>
        
        <div class="step-actions">
          <button class="btn btn-secondary" (click)="prevStep()">← Back</button>
        </div>
      </section>
    </div>
  `,
    styles: [`
    .new-case-page {
      padding: var(--spacing-xl);
      max-width: 1200px;
      margin: 0 auto;
      animation: fadeIn 0.3s ease;
    }
    
    .page-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: var(--spacing-xl);
    }
    
    .page-header h1 {
      margin-bottom: var(--spacing-xs);
    }
    
    .subtitle {
      color: var(--color-text-secondary);
    }
    
    .header-actions {
      display: flex;
      gap: var(--spacing-md);
    }
    
    /* Steps Indicator */
    .steps-indicator {
      display: flex;
      align-items: center;
      justify-content: center;
      margin-bottom: var(--spacing-2xl);
      padding: var(--spacing-lg);
      background: var(--color-surface);
      border-radius: var(--radius-lg);
      border: 1px solid var(--color-border);
    }
    
    .step {
      display: flex;
      align-items: center;
      gap: var(--spacing-sm);
      cursor: pointer;
      transition: all var(--transition-fast);
    }
    
    .step-number {
      width: 32px;
      height: 32px;
      border-radius: 50%;
      background: var(--color-bg);
      border: 2px solid var(--color-border);
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 600;
      font-size: 0.875rem;
      transition: all var(--transition-fast);
    }
    
    .step-label {
      font-weight: 500;
      color: var(--color-text-secondary);
      transition: color var(--transition-fast);
    }
    
    .step.active .step-number {
      background: var(--gradient-primary);
      border-color: transparent;
      color: white;
    }
    
    .step.active .step-label {
      color: var(--color-text);
    }
    
    .step.completed .step-number {
      background: var(--color-success);
      border-color: transparent;
      color: white;
    }
    
    .step.completed .step-number::after {
      content: '✓';
    }
    
    .step-line {
      width: 80px;
      height: 2px;
      background: var(--color-border);
      margin: 0 var(--spacing-md);
      transition: background var(--transition-fast);
    }
    
    .step-line.active {
      background: var(--color-success);
    }
    
    /* Step Content */
    .step-content {
      animation: slideUp 0.3s ease;
    }
    
    .section-description {
      color: var(--color-text-secondary);
      margin-bottom: var(--spacing-lg);
    }
    
    /* Photos Grid */
    .photo-count {
      font-size: 0.875rem;
      color: var(--color-text-secondary);
    }
    
    .photos-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: var(--spacing-lg);
      margin-bottom: var(--spacing-xl);
    }
    
    @media (max-width: 992px) {
      .photos-grid {
        grid-template-columns: repeat(2, 1fr);
      }
    }
    
    @media (max-width: 576px) {
      .photos-grid {
        grid-template-columns: 1fr;
      }
    }
    
    .photo-slot {
      aspect-ratio: 4/3;
      border: 2px dashed var(--color-border);
      border-radius: var(--radius-lg);
      cursor: pointer;
      transition: all var(--transition-base);
      position: relative;
      overflow: hidden;
      
      &:hover {
        border-color: var(--color-primary);
        background: rgba(14, 165, 233, 0.05);
      }
      
      &.has-photo {
        border-style: solid;
        border-color: var(--color-border);
      }
      
      &.quality-passed {
        border-color: var(--color-success);
      }
      
      &.quality-failed {
        border-color: var(--color-error);
      }
    }
    
    .slot-content {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      height: 100%;
      padding: var(--spacing-md);
      text-align: center;
    }
    
    .slot-icon {
      font-size: 2rem;
      margin-bottom: var(--spacing-sm);
    }
    
    .slot-label {
      font-weight: 500;
      margin-bottom: var(--spacing-xs);
    }
    
    .slot-hint {
      font-size: 0.75rem;
      color: var(--color-text-muted);
    }
    
    .slot-preview {
      width: 100%;
      height: 100%;
      position: relative;
      
      img {
        width: 100%;
        height: 100%;
        object-fit: cover;
      }
    }
    
    .preview-overlay {
      position: absolute;
      inset: 0;
      background: rgba(0, 0, 0, 0.5);
      display: flex;
      align-items: center;
      justify-content: center;
      opacity: 0;
      transition: opacity var(--transition-fast);
    }
    
    .photo-slot:hover .preview-overlay {
      opacity: 1;
    }
    
    .quality-badge {
      position: absolute;
      bottom: var(--spacing-sm);
      right: var(--spacing-sm);
      padding: var(--spacing-xs) var(--spacing-sm);
      background: var(--color-bg);
      border-radius: var(--radius-full);
      font-size: 0.75rem;
      font-weight: 500;
    }
    
    .upload-spinner {
      position: absolute;
      inset: 0;
      background: rgba(0, 0, 0, 0.7);
      display: flex;
      align-items: center;
      justify-content: center;
    }
    
    .photo-tips {
      padding: var(--spacing-lg);
      
      h4 {
        margin-bottom: var(--spacing-md);
      }
      
      ul {
        padding-left: var(--spacing-lg);
        color: var(--color-text-secondary);
        
        li {
          margin-bottom: var(--spacing-sm);
        }
      }
    }
    
    /* Symptoms */
    .symptoms-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: var(--spacing-lg);
      margin-bottom: var(--spacing-xl);
    }
    
    @media (max-width: 768px) {
      .symptoms-grid {
        grid-template-columns: 1fr;
      }
    }
    
    .symptom-group {
      padding: var(--spacing-lg);
    }
    
    .group-title {
      display: flex;
      align-items: center;
      gap: var(--spacing-sm);
      margin-bottom: var(--spacing-md);
      padding-bottom: var(--spacing-md);
      border-bottom: 1px solid var(--color-border);
    }
    
    .symptom-list {
      display: flex;
      flex-direction: column;
      gap: var(--spacing-sm);
    }
    
    .symptom-item {
      display: flex;
      align-items: center;
      gap: var(--spacing-sm);
      padding: var(--spacing-sm);
      border-radius: var(--radius-md);
      cursor: pointer;
      transition: background var(--transition-fast);
      flex-wrap: wrap;
      
      &:hover {
        background: var(--color-bg);
      }
      
      input[type="checkbox"] {
        display: none;
      }
    }
    
    .symptom-checkbox {
      width: 20px;
      height: 20px;
      border: 2px solid var(--color-border);
      border-radius: var(--radius-sm);
      display: flex;
      align-items: center;
      justify-content: center;
      transition: all var(--transition-fast);
      
      &::after {
        content: '✓';
        opacity: 0;
        color: white;
        font-size: 0.75rem;
      }
    }
    
    .symptom-item input:checked + .symptom-checkbox {
      background: var(--color-primary);
      border-color: var(--color-primary);
      
      &::after {
        opacity: 1;
      }
    }
    
    .symptom-label {
      flex: 1;
    }
    
    .symptom-severity {
      width: 100%;
      display: flex;
      align-items: center;
      gap: var(--spacing-sm);
      margin-top: var(--spacing-sm);
      padding-left: 28px;
      font-size: 0.875rem;
      color: var(--color-text-secondary);
      
      input[type="range"] {
        flex: 1;
        accent-color: var(--color-primary);
      }
    }
    
    .severity-value {
      min-width: 40px;
      text-align: right;
    }
    
    /* Review */
    .review-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: var(--spacing-lg);
      margin-bottom: var(--spacing-xl);
    }
    
    @media (max-width: 768px) {
      .review-grid {
        grid-template-columns: 1fr;
      }
    }
    
    .review-photos {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: var(--spacing-sm);
    }
    
    .review-thumb {
      aspect-ratio: 4/3;
      position: relative;
      border-radius: var(--radius-md);
      overflow: hidden;
      
      img {
        width: 100%;
        height: 100%;
        object-fit: cover;
      }
    }
    
    .thumb-label {
      position: absolute;
      bottom: 0;
      left: 0;
      right: 0;
      padding: var(--spacing-xs);
      background: linear-gradient(transparent, rgba(0,0,0,0.8));
      font-size: 0.625rem;
      text-align: center;
    }
    
    .review-symptoms {
      display: flex;
      flex-wrap: wrap;
      gap: var(--spacing-sm);
      margin-bottom: var(--spacing-md);
    }
    
    .symptom-tag {
      padding: var(--spacing-xs) var(--spacing-sm);
      background: rgba(14, 165, 233, 0.1);
      border: 1px solid rgba(14, 165, 233, 0.3);
      border-radius: var(--radius-full);
      font-size: 0.875rem;
    }
    
    .no-symptoms {
      color: var(--color-text-muted);
      font-style: italic;
    }
    
    .review-notes {
      padding-top: var(--spacing-md);
      border-top: 1px solid var(--color-border);
      
      h4 {
        font-size: 0.875rem;
        color: var(--color-text-secondary);
        margin-bottom: var(--spacing-sm);
      }
    }
    
    .submit-section {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: var(--spacing-xl);
      margin-bottom: var(--spacing-xl);
      
      h3 {
        margin-bottom: var(--spacing-sm);
      }
      
      p {
        color: var(--color-text-secondary);
        max-width: 500px;
      }
    }
    
    /* Actions */
    .step-actions {
      display: flex;
      justify-content: space-between;
      gap: var(--spacing-md);
    }
  `]
})
export class NewCaseComponent implements OnInit {
    currentStep = 1;
    isSubmitting = false;
    additionalNotes = '';

    photoSlots: PhotoSlot[] = [
        { type: 'frontal_bite', label: 'Frontal Bite', description: 'Teeth in occlusion, front view', icon: '😁' },
        { type: 'right_lateral', label: 'Right Lateral', description: 'Right side view', icon: '👉' },
        { type: 'left_lateral', label: 'Left Lateral', description: 'Left side view', icon: '👈' },
        { type: 'upper_arch', label: 'Upper Arch', description: 'Mirror shot of upper teeth', icon: '⬆️' },
        { type: 'lower_arch', label: 'Lower Arch', description: 'Mirror shot of lower teeth', icon: '⬇️' },
        { type: 'open_bite', label: 'Open Bite', description: 'Maximum opening', icon: '😮' },
    ];

    symptomGroups: SymptomGroup[] = [
        {
            title: 'Pain Symptoms',
            icon: '🔴',
            symptoms: [
                { id: 'jaw_pain', label: 'Jaw Pain', checked: false, severity: 5 },
                { id: 'headaches', label: 'Frequent Headaches', checked: false, severity: 5 },
                { id: 'tooth_sensitivity', label: 'Tooth Sensitivity', checked: false },
                { id: 'neck_pain', label: 'Neck Pain', checked: false, severity: 5 },
                { id: 'ear_pain', label: 'Ear Pain', checked: false, severity: 5 },
            ]
        },
        {
            title: 'Functional Symptoms',
            icon: '⚙️',
            symptoms: [
                { id: 'clicking', label: 'Jaw Clicking/Popping', checked: false },
                { id: 'locking', label: 'Jaw Locking', checked: false },
                { id: 'limited_opening', label: 'Limited Mouth Opening', checked: false },
                { id: 'deviation', label: 'Jaw Deviation on Opening', checked: false },
                { id: 'chewing_difficulty', label: 'Difficulty Chewing', checked: false },
            ]
        },
        {
            title: 'Habits',
            icon: '🔄',
            symptoms: [
                { id: 'clenching', label: 'Teeth Clenching', checked: false },
                { id: 'grinding', label: 'Teeth Grinding (Bruxism)', checked: false },
                { id: 'nail_biting', label: 'Nail Biting', checked: false },
                { id: 'gum_chewing', label: 'Frequent Gum Chewing', checked: false },
            ]
        },
        {
            title: 'History',
            icon: '📜',
            symptoms: [
                { id: 'trauma', label: 'Previous Jaw Trauma', checked: false },
                { id: 'orthodontics', label: 'Previous Orthodontic Treatment', checked: false },
                { id: 'splint', label: 'Previous Splint Therapy', checked: false },
                { id: 'tmj_treatment', label: 'Previous TMJ Treatment', checked: false },
            ]
        },
    ];

    constructor(
        private router: Router,
        private http: HttpClient
    ) { }

    ngOnInit() { }

    triggerFileInput(slot: PhotoSlot) {
        const input = document.getElementById('file-' + slot.type) as HTMLInputElement;
        input?.click();
    }

    onFileSelected(event: Event, slot: PhotoSlot) {
        const input = event.target as HTMLInputElement;
        if (input.files && input.files[0]) {
            this.handleFile(input.files[0], slot);
        }
    }

    onDragOver(event: DragEvent) {
        event.preventDefault();
        event.stopPropagation();
    }

    onDrop(event: DragEvent, slot: PhotoSlot) {
        event.preventDefault();
        event.stopPropagation();

        if (event.dataTransfer?.files && event.dataTransfer.files[0]) {
            this.handleFile(event.dataTransfer.files[0], slot);
        }
    }

    handleFile(file: File, slot: PhotoSlot) {
        slot.file = file;
        slot.uploading = true;

        // Create preview
        const reader = new FileReader();
        reader.onload = (e) => {
            slot.preview = e.target?.result as string;
        };
        reader.readAsDataURL(file);

        // Simulate quality check (in real app, call ML service)
        setTimeout(() => {
            slot.uploading = false;
            slot.quality = {
                passed: Math.random() > 0.2,
                score: Math.floor(70 + Math.random() * 30),
                issues: []
            };
        }, 1500);
    }

    removePhoto(slot: PhotoSlot, event: Event) {
        event.stopPropagation();
        slot.file = undefined;
        slot.preview = undefined;
        slot.quality = undefined;
    }

    getUploadedCount(): number {
        return this.photoSlots.filter(s => s.file).length;
    }

    getUploadedPhotos(): PhotoSlot[] {
        return this.photoSlots.filter(s => s.file);
    }

    onSymptomChange(symptom: Symptom) {
        if (symptom.checked && symptom.severity === undefined) {
            symptom.severity = 5;
        }
    }

    getSelectedSymptoms(): Symptom[] {
        return this.symptomGroups
            .flatMap(g => g.symptoms)
            .filter(s => s.checked);
    }

    nextStep() {
        if (this.currentStep < 3) {
            this.currentStep++;
        }
    }

    prevStep() {
        if (this.currentStep > 1) {
            this.currentStep--;
        }
    }

    goToStep(step: number) {
        if (step <= this.currentStep || step === this.currentStep + 1) {
            this.currentStep = step;
        }
    }

    canSubmit(): boolean {
        return this.getUploadedCount() >= 3;
    }

    saveDraft() {
        // Save to local storage or API
        console.log('Saving draft...');
    }

    submitCase() {
        if (!this.canSubmit()) return;

        this.isSubmitting = true;

        // Simulate API call
        setTimeout(() => {
            this.isSubmitting = false;
            this.router.navigate(['/case', '1025']);
        }, 2000);
    }
}
