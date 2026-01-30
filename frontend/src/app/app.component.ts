import { Component } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { CommonModule } from '@angular/common';

@Component({
    selector: 'app-root',
    standalone: true,
    imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive],
    template: `
    <div class="app-layout">
      <!-- Sidebar -->
      <aside class="sidebar">
        <div class="sidebar-header">
          <div class="logo">
            <span class="logo-icon">🦷</span>
            <span class="logo-text">IDental</span>
          </div>
          <span class="logo-badge">Copilot</span>
        </div>
        
        <nav class="sidebar-nav">
          <a routerLink="/dashboard" routerLinkActive="active" class="nav-item">
            <span class="nav-icon">📊</span>
            <span>Dashboard</span>
          </a>
          <a routerLink="/cases" routerLinkActive="active" class="nav-item">
            <span class="nav-icon">📁</span>
            <span>Cases</span>
          </a>
          <a routerLink="/new-case" routerLinkActive="active" class="nav-item nav-item-primary">
            <span class="nav-icon">➕</span>
            <span>New Case</span>
          </a>
          <a routerLink="/reports" routerLinkActive="active" class="nav-item">
            <span class="nav-icon">📄</span>
            <span>Reports</span>
          </a>
        </nav>
        
        <div class="sidebar-footer">
          <div class="user-info">
            <div class="user-avatar">DS</div>
            <div class="user-details">
              <span class="user-name">Dr. Smith</span>
              <span class="user-role">Dentist</span>
            </div>
          </div>
        </div>
      </aside>
      
      <!-- Main Content -->
      <main class="main-content">
        <router-outlet></router-outlet>
      </main>
    </div>
  `,
    styles: [`
    .app-layout {
      display: flex;
      min-height: 100vh;
    }
    
    .sidebar {
      width: 260px;
      background: var(--color-surface);
      border-right: 1px solid var(--color-border);
      display: flex;
      flex-direction: column;
      position: fixed;
      height: 100vh;
      z-index: 100;
    }
    
    .sidebar-header {
      padding: var(--spacing-lg);
      border-bottom: 1px solid var(--color-border);
      display: flex;
      align-items: center;
      gap: var(--spacing-sm);
    }
    
    .logo {
      display: flex;
      align-items: center;
      gap: var(--spacing-sm);
    }
    
    .logo-icon {
      font-size: 1.5rem;
    }
    
    .logo-text {
      font-size: 1.25rem;
      font-weight: 700;
      background: var(--gradient-primary);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
    }
    
    .logo-badge {
      font-size: 0.625rem;
      font-weight: 600;
      text-transform: uppercase;
      padding: 2px 6px;
      background: var(--gradient-secondary);
      border-radius: var(--radius-sm);
      color: white;
    }
    
    .sidebar-nav {
      flex: 1;
      padding: var(--spacing-md);
      display: flex;
      flex-direction: column;
      gap: var(--spacing-xs);
    }
    
    .nav-item {
      display: flex;
      align-items: center;
      gap: var(--spacing-md);
      padding: var(--spacing-sm) var(--spacing-md);
      border-radius: var(--radius-md);
      color: var(--color-text-secondary);
      transition: all var(--transition-fast);
      text-decoration: none;
      
      &:hover {
        background: var(--color-bg);
        color: var(--color-text);
      }
      
      &.active {
        background: rgba(14, 165, 233, 0.1);
        color: var(--color-primary);
        
        .nav-icon {
          transform: scale(1.1);
        }
      }
    }
    
    .nav-item-primary {
      margin-top: var(--spacing-md);
      background: var(--gradient-primary);
      color: white !important;
      
      &:hover {
        transform: translateX(4px);
        box-shadow: var(--shadow-glow);
      }
    }
    
    .nav-icon {
      font-size: 1.125rem;
      transition: transform var(--transition-fast);
    }
    
    .sidebar-footer {
      padding: var(--spacing-lg);
      border-top: 1px solid var(--color-border);
    }
    
    .user-info {
      display: flex;
      align-items: center;
      gap: var(--spacing-md);
    }
    
    .user-avatar {
      width: 40px;
      height: 40px;
      border-radius: var(--radius-full);
      background: var(--gradient-primary);
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 600;
      font-size: 0.875rem;
    }
    
    .user-details {
      display: flex;
      flex-direction: column;
    }
    
    .user-name {
      font-weight: 500;
      font-size: 0.875rem;
    }
    
    .user-role {
      font-size: 0.75rem;
      color: var(--color-text-muted);
    }
    
    .main-content {
      flex: 1;
      margin-left: 260px;
      min-height: 100vh;
      background: var(--color-bg);
    }
  `]
})
export class AppComponent {
    title = 'IDental Copilot';
}
