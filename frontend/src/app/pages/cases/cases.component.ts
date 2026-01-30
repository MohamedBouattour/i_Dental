import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { TranslatePipe } from '../../core/pipes/translate.pipe';
import { CaseService, Case } from '../../services/case.service';

@Component({
  selector: 'app-cases',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule, TranslatePipe],
  template: `
    <div class="cases-page">
      <header class="page-header">
        <div>
          <h1>{{ 'NAV.CASES' | translate }}</h1>
          <p class="subtitle">Manage patient occlusion assessments</p>
        </div>
        <button class="btn btn-primary btn-lg" routerLink="/new-case">
          <span>➕</span> {{ 'NAV.NEW_CASE' | translate }}
        </button>
      </header>
      
      <!-- Filters -->
      <div class="filters-bar">
        <div class="search-box">
          <span class="search-icon">🔍</span>
          <input 
            type="text" 
            class="form-input" 
            placeholder="Search cases..."
            [(ngModel)]="searchQuery"
            (input)="filterCases()">
        </div>
        
        <div class="filter-tabs">
          <button 
            *ngFor="let tab of statusTabs"
            class="filter-tab"
            [class.active]="activeTab === tab.value"
            (click)="setActiveTab(tab.value)">
            {{ tab.label }}
            <span class="tab-count">{{ getStatusCount(tab.value) }}</span>
          </button>
        </div>
      </div>
      
      <!-- Cases Grid -->
      <div class="cases-grid">
        <div 
          class="case-card card card-hover" 
          *ngFor="let case of filteredCases; let i = index"
          [routerLink]="['/case', case.id]"
          [style.animation-delay]="i * 0.05 + 's'">
          
          <div class="case-header">
            <span class="case-id">#{{ case.id }}</span>
            <span class="badge" [class]="'badge-' + getStatusClass(case.status)">
              {{ case.status }}
            </span>
          </div>
          
          <div class="case-body">
            <!-- Conditional Thumbnail -->
            <div class="case-preview" *ngIf="case.thumbnailUrl; else placeholder">
              <img [src]="case.thumbnailUrl" class="case-thumbnail" alt="Case {{ case.id }}">
            </div>
            <ng-template #placeholder>
              <div class="case-preview placeholder">
                <span class="preview-icon">🦷</span>
              </div>
            </ng-template>
            
            <div class="case-stats">
              <div class="stat">
                <span class="stat-icon">📸</span>
                <span>{{ case.photoCount }} photos</span>
              </div>
              <div class="stat" *ngIf="case.hasSymptoms">
                <span class="stat-icon">📋</span>
                <span>Symptoms recorded</span>
              </div>
            </div>
          </div>
          
          <div class="case-footer">
            <span class="case-date">{{ case.createdAt | date:'mediumDate' }}</span>
            <span class="case-arrow">→</span>
          </div>
        </div>
        
        <!-- Empty State -->
        <div class="empty-state" *ngIf="filteredCases.length === 0">
          <span class="empty-icon">📋</span>
          <h3>No cases found</h3>
          <p>{{ searchQuery ? 'Try adjusting your search' : 'Create your first case to get started' }}</p>
          <button class="btn btn-primary" routerLink="/new-case" *ngIf="!searchQuery">
            Create New Case
          </button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .cases-page {
      padding: var(--spacing-xl);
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
    
    .filters-bar {
      display: flex;
      gap: var(--spacing-lg);
      margin-bottom: var(--spacing-xl);
      flex-wrap: wrap;
    }
    
    .search-box {
      position: relative;
      flex: 1;
      min-width: 250px;
      max-width: 400px;
    }
    
    .search-icon {
      position: absolute;
      left: var(--spacing-md);
      top: 50%;
      transform: translateY(-50%);
      font-size: 1rem;
    }
    
    .search-box .form-input {
      padding-left: 2.5rem;
    }
    
    .filter-tabs {
      display: flex;
      gap: var(--spacing-sm);
      background: var(--color-surface);
      padding: var(--spacing-xs);
      border-radius: var(--radius-lg);
      border: 1px solid var(--color-border);
    }
    
    .filter-tab {
      display: flex;
      align-items: center;
      gap: var(--spacing-sm);
      padding: var(--spacing-sm) var(--spacing-md);
      background: transparent;
      border: none;
      border-radius: var(--radius-md);
      color: var(--color-text-secondary);
      cursor: pointer;
      transition: all var(--transition-fast);
      font-size: 0.875rem;
      
      &:hover {
        color: var(--color-text);
        background: var(--color-bg);
      }
      
      &.active {
        background: var(--gradient-primary);
        color: white;
        
        .tab-count {
          background: rgba(255, 255, 255, 0.2);
          color: white;
        }
      }
    }
    
    .tab-count {
      font-size: 0.75rem;
      padding: 2px 6px;
      background: var(--color-bg);
      border-radius: var(--radius-full);
    }
    
    .cases-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
      gap: var(--spacing-lg);
    }
    
    .case-card {
      cursor: pointer;
      animation: slideUp 0.4s ease backwards;
    }
    
    .case-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: var(--spacing-md);
    }
    
    .case-id {
      font-weight: 600;
      font-size: 1.125rem;
    }
    
    .case-body {
      margin-bottom: var(--spacing-md);
    }
    
    .case-preview {
      height: 160px;
      background: var(--color-bg);
      border-radius: var(--radius-md);
      display: flex;
      align-items: center;
      justify-content: center;
      margin-bottom: var(--spacing-md);
      overflow: hidden;
      position: relative;
    }

    .case-thumbnail {
      width: 100%;
      height: 100%;
      object-fit: cover;
      transition: transform 0.5s ease;
    }

    .case-card:hover .case-thumbnail {
      transform: scale(1.05);
    }
    
    .preview-icon {
      font-size: 3rem;
      opacity: 0.5;
    }
    
    .case-stats {
      display: flex;
      gap: var(--spacing-lg);
    }
    
    .stat {
      display: flex;
      align-items: center;
      gap: var(--spacing-sm);
      font-size: 0.875rem;
      color: var(--color-text-secondary);
    }
    
    .stat-icon {
      font-size: 1rem;
    }
    
    .case-footer {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding-top: var(--spacing-md);
      border-top: 1px solid var(--color-border);
    }
    
    .case-date {
      font-size: 0.875rem;
      color: var(--color-text-muted);
    }
    
    .case-arrow {
      color: var(--color-primary);
      font-weight: 600;
      transition: transform var(--transition-fast);
    }
    
    .case-card:hover .case-arrow {
      transform: translateX(4px);
    }
    
    .empty-state {
      grid-column: 1 / -1;
      text-align: center;
      padding: var(--spacing-2xl);
      color: var(--color-text-secondary);
    }
    
    .empty-icon {
      font-size: 4rem;
      display: block;
      margin-bottom: var(--spacing-lg);
      opacity: 0.5;
    }
    
    .empty-state h3 {
      margin-bottom: var(--spacing-sm);
    }
    
    .empty-state p {
      margin-bottom: var(--spacing-lg);
    }
  `]
})
export class CasesComponent implements OnInit {
  cases: Case[] = [];
  filteredCases: Case[] = [];
  searchQuery = '';
  activeTab = 'all';

