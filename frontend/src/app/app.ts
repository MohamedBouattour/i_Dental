import { Component, signal } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { CommonModule } from '@angular/common';
import { TranslationService } from './core/services/translation.service';
import { TranslatePipe } from './core/pipes/translate.pipe';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive, TranslatePipe],
  templateUrl: './app.html',
  styleUrls: ['./app.scss'] // Fixed : changed styleUrl to styleUrls
})
export class App {
  isSidebarCollapsed = signal(this.getInitialSidebarState());

  constructor(public translationService: TranslationService) { }

  private getInitialSidebarState(): boolean {
    return localStorage.getItem('sidebar-collapsed') === 'true';
  }

  toggleSidebar() {
    this.isSidebarCollapsed.update(v => {
      const newState = !v;
      localStorage.setItem('sidebar-collapsed', String(newState));
      return newState;
    });
  }

  toggleLanguage() {
    this.translationService.toggleLanguage();
  }
}
