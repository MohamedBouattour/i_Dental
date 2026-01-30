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