  statusTabs = [
    { label: 'All', value: 'all' },
    { label: 'Review', value: 'review' },
    { label: 'Processing', value: 'processing' },
    { label: 'Completed', value: 'completed' },
  ];

  constructor(private caseService: CaseService) { }

  ngOnInit() {
    this.caseService.getCases().subscribe({
      next: (data) => {
        this.cases = data;
        this.filterCases();
      },
      error: (err) => console.error('Error fetching cases:', err)
    });
  }

  setActiveTab(tab: string) {
    this.activeTab = tab;
    this.filterCases();
  }

  filterCases() {
    let result = [...this.cases];

    if (this.activeTab !== 'all') {
      result = result.filter(c => c.status === this.activeTab);
    }

    if (this.searchQuery) {
      const query = this.searchQuery.toLowerCase();
      result = result.filter(c =>
        String(c.id).toLowerCase().includes(query) ||
        c.patientId.toLowerCase().includes(query)
      );
    }

    this.filteredCases = result;
  }

  getStatusCount(status: string): number {
    if (status === 'all') return this.cases.length;
    return this.cases.filter(c => c.status === status).length;
  }

  getStatusClass(status: string): string {
    switch (status) {
      case 'completed': return 'success';
      case 'review': return 'warning';
      case 'processing': return 'info';
      case 'draft': return 'primary';
      default: return 'primary';
    }
  }
}
