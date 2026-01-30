import { Component, signal, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { TranslatePipe } from '../../core/pipes/translate.pipe';
import { CaseService, Case } from '../../services/case.service';

@Component({
  selector: 'app-cases',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule, TranslatePipe],
  templateUrl: './cases.component.html',
  styleUrls: ['./cases.component.scss']
})
export class CasesComponent {
  private caseService = inject(CaseService);

  searchQuery = signal('');
  activeTab = signal('all');

  statusTabs = [
    { label: 'CASES.TABS.ALL', value: 'all' },
    { label: 'CASES.TABS.REVIEW', value: 'review' },
    { label: 'CASES.TABS.PROCESSING', value: 'processing' },
    { label: 'CASES.TABS.COMPLETED', value: 'completed' },
  ];

  // Using toSignal to consume the Observable service in a zoneless-friendly way.
  // This effectively acts as a resource for the component.
  cases = toSignal(this.caseService.getCases(), { initialValue: [] as Case[] });

  filteredCases = computed(() => {
    let result = this.cases();
    const tab = this.activeTab();
    const query = this.searchQuery().toLowerCase();

    if (tab !== 'all') {
      result = result.filter(c => c.status === tab);
    }

    if (query) {
      result = result.filter(c =>
        String(c.id).toLowerCase().includes(query) ||
        c.patientId.toLowerCase().includes(query)
      );
    }

    return result;
  });

  setActiveTab(tab: string) {
    this.activeTab.set(tab);
  }

  getStatusCount(status: string): number {
    const allCases = this.cases();
    if (status === 'all') return allCases.length;
    return allCases.filter(c => c.status === status).length;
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

