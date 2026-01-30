import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '../../core/pipes/translate.pipe';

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
  imports: [CommonModule, RouterLink, TranslatePipe],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss']
})
export class DashboardComponent implements OnInit {
  stats: StatCard[] = [
    { title: 'DASHBOARD.STATS.TOTAL_CASES', value: '24', change: '+12%', trend: 'up', icon: '📁' },
    { title: 'DASHBOARD.STATS.THIS_WEEK', value: '8', change: '+3', trend: 'up', icon: '📅' },
    { title: 'DASHBOARD.STATS.PENDING_REVIEW', value: '5', change: '-2', trend: 'down', icon: '⏳' },
    { title: 'DASHBOARD.STATS.COMPLETED', value: '19', change: '+5', trend: 'up', icon: '✅' }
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
