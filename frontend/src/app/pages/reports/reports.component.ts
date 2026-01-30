import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';

@Component({
  selector: 'app-reports',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './reports.component.html',
  styleUrls: ['./reports.component.scss']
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

