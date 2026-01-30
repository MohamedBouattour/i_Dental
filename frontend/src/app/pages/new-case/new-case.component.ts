import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import { CaseService } from '../../services/case.service';
import { forkJoin, lastValueFrom } from 'rxjs';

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
  templateUrl: './new-case.component.html',
  styleUrls: ['./new-case.component.scss']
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
    private caseService: CaseService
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
        passed: Math.random() > 0.2, // Mock pass rate
        score: Math.floor(70 + Math.random() * 30),
        issues: []
      };
    }, 1000);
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
    console.log('Saving draft...');
  }

  async submitCase() {
    if (!this.canSubmit()) return;

    this.isSubmitting = true;

    try {
      // 1. Prepare Notes & Symptoms
      const symptoms = this.getSelectedSymptoms();
      let notes = this.additionalNotes;
      if (symptoms.length > 0) {
        notes += '\n\nReported Symptoms:\n' + symptoms.map(s =>
          `- ${s.label}${s.severity ? ` (Severity: ${s.severity}/10)` : ''}`
        ).join('\n');
      }

      // 2. Create Case
      const newCase = await lastValueFrom(this.caseService.createCase({
        notes: notes,
        patientId: `P${Date.now()}` // Generate or let backend handle
      }));

      // 3. Upload Photos
      const photosToUpload = this.getUploadedPhotos().map(slot =>
        this.caseService.uploadPhoto(String(newCase.id), slot.file!, slot.type)
      );

      if (photosToUpload.length > 0) {
        await lastValueFrom(forkJoin(photosToUpload));
      }

      // 4. Trigger Analysis
      // We start analysis but don't strictly have to wait for it if we want to show "Processing" state
      // But typically we might want to initiate it.
      try {
        await lastValueFrom(this.caseService.analyzeCase(String(newCase.id)));
      } catch (err) {
        console.warn('Analysis trigger failed, but case created', err);
      }

      // 5. Update Status to Processing (if not done by analyze) or hasSymptoms
      if (symptoms.length > 0) {
        // We might want to explicitly set hasSymptoms flag on backend, 
        // but currently we only can update status. 
        // Let's rely on backend analysis or manually patch if needed.
        // For now, simple navigation.
      }

      // 6. Navigate
      this.router.navigate(['/case', newCase.id]);

    } catch (error) {
      console.error('Failed to submit case', error);
      alert('Failed to submit case. Please try again.');
    } finally {
      this.isSubmitting = false;
    }
  }
}
