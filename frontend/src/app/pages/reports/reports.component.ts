import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

@Component({
    selector: 'app-reports',
    standalone: true,
    imports: [CommonModule, RouterLink],
    template: `
    <div class="reports-page">
      <header class="page-header">
        <div>
          <h1>Reports</h1>
          <p class="subtitle">Generate and export case reports</p>
        </div>
      </header>
      
      <div class="reports-grid">
        <div class="card report-card" *ngFor="let report of reports">
          <div class="report-icon">{{ report.icon }}</div>
          <div class="report-info">
            <h3>{{ report.title }}</h3>
            <p>{{ report.description }}</p>
          </div>
          <button class="btn btn-primary">Generate</button>
        </div>
      </div>
      
      <section class="card recent-exports">
        <div class="card-header">
          <h3 class="card-title">📁 Recent Exports</h3>
        </div>
        <div class="exports-list">
          <div class="export-item" *ngFor="let exp of recentExports">
            <span class="export-icon">📄</span>
            <div class="export-info">
              <span class="export-name">{{ exp.name }}</span>
              <span class="export-date">{{ exp.date | date:'medium' }}</span>
            </div>
            <button class="btn btn-ghost btn-sm">Download</button>
          </div>
          <p class="no-exports" *ngIf="recentExports.length === 0">No recent exports</p>
        </div>
      </section>
    </div>
  `,
    styles: [`
    .reports-page {
      padding: var(--spacing-xl);
      animation: fadeIn 0.3s ease;
    }
    
    .page-header {
      margin-bottom: var(--spacing-xl);
    }
    
    .page-header h1 { margin-bottom: var(--spacing-xs); }
    .subtitle { color: var(--color-text-secondary); }
    
    .reports-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
      gap: var(--spacing-lg);
      margin-bottom: var(--spacing-xl);
    }
    
    .report-card {
      display: flex;
      flex-direction: column;
      align-items: center;
      text-align: center;
      gap: var(--spacing-md);
      padding: var(--spacing-xl);
    }
    
    .report-icon { font-size: 3rem; }
    
    .report-info h3 { margin-bottom: var(--spacing-xs); }
    .report-info p {
      font-size: 0.875rem;
      color: var(--color-text-secondary);
    }
    
    .exports-list {
      display: flex;
      flex-direction: column;
      gap: var(--spacing-sm);
    }
    
    .export-item {
      display: flex;
      align-items: center;
      gap: var(--spacing-md);
      padding: var(--spacing-md);
      background: var(--color-bg);
      border-radius: var(--radius-md);
    }
    
    .export-icon { font-size: 1.5rem; }
    .export-info { flex: 1; display: flex; flex-direction: column; }
    .export-name { font-weight: 500; }
    .export-date { font-size: 0.75rem; color: var(--color-text-muted); }
    .no-exports { text-align: center; color: var(--color-text-muted); padding: var(--spacing-xl); }
  `]
})
export class ReportsComponent {
    reports = [
        { icon: '📊', title: 'Case Summary', description: 'Complete case report with measurements and findings' },
        { icon: '📸', title: 'Photo Analysis', description: 'Detailed photo annotations and quality scores' },
        { icon: '📈', title: 'Progress Report', description: 'Compare measurements across multiple visits' },
        { icon: '🏥', title: 'Referral Letter', description: 'Professional referral with case details' },
    ];

    recentExports = [
        { name: 'Case_1024_Summary.pdf', date: new Date() },
        { name: 'Case_1023_Photos.pdf', date: new Date(Date.now() - 86400000) },
    ];
}
