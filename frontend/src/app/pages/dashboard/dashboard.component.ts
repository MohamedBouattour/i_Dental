import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

interface StatCard {
    title: string;
    value: string;
    change: string;
    trend: 'up' | 'down' | 'neutral';
    icon: string;
}

interface RecentCase {
    id: string;
    patientId: string;
    status: string;
    createdAt: Date;
    photoCount: number;
}

@Component({
    selector: 'app-dashboard',
    standalone: true,
    imports: [CommonModule, RouterLink],
    template: `
    <div class="dashboard">
      <header class="page-header">
        <div>
          <h1>Dashboard</h1>
          <p class="subtitle">Welcome back, Dr. Smith</p>
        </div>
        <button class="btn btn-primary btn-lg" routerLink="/new-case">
          <span>➕</span> New Case
        </button>
      </header>
      
      <!-- Stats Grid -->
      <section class="stats-grid">
        <div class="stat-card" *ngFor="let stat of stats; let i = index" 
             [style.animation-delay]="i * 0.1 + 's'">
          <div class="stat-icon">{{ stat.icon }}</div>
          <div class="stat-content">
            <span class="stat-value">{{ stat.value }}</span>
            <span class="stat-title">{{ stat.title }}</span>
          </div>
          <div class="stat-change" [class]="'trend-' + stat.trend">
            {{ stat.trend === 'up' ? '↑' : stat.trend === 'down' ? '↓' : '→' }}
            {{ stat.change }}
          </div>
        </div>
      </section>
      
      <!-- Main Content Grid -->
      <div class="content-grid">
        <!-- Recent Cases -->
        <section class="card recent-cases">
          <div class="card-header">
            <h3 class="card-title">Recent Cases</h3>
            <a routerLink="/cases" class="btn btn-ghost btn-sm">View All</a>
          </div>
          
          <div class="cases-list">
            <div class="case-item" *ngFor="let case of recentCases" 
                 [routerLink]="['/case', case.id]">
              <div class="case-icon">📁</div>
              <div class="case-info">
                <span class="case-id">Case #{{ case.id }}</span>
                <span class="case-meta">{{ case.photoCount }} photos • {{ case.createdAt | date:'short' }}</span>
              </div>
              <span class="badge" [class]="'badge-' + getStatusClass(case.status)">
                {{ case.status }}
              </span>
            </div>
            
            <div class="empty-state" *ngIf="recentCases.length === 0">
              <span class="empty-icon">📋</span>
              <p>No cases yet</p>
              <button class="btn btn-primary" routerLink="/new-case">Create First Case</button>
            </div>
          </div>
        </section>
        
        <!-- Quick Actions -->
        <section class="card quick-actions">
          <div class="card-header">
            <h3 class="card-title">Quick Actions</h3>
          </div>
          
          <div class="actions-grid">
            <button class="action-card" routerLink="/new-case">
              <span class="action-icon">📸</span>
              <span class="action-title">Capture Photos</span>
              <span class="action-desc">Start new assessment</span>
            </button>
            
            <button class="action-card" routerLink="/cases">
              <span class="action-icon">🔍</span>
              <span class="action-title">Review Cases</span>
              <span class="action-desc">View all patient cases</span>
            </button>
            
            <button class="action-card" routerLink="/reports">
              <span class="action-icon">📊</span>
              <span class="action-title">Generate Report</span>
              <span class="action-desc">Export case reports</span>
            </button>
            
            <button class="action-card">
              <span class="action-icon">⚙️</span>
              <span class="action-title">Settings</span>
              <span class="action-desc">Configure preferences</span>
            </button>
          </div>
        </section>
        
        <!-- Analysis Overview -->
        <section class="card analysis-overview">
          <div class="card-header">
            <h3 class="card-title">Analysis Insights</h3>
          </div>
          
          <div class="insights-list">
            <div class="insight-item">
              <div class="insight-bar">
                <div class="insight-progress" style="width: 72%"></div>
              </div>
              <div class="insight-info">
                <span class="insight-label">Cases with Class II Malocclusion</span>
                <span class="insight-value">72%</span>
              </div>
            </div>
            
            <div class="insight-item">
              <div class="insight-bar purple">
                <div class="insight-progress" style="width: 45%"></div>
              </div>
              <div class="insight-info">
                <span class="insight-label">TMJ Symptoms Detected</span>
                <span class="insight-value">45%</span>
              </div>
            </div>
            
            <div class="insight-item">
              <div class="insight-bar cyan">
                <div class="insight-progress" style="width: 28%"></div>
              </div>
              <div class="insight-info">
                <span class="insight-label">Bruxism Indicators</span>
                <span class="insight-value">28%</span>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  `,
    styles: [`
    .dashboard {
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
    
    .stats-grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: var(--spacing-lg);
      margin-bottom: var(--spacing-xl);
    }
    
    @media (max-width: 1200px) {
      .stats-grid {
        grid-template-columns: repeat(2, 1fr);
      }
    }
    
    @media (max-width: 768px) {
      .stats-grid {
        grid-template-columns: 1fr;
      }
    }
    
    .stat-card {
      background: var(--color-surface);
      border: 1px solid var(--color-border);
      border-radius: var(--radius-lg);
      padding: var(--spacing-lg);
      display: flex;
      align-items: center;
      gap: var(--spacing-md);
      animation: slideUp 0.5s ease backwards;
      transition: all var(--transition-base);
      
      &:hover {
        border-color: var(--color-primary);
        transform: translateY(-2px);
        box-shadow: var(--shadow-lg);
      }
    }
    
    .stat-icon {
      font-size: 2rem;
      width: 56px;
      height: 56px;
      display: flex;
      align-items: center;
      justify-content: center;
      background: var(--color-bg);
      border-radius: var(--radius-lg);
    }
    
    .stat-content {
      flex: 1;
      display: flex;
      flex-direction: column;
    }
    
    .stat-value {
      font-size: 1.5rem;
      font-weight: 700;
    }
    
    .stat-title {
      font-size: 0.875rem;
      color: var(--color-text-secondary);
    }
    
    .stat-change {
      font-size: 0.75rem;
      font-weight: 500;
      padding: var(--spacing-xs) var(--spacing-sm);
      border-radius: var(--radius-full);
    }
    
    .trend-up {
      background: rgba(16, 185, 129, 0.2);
      color: var(--color-success);
    }
    
    .trend-down {
      background: rgba(239, 68, 68, 0.2);
      color: var(--color-error);
    }
    
    .trend-neutral {
      background: rgba(100, 116, 139, 0.2);
      color: var(--color-text-muted);
    }
    
    .content-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      grid-template-rows: auto auto;
      gap: var(--spacing-lg);
    }
    
    @media (max-width: 1200px) {
      .content-grid {
        grid-template-columns: 1fr;
      }
    }
    
    .recent-cases {
      grid-row: span 2;
    }
    
    .cases-list {
      display: flex;
      flex-direction: column;
      gap: var(--spacing-sm);
    }
    
    .case-item {
      display: flex;
      align-items: center;
      gap: var(--spacing-md);
      padding: var(--spacing-md);
      background: var(--color-bg);
      border-radius: var(--radius-md);
      cursor: pointer;
      transition: all var(--transition-fast);
      
      &:hover {
        background: var(--color-bg-tertiary);
        transform: translateX(4px);
      }
    }
    
    .case-icon {
      font-size: 1.5rem;
    }
    
    .case-info {
      flex: 1;
      display: flex;
      flex-direction: column;
    }
    
    .case-id {
      font-weight: 500;
    }
    
    .case-meta {
      font-size: 0.75rem;
      color: var(--color-text-muted);
    }
    
    .empty-state {
      text-align: center;
      padding: var(--spacing-2xl);
      color: var(--color-text-secondary);
    }
    
    .empty-icon {
      font-size: 3rem;
      display: block;
      margin-bottom: var(--spacing-md);
    }
    
    .actions-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: var(--spacing-md);
    }
    
    .action-card {
      background: var(--color-bg);
      border: 1px solid var(--color-border);
      border-radius: var(--radius-lg);
      padding: var(--spacing-lg);
      text-align: left;
      cursor: pointer;
      transition: all var(--transition-base);
      display: flex;
      flex-direction: column;
      gap: var(--spacing-sm);
      
      &:hover {
        border-color: var(--color-primary);
        background: rgba(14, 165, 233, 0.05);
        transform: translateY(-2px);
      }
    }
    
    .action-icon {
      font-size: 1.5rem;
    }
    
    .action-title {
      font-weight: 600;
      color: var(--color-text);
    }
    
    .action-desc {
      font-size: 0.75rem;
      color: var(--color-text-muted);
    }
    
    .insights-list {
      display: flex;
      flex-direction: column;
      gap: var(--spacing-lg);
    }
    
    .insight-item {
      display: flex;
      flex-direction: column;
      gap: var(--spacing-sm);
    }
    
    .insight-bar {
      height: 8px;
      background: var(--color-bg);
      border-radius: var(--radius-full);
      overflow: hidden;
    }
    
    .insight-progress {
      height: 100%;
      background: var(--gradient-primary);
      border-radius: var(--radius-full);
      transition: width 1s ease;
    }
    
    .insight-bar.purple .insight-progress {
      background: linear-gradient(135deg, #8b5cf6 0%, #a78bfa 100%);
    }
    
    .insight-bar.cyan .insight-progress {
      background: linear-gradient(135deg, #06b6d4 0%, #22d3ee 100%);
    }
    
    .insight-info {
      display: flex;
      justify-content: space-between;
      font-size: 0.875rem;
    }
    
    .insight-label {
      color: var(--color-text-secondary);
    }
    
    .insight-value {
      font-weight: 600;
    }
  `]
})
export class DashboardComponent implements OnInit {
    stats: StatCard[] = [
        { title: 'Total Cases', value: '24', change: '+12%', trend: 'up', icon: '📁' },
        { title: 'This Week', value: '8', change: '+3', trend: 'up', icon: '📅' },
        { title: 'Pending Review', value: '5', change: '-2', trend: 'down', icon: '⏳' },
        { title: 'Completed', value: '19', change: '+5', trend: 'up', icon: '✅' }
    ];

    recentCases: RecentCase[] = [
        { id: '1024', patientId: 'P001', status: 'review', createdAt: new Date(), photoCount: 6 },
        { id: '1023', patientId: 'P002', status: 'completed', createdAt: new Date(Date.now() - 86400000), photoCount: 4 },
        { id: '1022', patientId: 'P003', status: 'processing', createdAt: new Date(Date.now() - 172800000), photoCount: 6 },
        { id: '1021', patientId: 'P004', status: 'completed', createdAt: new Date(Date.now() - 259200000), photoCount: 5 },
    ];

    ngOnInit() {
        // Load data from API in real implementation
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
